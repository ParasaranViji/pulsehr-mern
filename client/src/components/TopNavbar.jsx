import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  LogOut,
  UserCircle,
  ChevronDown,
} from "lucide-react";
import { logout, selectCurrentUser } from "../features/auth/authSlice";
import {
  selectTheme,
  selectSidebarCollapsed,
  toggleTheme,
  toggleSidebar,
  setMobileSidebarOpen,
} from "../features/ui/uiSlice";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/admin": "Admin & Organization",
  "/pim": "PIM — Employee Management",
  "/leave": "Leave Management",
  "/time": "Time & Attendance",
  "/recruitment": "Recruitment & Hiring",
  "/my-info": "My Info (Self-Service)",
  "/performance": "Performance & KPIs",
  "/directory": "Company Directory",
  "/buzz": "Company Buzz",
  "/unauthorized": "Access Restricted",
};

export default function TopNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector(selectCurrentUser);
  const theme = useSelector(selectTheme);
  const collapsed = useSelector(selectSidebarCollapsed);

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const pageTitle = PAGE_TITLES[location.pathname] || "PulseHR India";

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const roleBadgeClass =
    user?.role === "Admin"
      ? "text-bg-primary"
      : user?.role === "Supervisor"
        ? "text-bg-warning"
        : "text-bg-success";

  return (
    <header className="pulse-navbar d-flex align-items-center justify-content-between px-3 px-md-4">
      {/* Left: Collapse / Mobile Drawer Trigger + Page Title */}
      <div className="d-flex align-items-center gap-2 gap-md-3">
        {/* Mobile menu trigger */}
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary d-lg-none border-0"
          onClick={() => dispatch(setMobileSidebarOpen(true))}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        {/* Desktop sidebar collapse toggle */}
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary d-none d-lg-inline-flex align-items-center border-0"
          onClick={() => dispatch(toggleSidebar())}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label="Toggle sidebar width"
        >
          {collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>

        <h1 className="h6 fw-semibold mb-0">{pageTitle}</h1>
      </div>

      {/* Right: Dark/Light Toggle + Profile Dropdown */}
      <div className="d-flex align-items-center gap-2 gap-md-3">
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary rounded-circle d-inline-flex align-items-center justify-content-center"
          style={{ width: "36px", height: "36px" }}
          onClick={() => dispatch(toggleTheme())}
          title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
          aria-label="Toggle color theme"
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Profile Dropdown */}
        <div className="dropdown position-relative" ref={dropdownRef}>
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 border rounded-pill py-1 ps-1 pe-2"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
          >
            <span className="pulse-avatar">
              {user?.username?.slice(0, 2) || "HR"}
            </span>
            <div className="d-none d-sm-block text-start lh-1 me-1">
              <div className="small fw-semibold text-capitalize">
                {user?.username || "User"}
              </div>
              <small className="text-secondary" style={{ fontSize: "0.7rem" }}>
                {user?.role}
              </small>
            </div>
            <ChevronDown size={14} className="text-secondary" />
          </button>

          {menuOpen && (
            <div
              className="dropdown-menu dropdown-menu-end show shadow-lg p-2 mt-2"
              style={{ minWidth: "230px", right: 0 }}
            >
              <div className="px-2 py-2 border-bottom mb-1">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="fw-semibold small text-capitalize">
                    {user?.username}
                  </span>
                  <span className={`badge rounded-pill ${roleBadgeClass}`}>
                    {user?.role}
                  </span>
                </div>
                <div className="small text-secondary text-truncate mt-1">
                  {user?.email}
                </div>
              </div>

              <button
                type="button"
                className="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2 small"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/my-info");
                }}
              >
                <UserCircle size={16} />
                My Profile &amp; Info
              </button>

              <hr className="dropdown-divider my-1" />

              <button
                type="button"
                className="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2 small text-danger"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
