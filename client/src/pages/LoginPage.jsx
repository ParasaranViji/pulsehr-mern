import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Sparkles,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Sun,
  Moon,
  ShieldCheck,
} from "lucide-react";
import {
  loginUser,
  clearAuthError,
  selectAuth,
} from "../features/auth/authSlice";
import { selectTheme, toggleTheme } from "../features/ui/uiSlice";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, loading, error } = useSelector(selectAuth);
  const theme = useSelector(selectTheme);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    dispatch(loginUser({ username: username.trim(), password }));
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center p-3 position-relative">
      {/* Top-right theme switcher */}
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary rounded-circle position-absolute top-0 end-0 m-3 m-md-4 d-inline-flex align-items-center justify-content-center"
        style={{ width: "40px", height: "40px" }}
        onClick={() => dispatch(toggleTheme())}
        aria-label="Toggle Dark or Light mode"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div
        className="pulse-card shadow-lg p-4 p-md-5 w-100"
        style={{ maxWidth: "440px" }}
      >
        {/* Brand Header */}
        <div className="text-center mb-4">
          <div
            className="pulse-icon-box mx-auto mb-3"
            style={{ width: "54px", height: "54px" }}
          >
            <Sparkles size={26} />
          </div>
          <h1 className="h4 fw-bold mb-1">Welcome to PulseHR India</h1>
          <p className="small text-secondary mb-0">
            Sign in to access your HR &amp; Employee Self-Service workspace
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 small rounded-3"
            role="alert"
          >
            <AlertCircle size={17} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="username" className="form-label small fw-medium">
              Username or Work Email
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <User size={16} className="text-secondary" />
              </span>
              <input
                id="username"
                type="text"
                className="form-control"
                placeholder="e.g. admin or arjun@pulsehr.in"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) dispatch(clearAuthError());
                }}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label small fw-medium">
              Password
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <Lock size={16} className="text-secondary" />
              </span>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) dispatch(clearAuthError());
                }}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-indigo w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
            disabled={loading || !username.trim() || !password}
          >
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Compliance Footer */}
        <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-center gap-2 text-secondary small">
          <ShieldCheck size={15} style={{ color: "#818cf8" }} />
          <span>2026 Indian Labour Codes &amp; JWT Protected</span>
        </div>
      </div>
    </div>
  );
}
