"""Small stateless HTTP adapter. Each request runs the identical JavaScript engine."""
import json
from pathlib import Path
import subprocess
from typing import Literal
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Relay evidence API", version="1.0")
ROOT = Path(__file__).parent.resolve()

class Question(BaseModel):
    plan: Literal["Basic", "Pro"]
    question: str = Field(min_length=1, max_length=300)
    extra: str = Field(default="", max_length=20000)

@app.post("/answer")
def answer(payload: Question):
    try:
        job = subprocess.run(["node", str(ROOT / "engine.js")],
            input=payload.model_dump_json(), capture_output=True,
            text=True, timeout=5, check=True)
        result = json.loads(job.stdout)
    except (OSError, ValueError, subprocess.SubprocessError) as err:
        raise HTTPException(503, "Engine unavailable") from err
    if "error" in result:
        raise HTTPException(422, result["error"])
    return result
