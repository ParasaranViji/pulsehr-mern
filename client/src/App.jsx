import { useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Server,
  Database,
  Sparkles,
} from "lucide-react";

export default function App() {
  const [status, setStatus] = useState({
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/health");
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        const result = await response.json();
        setStatus({ loading: false, data: result, error: null });
      } catch (err) {
        setStatus({ loading: false, data: null, error: err.message });
      }
    };

    checkHealth();
  }, []);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-4">
      <div
        className="pulse-card shadow-lg p-4 p-md-5 w-100"
        style={{ maxWidth: "460px" }}
      >
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="pulse-icon-box">
            <Sparkles size={22} />
          </div>
          <div>
            <h1 className="h5 fw-bold mb-0">PulseHR Platform</h1>
            <small className="text-secondary">
              Day 1 — MERN + Bootstrap 5.3.9 Health Check
            </small>
          </div>
        </div>

        {status.loading && (
          <div className="d-flex align-items-center gap-2 text-secondary small">
            <div
              className="spinner-border spinner-border-sm text-primary"
              role="status"
            />
            <span>Connecting to Express & MongoDB...</span>
          </div>
        )}

        {status.error && (
          <div
            className="alert alert-danger d-flex align-items-start gap-2 rounded-3 mb-0"
            role="alert"
          >
            <XCircle size={18} className="mt-1 flex-shrink-0" />
            <div>
              <div className="fw-semibold small">Connection Failed</div>
              <div className="small opacity-75">{status.error}</div>
            </div>
          </div>
        )}

        {status.data && (
          <div className="d-flex flex-column gap-3">
            <div className="pulse-tile p-3 d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <Server size={18} style={{ color: "#818cf8" }} />
                <span className="small fw-medium">Express API</span>
              </div>
              <span className="badge rounded-pill text-bg-success bg-opacity-25 text-success border border-success border-opacity-25 d-inline-flex align-items-center gap-1 px-2 py-1">
                <CheckCircle2 size={14} /> Online
              </span>
            </div>

            <div className="pulse-tile p-3 d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <Database size={18} style={{ color: "#818cf8" }} />
                <span className="small fw-medium">MongoDB Atlas</span>
              </div>
              <span className="badge rounded-pill text-bg-success bg-opacity-25 text-success border border-success border-opacity-25 d-inline-flex align-items-center gap-1 px-2 py-1 text-capitalize">
                <CheckCircle2 size={14} /> {status.data.database}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
