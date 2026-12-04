import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  CalendarDays,
  Clock,
  Briefcase,
  UserCircle,
  TrendingUp,
  BookUser,
  MessageSquareHeart,
  Sparkles,
  X,
} from "lucide-react";
import { selectUserRole } from "../features/auth/authSlice";
import {
  selectSidebarCollapsed,
  selectMobileSidebarOpen,
  setMobileSidebarOpen,
} from "../features/ui/uiSlice";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["Admin", "Supervisor", "ESS"],
  },
  {
    label: "Admin",
    path: "/admin",
    icon: ShieldCheck,
    roles: ["Admin"],
  },
  {
    label: "PIM (Employees)",
    path: "/pim",
    icon: Users,
    roles: ["Admin", "Supervisor"],
  },
  {
    label: "Leave",
    path: "/leave",
    icon: CalendarDays,
    roles: ["Admin", "Supervisor", "ESS"],
  },
  {
    label: "Time & Attendance",
    path: "/time",
    icon: Clock,
    roles: ["Admin", "Supervisor", "ESS"],
  },
  {
    label: "Recruitment",
    path: "/recruitment",
    icon: Briefcase,
    roles: ["Admin", "Supervisor"],
  },
  {
    label: "My Info",
    path: "/my-info",
    icon: UserCircle,
    roles: ["Admin", "Supervisor", "ESS"],
  },
  {
    label: "Performance",
    path: "/performance",
    icon: TrendingUp,
    roles: ["Admin", "Supervisor", "ESS"],
  },
  {
    label: "Directory",
    path: "/directory",
    icon: BookUser,
    roles: ["Admin", "Supervisor", "ESS"],
  },
  {
    label: "Company Buzz",
    path: "/buzz",
    icon: MessageSquareHeart,
    roles: ["Admin", "Supervisor", "ESS"],
  },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const userRole = useSelector(selectUserRole);
  const collapsed = useSelector(selectSidebarCollapsed);
  const mobileOpen = useSelector(selectMobileSidebarOpen);

  const visibleLinks = NAV_ITEMS.filter((item) =>
    item.roles.includes(userRole),
  );

  const closeMobile = () => dispatch(setMobileSidebarOpen(false));

  return (
    <>
      {mobileOpen && (
        <div
          className="pulse-mobile-backdrop d-lg-none"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`pulse-sidebar d-flex flex-column ${
          collapsed ? "collapsed" : ""
        } ${mobileOpen ? "mobile-open" : ""}`}
      >
        {/* Brand Header */}
        <div
          className="d-flex align-items-center justify-content-between px-3 border-bottom"
          style={{ height: "64px" }}
        >
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <div
              className="pulse-icon-box"
              style={{ width: "38px", height: "38px" }}
            >
              <Sparkles size={20} />
            </div>
            {!collapsed && (
              <div className="text-truncate">
                <div className="fw-bold lh-sm">PulseHR India</div>
                <small
                  className="text-secondary"
                  style={{ fontSize: "0.7rem" }}
                >
                  2026 Compliance Suite
                </small>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-sm btn-link text-secondary d-lg-none p-1"
            onClick={closeMobile}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-grow-1 overflow-y-auto p-2 d-flex flex-column gap-1">
          {visibleLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `pulse-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} className="flex-shrink-0" />
                {!collapsed && (
                  <span className="text-truncate">{item.label}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Role Indicator */}
        {!collapsed && (
          <div className="p-3 border-top">
            <div className="pulse-tile p-2 px-3 d-flex align-items-center justify-content-between">
              <span className="small text-secondary">Access Level</span>
              <span className="badge rounded-pill text-bg-primary">
                {userRole}
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
