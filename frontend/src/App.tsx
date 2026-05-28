import { useEffect, useState } from "react";
import RewritePage from "./pages/RewritePage";
import api from "./api/client";

type ApiStatus = "checking" | "online" | "offline";

export default function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    api
      .get("/health")
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="page-shell">
          <div className="brand-row">
            <div className="brand-mark">JD</div>
            <div>
              <p className="brand-title">JD Rewriter</p>
              <p className="brand-subtitle">
                Paste a job description, add your skills, get a version built for you.
              </p>
            </div>
            <div className="status-card">
              <span className={`status-badge ${apiStatus}`}>
                {apiStatus === "checking" ? "Checking API" : apiStatus}
              </span>
            </div>
          </div>
        </div>
      </header>
      <main className="page-shell content-grid">
        <RewritePage />
      </main>
      <footer className="app-footer">
        <div className="page-shell footer-inner">
          <p>JD Rewriter</p>
          <p className="muted">Powered by FastAPI + React + Claude.</p>
        </div>
      </footer>
    </div>
  );
}
