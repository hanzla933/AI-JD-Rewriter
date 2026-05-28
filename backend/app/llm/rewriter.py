import json
import re

from openai import OpenAI

from app.core.config import settings

_TONE_INSTRUCTIONS = {
    "formal": "Use professional, formal language suited for corporate environments.",
    "concise": "Be brief and direct. Use bullet points where helpful. Minimize filler.",
    "ats": "Optimize for ATS systems: front-load keywords, use standard section headings, avoid tables or graphics descriptions.",
}


def rewrite_job_description(job_text: str, skills: list[str], tone: str) -> dict:
    client = OpenAI(
        api_key=settings.groq_api_key,
        base_url="https://api.groq.com/openai/v1",
    )

    tone_note = _TONE_INSTRUCTIONS.get(tone, _TONE_INSTRUCTIONS["formal"])
    skills_str = ", ".join(skills) if skills else "not specified"

    prompt = f"""You are an expert at tailoring job descriptions to highlight specific candidate skills and improve keyword alignment.

Candidate skills/keywords: {skills_str}
Tone instruction: {tone_note}

Rewrite the following job description so that:
1. The candidate's skills are naturally woven in where relevant.
2. Keywords from the skills list appear prominently.
3. The tone matches the instruction above.
4. The overall meaning and requirements of the role are preserved.

Return ONLY a JSON object with two fields:
- "rewrittenText": the full rewritten job description as a string
- "keywordsUsed": a JSON array of skill keywords that appear in the rewritten text

Job description to rewrite:
{job_text}"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2048,
    )

    raw = response.choices[0].message.content.strip()

    json_match = re.search(r'\{[\s\S]*\}', raw)
    if json_match:
        data = json.loads(json_match.group())
        return {
            "rewrittenText": data.get("rewrittenText", raw),
            "keywordsUsed": data.get("keywordsUsed", []),
        }

    return {"rewrittenText": raw, "keywordsUsed": []}
