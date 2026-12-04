import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Sidebar from "./Sidebar";
import TopNavbar from "./TopNavbar";
import { selectSidebarCollapsed } from "../features/ui/uiSlice";

export default function AppLayout() {
  const collapsed = useSelector(selectSidebarCollapsed);

  return (
    <div className="min-vh-100">
      <Sidebar />
      <div
        className={`pulse-main-wrapper d-flex flex-column ${
          collapsed ? "sidebar-collapsed" : ""
        }`}
      >
        <TopNavbar />
        <main className="flex-grow-1 p-3 p-md-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
