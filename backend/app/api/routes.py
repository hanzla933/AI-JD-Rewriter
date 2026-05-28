from fastapi import APIRouter, HTTPException

from app.api.schemas import RewriteRequest, RewriteResponse
from app.llm.rewriter import rewrite_job_description

router = APIRouter()


@router.get("/health")
async def health() -> dict:
    return {"status": "ok"}


@router.post("/rewrite", response_model=RewriteResponse)
async def rewrite(req: RewriteRequest) -> RewriteResponse:
    if not req.jobText.strip():
        raise HTTPException(status_code=422, detail="jobText is required")
    try:
        result = rewrite_job_description(req.jobText, req.skills, req.tone)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    return RewriteResponse(**result)
