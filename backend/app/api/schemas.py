from typing import Literal
from pydantic import BaseModel


class RewriteRequest(BaseModel):
    jobText: str
    skills: list[str] = []
    tone: Literal["formal", "concise", "ats"] = "formal"


class RewriteResponse(BaseModel):
    rewrittenText: str
    keywordsUsed: list[str]
