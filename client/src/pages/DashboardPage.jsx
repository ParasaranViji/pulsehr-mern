import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  Users,
  CalendarClock,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Server,
  Database,
  ArrowRight,
} from "lucide-react";
import { selectCurrentUser } from "../features/auth/authSlice";
import axiosClient from "../api/axiosClient";

export default function DashboardPage() {
  const user = useSelector(selectCurrentUser);

  // Native fetch() demo (FITA Syllabus: demonstrates fetch alongside Axios)
  const [health, setHealth] = useState({
    loading: true,
    data: null,
    error: null,
  });

  // Live Axios JWT Interceptor + RBAC verification state
  const [rbacTest, setRbacTest] = useState({
    loading: false,
    status: null,
    message: null,
  });

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/health");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setHealth({ loading: false, data: json, error: null });
      } catch (err) {
        setHealth({ loading: false, data: null, error: err.message });
      }
    };
    checkHealth();
  }, []);

  const runAdminRbacCheck = async () => {
    setRbacTest({ loading: true, status: null, message: null });
    try {
      const { data } = await axiosClient.get("/auth/admin-check");
      setRbacTest({ loading: false, status: "success", message: data.message });
    } catch (error) {
      setRbacTest({
        loading: false,
        status: "error",
        message: `${error.response?.status || "ERR"} — ${
          error.response?.data?.message || error.message
        }`,
      });
    }
  };

  const todayFormatted = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="container-fluid px-0">
      {/* Greeting Header */}
      <div className="pulse-card p-4 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div>
          <span className="badge rounded-pill text-bg-primary bg-opacity-25 text-primary border border-primary border-opacity-25 mb-2">
            Day 3 — UI Shell &amp; Auth Active
          </span>
          <h2 className="h4 fw-bold mb-1 text-capitalize">
            Welcome back, {user?.username}
          </h2>
          <p className="small text-secondary mb-0">
            {todayFormatted} · Logged in as <strong>{user?.role}</strong> (
            {user?.email})
          </p>
        </div>

        {/* Live Health Pills via fetch() */}
        <div className="d-flex flex-wrap gap-2">
          <div className="pulse-tile px-3 py-2 d-flex align-items-center gap-2 small">
            <Server size={15} style={{ color: "#818cf8" }} />
            <span>API:</span>
            {health.data ? (
              <span className="text-success fw-semibold d-inline-flex align-items-center gap-1">
                <CheckCircle2 size={14} /> Online
              </span>
            ) : (
              <span className="text-secondary">
                {health.loading ? "Checking..." : "Offline"}
              </span>
            )}
          </div>

          <div className="pulse-tile px-3 py-2 d-flex align-items-center gap-2 small">
            <Database size={15} style={{ color: "#818cf8" }} />
            <span>MongoDB:</span>
            {health.data ? (
              <span className="text-success fw-semibold text-capitalize d-inline-flex align-items-center gap-1">
                <CheckCircle2 size={14} /> {health.data.database}
              </span>
            ) : (
              <span className="text-secondary">
                {health.loading ? "Checking..." : "Error"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 4 Starter KPI Bento Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="pulse-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="small text-secondary fw-medium">
                Active Workforce
              </span>
              <div
                className="pulse-icon-box"
                style={{ width: "38px", height: "38px" }}
              >
                <Users size={18} />
              </div>
            </div>
            <div className="h4 fw-bold mb-1">2 Seeded</div>
            <small className="text-secondary">
              PIM directory unlocks on Day 6
            </small>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="pulse-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="small text-secondary fw-medium">
                Indian Leave Policy
              </span>
              <div
                className="pulse-icon-box"
                style={{ width: "38px", height: "38px" }}
              >
                <CalendarClock size={18} />
              </div>
            </div>
            <div className="h4 fw-bold mb-1">CL · SL · EL</div>
            <small className="text-secondary">
              Leave engine unlocks on Days 11–13
            </small>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="pulse-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="small text-secondary fw-medium">
                2026 EPF / ESI Caps
              </span>
              <div
                className="pulse-icon-box"
                style={{ width: "38px", height: "38px" }}
              >
                <IndianRupee size={18} />
              </div>
            </div>
            <div className="h4 fw-bold mb-1">₹25K / ₹21K</div>
            <small className="text-secondary">
              50% Wage Rule active on Day 8
            </small>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="pulse-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="small text-secondary fw-medium">
                Session Security
              </span>
              <div
                className="pulse-icon-box"
                style={{ width: "38px", height: "38px" }}
              >
                <ShieldCheck size={18} />
              </div>
            </div>
            <div className="h4 fw-bold mb-1 text-success">JWT Active</div>
            <small className="text-secondary">
              Axios Bearer Interceptor wired
            </small>
          </div>
        </div>
      </div>

      {/* Lower Row: Live Axios + RBAC Verification + Quick Module Links */}
      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="pulse-card p-4 h-100">
            <h3 className="h6 fw-bold mb-2">
              Live Day 3 Verification: Axios JWT Interceptor &amp; RBAC Gate
            </h3>
            <p className="small text-secondary mb-3">
              Click below to call <code>GET /api/auth/admin-check</code> through{" "}
              <code>axiosClient</code>. Your JWT is attached automatically—
              <strong>Admin</strong> receives <code>200 OK</code> while{" "}
              <strong>ESS</strong> receives <code>403 Forbidden</code>.
            </p>

            <button
              type="button"
              className="btn btn-indigo btn-sm px-3 py-2 fw-medium"
              onClick={runAdminRbacCheck}
              disabled={rbacTest.loading}
            >
              {rbacTest.loading
                ? "Verifying JWT..."
                : "Test /api/auth/admin-check"}
            </button>

            {rbacTest.status === "success" && (
              <div className="alert alert-success d-flex align-items-center gap-2 small mt-3 mb-0 py-2">
                <CheckCircle2 size={16} className="flex-shrink-0" />
                <span>{rbacTest.message}</span>
              </div>
            )}

            {rbacTest.status === "error" && (
              <div className="alert alert-danger d-flex align-items-center gap-2 small mt-3 mb-0 py-2">
                <XCircle size={16} className="flex-shrink-0" />
                <span>{rbacTest.message}</span>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="pulse-card p-4 h-100">
            <h3 className="h6 fw-bold mb-3">Next Up on the Roadmap</h3>
            <div className="d-flex flex-column gap-2">
              {user?.role === "Admin" && (
                <Link
                  to="/admin"
                  className="pulse-tile p-3 text-decoration-none text-reset d-flex align-items-center justify-content-between"
                >
                  <div>
                    <div className="small fw-semibold">
                      Day 4: Admin &amp; Organization
                    </div>
                    <small className="text-secondary">
                      Job Titles, INR Pay Grades, Departments
                    </small>
                  </div>
                  <ArrowRight size={16} className="text-secondary" />
                </Link>
              )}

              <Link
                to="/my-info"
                className="pulse-tile p-3 text-decoration-none text-reset d-flex align-items-center justify-content-between"
              >
                <div>
                  <div className="small fw-semibold">My Info (ESS Portal)</div>
                  <small className="text-secondary">
                    Personal, PAN/UAN, and self-service profile
                  </small>
                </div>
                <ArrowRight size={16} className="text-secondary" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
