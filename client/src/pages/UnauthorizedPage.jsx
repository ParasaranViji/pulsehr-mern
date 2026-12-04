import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { selectUserRole } from "../features/auth/authSlice";

export default function UnauthorizedPage() {
  const role = useSelector(selectUserRole);

  return (
    <div
      className="pulse-card p-4 p-md-5 text-center mx-auto"
      style={{ maxWidth: "520px" }}
    >
      <div
        className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3 bg-danger bg-opacity-10 text-danger"
        style={{ width: "60px", height: "60px" }}
      >
        <ShieldAlert size={28} />
      </div>
      <h2 className="h4 fw-bold mb-2">403 — Access Restricted</h2>
      <p className="text-secondary small mb-4">
        Your current role (<strong>{role}</strong>) does not have permission to
        view this module. Contact your HR Admin if you believe this is a
        mistake.
      </p>
      <Link
        to="/dashboard"
        className="btn btn-indigo btn-sm px-3 py-2 d-inline-flex align-items-center gap-2"
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
    </div>
  );
}
