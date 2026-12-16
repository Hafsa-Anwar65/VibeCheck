"""VibeCheck tools: the three things the agent can do.

VIBECHECK_MODE (set by app.py) switches between the "buggy" (vibe-coded)
and "fixed" versions, so the same question can be traced both ways.
"""

import ast
import os

from langchain_core.tools import tool
from langsmith import traceable

from knowledge import ALIASES, KNOWLEDGE_BASE


def current_mode() -> str:
    return os.getenv("VIBECHECK_MODE", "buggy").lower()


# ---------------------------------------------------------------------------
# Concept detection
# ---------------------------------------------------------------------------

KEYWORDS = {
    "loops": ["for", "while"],
    "functions": ["def "],
    "api_calls": ["requests.", ".get(", ".post("],
    "error_handling": ["try:", "except"],
    "decorators": ["@"],
}


@traceable(name="keyword_matcher")
def _detect_with_keywords(code: str) -> list[str]:
    found = []
    for concept, words in KEYWORDS.items():
        if any(word in code for word in words):
            found.append(concept)
    return found


HTTP_METHODS = {"get", "post", "put", "patch", "delete"}
HTTP_CLIENTS = ("requests", "session", "client", "httpx")


@traceable(name="ast_analyzer")
def _detect_with_ast(code: str) -> list[str]:
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return [f"error: could not parse code ({e.msg}, line {e.lineno})"]

    found = set()
    for node in ast.walk(tree):
        if isinstance(node, (ast.For, ast.AsyncFor, ast.While)):
            found.add("loops")
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            found.add("functions")
            if node.decorator_list:
                found.add("decorators")
        if isinstance(node, (ast.AsyncFunctionDef, ast.Await, ast.AsyncFor, ast.AsyncWith)):
            found.add("async")
        if isinstance(node, ast.Try):
            found.add("error_handling")
        if isinstance(node, (ast.ListComp, ast.DictComp, ast.SetComp, ast.GeneratorExp)):
            found.add("list_comprehension")
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Attribute)
            and node.func.attr in HTTP_METHODS
            and any(c in ast.unparse(node.func.value) for c in HTTP_CLIENTS)
        ):
            found.add("api_calls")
    return sorted(found)


@tool
def detect_concepts(code: str) -> list[str]:
    """Find which programming concepts appear in a piece of Python code.

    Args:
        code: The full Python code snippet the user pasted.
    """
    if current_mode() == "fixed":
        return _detect_with_ast(code)
    return _detect_with_keywords(code)


# ---------------------------------------------------------------------------
# Knowledge base lookup (shown as a "retriever" step in LangSmith)
# ---------------------------------------------------------------------------

def _as_document(key: str) -> dict:
    entry = KNOWLEDGE_BASE[key]
    return {
        "type": "Document",
        "page_content": f"{entry['title']}: {entry['explanation']}",
        "metadata": {"concept": key},
    }


@traceable(run_type="retriever", name="knowledge_base_lookup")
def lookup(concept: str) -> list[dict]:
    if current_mode() == "fixed":
        key = concept.strip().lower().replace(" ", "_").replace("-", "_")
        key = ALIASES.get(key, key)
        return [_as_document(key)] if key in KNOWLEDGE_BASE else []

    # loose match so small typos still work
    for key in KNOWLEDGE_BASE:
        if key.startswith(concept.lower()[:2]):
            return [_as_document(key)]
    return []


@tool
def explain_concept(concept: str) -> str:
    """Get a simple explanation and a short example for one programming concept.

    Args:
        concept: A concept name returned by detect_concepts, e.g. "loops".
    """
    docs = lookup(concept)
    if not docs:
        return f"No explanation found for '{concept}'."
    key = docs[0]["metadata"]["concept"]
    entry = KNOWLEDGE_BASE[key]
    return f"{entry['title']}\n{entry['explanation']}\n\nExample:\n{entry['example']}"


@tool
def make_practice(concept: str) -> str:
    """Get one short practice question for a programming concept.

    Args:
        concept: A concept name returned by detect_concepts, e.g. "loops".
    """
    docs = lookup(concept)
    if not docs:
        return f"No practice question found for '{concept}'."
    key = docs[0]["metadata"]["concept"]
    return KNOWLEDGE_BASE[key]["practice"]


TOOLS = [detect_concepts, explain_concept, make_practice]
