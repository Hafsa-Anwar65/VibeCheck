# VibeCheck

**An AI agent that explains vibe-coded code.** Paste code you got from an AI, and VibeCheck tells you what it does, teaches the concepts inside it, and gives you a practice question.

Built for the workshop **"Beyond Vibe Coding: Mastering AI Agent Observability"**, with full LangSmith tracing.

## How it works

```
your code ──▶ detect_concepts ──▶ explain_concept (x3) ──▶ make_practice ──▶ answer
                                        │
                                  knowledge_base_lookup (retriever)
```

| Tool | What it does |
|---|---|
| `detect_concepts` | Finds concepts in the code (loops, async, decorators, API calls...) |
| `explain_concept` | Looks up a simple explanation + example in the knowledge base |
| `make_practice` | Returns one practice question |

## Setup

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then add your keys
```

- LangSmith key: smith.langchain.com → Settings → API Keys
- Gemini key: aistudio.google.com → Get API key (free tier is enough)

## Run the web app (for the workshop)

```bash
python server.py
```

Open **http://localhost:8000**. Pick a sample, choose **Vibe-coded** or **Fixed**, and press **Explain this code** (or Ctrl + Enter). The **Agent trace** strip shows every tool call with its input and output, plus tokens, time and a link to the full trace in LangSmith.

## Run from the terminal

```bash
python app.py --sample weather                 # built-in demo snippet
python app.py --sample decorator --mode fixed  # same, fixed version
python app.py --file path/to/script.py         # your own file
python app.py                                  # paste code, then Ctrl+D
python app.py --reset                          # clear saved chat history
```

Samples: `weather`, `async`, `decorator`. Modes: `buggy` (default) and `fixed`.

Every run appears in LangSmith under the project `vibecheck-demo`, tagged with its mode and sample.

## Project files

| File | Purpose |
|---|---|
| `agent.py` | Agent, prompt, tracing config |
| `server.py` | Web app (FastAPI) |
| `static/index.html` | Web interface |
| `app.py` | Command line version |
| `tools.py` | The 3 tools + traced helper steps |
| `knowledge.py` | Concept knowledge base |
| `samples.py` | Demo code snippets |
| `DEMO_SCRIPT.md` | Presenter guide (contains spoilers) |
