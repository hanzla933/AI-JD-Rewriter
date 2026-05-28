import React, { useState } from "react";
import api from "../api/client";
import { useToast } from "../components/ToastProvider";

type Tone = "formal" | "concise" | "ats";

interface RewriteResult {
  rewrittenText: string;
  keywordsUsed: string[];
}

export default function RewritePage() {
  const [jobText, setJobText] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [tone, setTone] = useState<Tone>("formal");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [copied, setCopied] = useState(false);
  const { pushToast } = useToast();

  const skills = skillsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const coverageScore =
    result && skills.length > 0
      ? Math.round((result.keywordsUsed.length / skills.length) * 100)
      : null;

  async function handleRewrite() {
    if (!jobText.trim()) {
      pushToast({ title: "Missing input", description: "Paste a job description first.", kind: "error" });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post("/rewrite", { jobText, skills, tone });
      setResult(res.data as RewriteResult);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        "Rewrite failed. Check the API key and backend.";
      pushToast({ title: "Error", description: msg, kind: "error" });
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!result) return;
    navigator.clipboard.writeText(result.rewrittenText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <div>
          <h2 className="section-title">Rewrite Job Description</h2>
          <p className="muted">Paste a job post, add your skills, and get a version aligned to you.</p>
        </div>
      </div>

      <div className="card-soft">
        <label className="label">Job Description</label>
        <textarea
          className="input"
          style={{ minHeight: "160px", resize: "vertical" }}
          value={jobText}
          onChange={(e) => setJobText(e.target.value)}
          placeholder="Paste the full job description here..."
          aria-label="Job description"
        />
      </div>

      <div className="card-soft filters">
        <div>
          <label className="label">Your Skills / Keywords</label>
          <input
            className="input"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="e.g. React, TypeScript, Node.js, REST APIs"
            aria-label="Skills"
          />
          <p className="muted" style={{ marginTop: "4px", fontSize: "0.75rem" }}>
            Comma-separated. These will be woven into the rewritten text.
          </p>
        </div>

        <div>
          <label className="label">Tone</label>
          <select
            className="input"
            value={tone}
            onChange={(e) => setTone(e.target.value as Tone)}
            aria-label="Tone"
          >
            <option value="formal">Formal</option>
            <option value="concise">Concise</option>
            <option value="ats">ATS-Friendly</option>
          </select>
        </div>

        <button
          className="btn-primary"
          onClick={handleRewrite}
          disabled={loading || !jobText.trim()}
          aria-label="Rewrite job description"
        >
          {loading ? "Rewriting..." : "Rewrite"}
        </button>
      </div>

      {result && (
        <div className="stack reveal">
          <div className="toolbar">
            <div>
              <h3 className="section-title">Rewritten Description</h3>
              {coverageScore !== null && (
                <p className="muted">
                  Keyword coverage: <strong>{coverageScore}%</strong> ({result.keywordsUsed.length} of {skills.length} skills used)
                </p>
              )}
            </div>
            <button className="btn-ghost" onClick={handleCopy} aria-label="Copy to clipboard">
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>

          {result.keywordsUsed.length > 0 && (
            <div className="card-soft" style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {result.keywordsUsed.map((kw) => (
                <span key={kw} className="badge">
                  {kw}
                </span>
              ))}
            </div>
          )}

          <div className="card">
            <pre
              style={{
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                fontFamily: "inherit",
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              {result.rewrittenText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
