# VibeCheck: Live Demo Script (presenter only, spoilers!)

Total: ~30 minutes. Run `python server.py` and keep **VibeCheck (localhost:8000)** and **LangSmith** in two browser tabs.

The commands below are the terminal version. In the web app, do the same thing with the sample buttons and the **Vibe-coded / Fixed** switch:
`--sample async` = **Async fetch**, `--sample decorator` = **Timer decorator**, `--sample weather` = **Weather API**, `--mode fixed` = **Fixed**, `--reset` = **Clear history**.

Tip: the **Agent trace** strip in VibeCheck already shows each tool's input and output. Point at it first (big and readable), then click **Open in LangSmith** for the full tree.

## Before the session

- [ ] `.env` filled in, `python server.py` running, Weather API sample works in Fixed mode
- [ ] Press **Clear history** so history starts empty
- [ ] LangSmith open on project `vibecheck-demo`, browser zoom 125–150%
- [ ] **Backup:** run every step below once the day before, so the traces already exist if Wi-Fi or the API fails
- [ ] Don't show `tools.py` comments before the reveal

---

## Act 1: A healthy trace (5 min)

```bash
python app.py --sample weather
```

The answer looks good. Open the newest trace and walk through it:

- **Run tree:** LLM → `detect_concepts` → `explain_concept` x3 → `make_practice` → LLM
- Click a tool: show **input** and **output**
- Click `knowledge_base_lookup`: it's a **retriever** step, the returned document is visible
- Top bar: **latency, tokens, cost**

> Line to say: "This is the agent's brain, step by step. Now let's break it."

## Act 2: Bug 1, wrong concept detection (7 min)

```bash
python app.py --sample async
```

The answer teaches **loops**, but the code has no loop. It's async code, and async isn't mentioned at all.

Ask the room: *"The LLM is smart, so why is it wrong?"*

**Find it in the trace:** open `detect_concepts` → its output is `["loops", "functions", "api_calls"]`. Open the nested `keyword_matcher` step. The LLM did nothing wrong; it was given bad input.

**Root cause** (`tools.py`, `KEYWORDS`):
1. Substring matching: `"for"` matches inside `"information for user"`
2. There's no `async` entry at all

**Fix:** switch to the AST version, which reads real Python syntax:
```bash
python app.py --sample async --mode fixed
```
Now the trace shows `ast_analyzer` → `["api_calls", "async", "functions"]`.

> Lesson: **the bug was in a tool, not the model.** Without the trace you'd blame the LLM and rewrite the prompt for an hour.

## Act 3: Bug 2, wrong retrieval (7 min)

```bash
python app.py --sample decorator
```

Concepts are detected correctly this time, but the "Decorators" section talks about **Singleton / design patterns**.

**Find it in the trace:** `explain_concept` input was `"decorators"` ✅, then open `knowledge_base_lookup` and the returned document is **Design Patterns** ❌.

**Root cause** (`tools.py`, `lookup`): the "loose match so small typos still work" compares only the first 2 letters. `"de"` matches `design_patterns` first because it comes earlier in the dictionary.

**Fix:**
```bash
python app.py --sample decorator --mode fixed
```

> Lesson: **in RAG, check what was retrieved, not just what was answered.** The retriever step shows the exact document the LLM saw.

## Act 4: Bug 3, hidden token growth (7 min)

Run buggy mode a few times in a row (history is kept between runs):
```bash
python app.py --sample weather
python app.py --sample async
python app.py --sample decorator
```

Watch the stats: **messages sent** and **tokens** keep climbing every run.

**Find it in LangSmith:** project view → **Tokens** column grows run after run. Open the latest trace → the first LLM input contains *every previous conversation*.

**Root cause** (`app.py`): in buggy mode the whole chat history is saved to `.vibecheck_history.json` and resent on every run, even though each code explanation is independent.

**Fix:** `--mode fixed` sends only the current question. Compare the token counts side by side.

> Lesson: **cost bugs don't throw errors.** Only observability shows them.

## Act 5: From traces to tests (optional, 4 min)

1. Filter runs by tag `buggy`
2. Select the async and decorator runs → **Add to Dataset** → `vibecheck-regressions`
3. Edit the reference outputs to the correct concepts
4. Point: next time anyone changes the agent, these become regression tests (evaluations)

## Wrap-up lines

- Vibe coding gets you working code. Observability tells you **why** it works, or why it doesn't.
- Every bug today looked like "the AI is dumb." None of them were the AI.
- Trace first, prompt-engineer later.

## Quick reference

| Bug | Symptom | Where in trace | Fix |
|---|---|---|---|
| Keyword detection | Teaches loops for async code | `detect_concepts` → `keyword_matcher` | AST parsing |
| Loose retrieval | Decorators explained as design patterns | `knowledge_base_lookup` output | Exact match + aliases |
| History bloat | Tokens grow every run | Project Tokens column, first LLM input | Send only current question |
