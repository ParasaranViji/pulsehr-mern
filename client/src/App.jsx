import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCurrentUser, selectAuth } from "./features/auth/authSlice.js";
import { selectTheme } from "./features/ui/uiSlice.js";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AppLayout from "./components/AppLayout.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ModulePlaceholderPage from "./pages/ModulePlaceholderPage.jsx";
import UnauthorizedPage from "./pages/UnauthorizedPage.jsx";

export default function App() {
  const dispatch = useDispatch();
  const theme = useSelector(selectTheme);
  const { token } = useSelector(selectAuth);

  // Sync Bootstrap 5.3.9 Dark/Light attribute with Redux uiSlice
  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
  }, [theme]);

  // Verify stored JWT with Express /api/auth/me when app boots
  useEffect(() => {
    if (token) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, token]);

  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Authenticated Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />

          {/* Admin-Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
            <Route
              path="admin"
              element={
                <ModulePlaceholderPage
                  title="Admin & Organization Setup"
                  day="Days 4–5"
                  description="Manage Job Titles, INR Pay Grades, Employment Statuses, Departments, Locations, and User Accounts."
                />
              }
            />
          </Route>

          {/* Admin & Supervisor Routes */}
          <Route
            element={<ProtectedRoute allowedRoles={["Admin", "Supervisor"]} />}
          >
            <Route
              path="pim"
              element={
                <ModulePlaceholderPage
                  title="PIM — Employee Management"
                  day="Days 6–9"
                  description="Manage Employee profiles, Indian statutory IDs (PAN, UAN, ESIC), 50% Wage Rule CTC structures, and CSV imports."
                />
              }
            />
            <Route
              path="recruitment"
              element={
                <ModulePlaceholderPage
                  title="Recruitment & Hiring Pipeline"
                  day="Days 16–17"
                  description="Publish vacancies, review resumes, and auto-create PIM Employee records when candidates are hired."
                />
              }
            />
          </Route>

          {/* All Authenticated Roles */}
          <Route
            path="leave"
            element={
              <ModulePlaceholderPage
                title="Leave Management (India)"
                day="Days 11–13"
                description="Apply for CL/SL/EL/Maternity leave with Indian holiday exclusion, balance checks, and supervisor approvals."
              />
            }
          />
          <Route
            path="time"
            element={
              <ModulePlaceholderPage
                title="Time, Attendance & Muster Roll"
                day="Days 14–15"
                description="Server-timestamped Punch In/Out, weekly project timesheets, and downloadable statutory attendance registers."
              />
            }
          />
          <Route
            path="my-info"
            element={
              <ModulePlaceholderPage
                title="My Info (Employee Self-Service)"
                day="Day 10"
                description="Update personal and contact details while viewing read-only Job, CTC, and statutory deduction breakdowns."
              />
            }
          />
          <Route
            path="performance"
            element={
              <ModulePlaceholderPage
                title="Performance & KPIs"
                day="Day 18"
                description="Track role-based KPIs, complete supervisor reviews, and monitor aggregated performance ratings."
              />
            }
          />
          <Route
            path="directory"
            element={
              <ModulePlaceholderPage
                title="Company Directory"
                day="Day 10"
                description="Full-text searchable employee directory powered by MongoDB Text Indexes."
              />
            }
          />
          <Route
            path="buzz"
            element={
              <ModulePlaceholderPage
                title="Company Buzz & Announcements"
                day="Day 19"
                description="Internal company news feed, celebrations, and HR announcements."
              />
            }
          />
          <Route path="unauthorized" element={<UnauthorizedPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
