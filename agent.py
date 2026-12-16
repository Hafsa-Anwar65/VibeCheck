"""VibeCheck core: builds the agent and runs one explanation.

Used by both the command line (app.py) and the web app (server.py).
"""

import json
import os
import time
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from langchain.agents import create_agent  # noqa: E402
from langchain_core.messages import AIMessage, ToolMessage  # noqa: E402
from langchain_core.tracers.context import collect_runs  # noqa: E402
from langchain_google_genai import ChatGoogleGenerativeAI  # noqa: E402

from tools import TOOLS  # noqa: E402

HISTORY_FILE = Path(__file__).with_name(".vibecheck_history.json")

SYSTEM_PROMPT = """You are VibeCheck, a friendly tutor for people who build software with AI
("vibe coding") and want to understand the code they got.

When the user shares code:
1. Call detect_concepts on the full code.
2. For each concept found (at most 3, most important first), call explain_concept.
3. Call make_practice for the single most important concept.

Then reply in Markdown with these three sections:
## What this code does
(2-3 simple sentences)
## Concepts to learn
(use only the tool explanations, keep each short)
## Try it yourself
(the practice question)

Only use information from the tools. Keep the language simple for beginners."""


# --- chat history -----------------------------------------------------------

def load_history() -> list[dict]:
    if HISTORY_FILE.exists():
        return json.loads(HISTORY_FILE.read_text())
    return []


def save_history(history: list[dict]) -> None:
    HISTORY_FILE.write_text(json.dumps(history, indent=2))


def reset_history() -> None:
    HISTORY_FILE.unlink(missing_ok=True)


# --- helpers ----------------------------------------------------------------

def text_of(message) -> str:
    content = message.content
    if isinstance(content, str):
        return content
    return "".join(part.get("text", "") for part in content if isinstance(part, dict))


def total_tokens(messages) -> int:
    return sum(
        (getattr(m, "usage_metadata", None) or {}).get("total_tokens", 0) for m in messages
    )


def extract_steps(messages) -> list[dict]:
    """Turn the agent's messages into a simple list of tool steps."""
    outputs = {m.tool_call_id: m.content for m in messages if isinstance(m, ToolMessage)}
    steps = []
    for m in messages:
        if isinstance(m, AIMessage):
            for call in m.tool_calls:
                steps.append({
                    "tool": call["name"],
                    "input": call["args"],
                    "output": outputs.get(call["id"], ""),
                })
    return steps


def trace_url(run) -> str | None:
    if os.getenv("LANGSMITH_TRACING", "").lower() != "true":
        return None
    try:
        from langsmith import Client
        return Client().get_run_url(run=run, project_name=os.getenv("LANGSMITH_PROJECT"))
    except Exception:
        return None


_agent = None


def get_agent():
    global _agent
    if _agent is None:
        model = ChatGoogleGenerativeAI(
            model=os.getenv("VIBECHECK_MODEL", "gemini-3.5-flash-lite"),
            temperature=0,
        )
        _agent = create_agent(model=model, tools=TOOLS, system_prompt=SYSTEM_PROMPT)
    return _agent


# --- main entry point -------------------------------------------------------

def run_vibecheck(code: str, mode: str = "buggy", source: str = "pasted") -> dict:
    os.environ["VIBECHECK_MODE"] = mode

    question = {"role": "user", "content": f"Explain this code to me:\n\n```python\n{code}\n```"}

    # Keep the conversation going across runs.
    history = load_history() if mode == "buggy" else []
    messages = history + [question]

    started = time.perf_counter()
    with collect_runs() as runs:
        result = get_agent().invoke(
            {"messages": messages},
            config={
                "run_name": f"VibeCheck [{mode}]",
                "tags": [mode, f"sample:{source}"],
                "metadata": {"mode": mode, "source": source},
            },
        )
    seconds = time.perf_counter() - started

    answer = text_of(result["messages"][-1])
    new_messages = result["messages"][len(messages):]

    if mode == "buggy":
        save_history(messages + [{"role": "assistant", "content": answer}])

    return {
        "answer": answer,
        "steps": extract_steps(new_messages),
        "tokens": total_tokens(new_messages),
        "seconds": round(seconds, 1),
        "messages_sent": len(messages),
        "mode": mode,
        "trace_url": trace_url(runs.traced_runs[0]) if runs.traced_runs else None,
    }
