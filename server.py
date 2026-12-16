"""VibeCheck web app.

Run:  python server.py
Open: http://localhost:8000
"""

from pathlib import Path

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from agent import reset_history, run_vibecheck
from samples import SAMPLES

STATIC = Path(__file__).with_name("static")

app = FastAPI(title="VibeCheck")
app.mount("/static", StaticFiles(directory=STATIC), name="static")


class ExplainRequest(BaseModel):
    code: str
    mode: str = "buggy"
    source: str = "pasted"


@app.get("/")
def home():
    return FileResponse(STATIC / "index.html")


@app.get("/api/samples")
def samples():
    return SAMPLES


@app.post("/api/explain")
def explain(req: ExplainRequest):
    if not req.code.strip():
        raise HTTPException(400, "Paste some code first.")
    if req.mode not in ("buggy", "fixed"):
        raise HTTPException(400, "Mode must be 'buggy' or 'fixed'.")
    try:
        return run_vibecheck(req.code, req.mode, req.source)
    except Exception as e:  # show the real reason on screen during the demo
        raise HTTPException(500, f"{type(e).__name__}: {e}")


@app.post("/api/reset")
def reset():
    reset_history()
    return {"ok": True}


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
