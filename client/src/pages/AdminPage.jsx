import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ShieldCheck,
  Users,
  UserPlus,
  History,
  Search,
  Pencil,
  Trash2,
  Power,
  RefreshCw,
  X,
} from "lucide-react";
import {
  clearAdminFeedback,
  fetchAdminResource,
  createAdminItem,
  updateAdminItem,
  deleteAdminItem,
  bulkDeleteAdminItems,
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  toggleAdminUserStatus,
  deleteAdminUser,
  fetchAuditLogs,
  selectAdminState,
} from "../features/admin/adminSlice";
import { selectCurrentUser } from "../features/auth/authSlice";

const ORG_TABS = [
  { key: "job-titles", label: "Job Titles" },
  { key: "pay-grades", label: "Pay Grades (INR)" },
  { key: "employment-statuses", label: "Employment Statuses" },
  { key: "departments", label: "Departments" },
  { key: "locations", label: "Locations" },
];

const EMPTY_ORG_FORM = {
  title: "",
  description: "",
  note: "",
  name: "",
  minSalary: "",
  maxSalary: "",
  code: "",
  parentDepartment: "",
  city: "",
  state: "",
  country: "India",
  pinCode: "",
  address: "",
  phone: "",
};

const EMPTY_USER_FORM = {
  username: "",
  email: "",
  password: "",
  role: "ESS",
  status: "Enabled",
};

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

export default function AdminPage() {
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const {
    itemsByResource,
    users,
    auditLogs,
    loading,
    saving,
    userSaving,
    error,
    successMessage,
  } = useSelector(selectAdminState);

  // "org" | "users" | "audit"
  const [section, setSection] = useState("users");
  const [activeOrgTab, setActiveOrgTab] = useState("job-titles");

  // Org CRUD state
  const [orgForm, setOrgForm] = useState(EMPTY_ORG_FORM);
  const [editingOrgId, setEditingOrgId] = useState(null);
  const [orgSearch, setOrgSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  // Users state
  const [userForm, setUserForm] = useState(EMPTY_USER_FORM);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    dispatch(clearAdminFeedback());
    if (section === "org") {
      setEditingOrgId(null);
      setOrgForm(EMPTY_ORG_FORM);
      setOrgSearch("");
      setSelectedIds([]);
      dispatch(fetchAdminResource(activeOrgTab));
      if (activeOrgTab === "departments") {
        dispatch(fetchAdminResource("departments"));
      }
    } else if (section === "users") {
      dispatch(
        fetchAdminUsers({
          search: userSearch,
          role: roleFilter,
          status: statusFilter,
        }),
      );
    } else if (section === "audit") {
      dispatch(fetchAuditLogs(60));
    }
  }, [dispatch, section, activeOrgTab]);

  useEffect(() => {
    if (section !== "users") return;
    const timer = setTimeout(() => {
      dispatch(
        fetchAdminUsers({
          search: userSearch,
          role: roleFilter,
          status: statusFilter,
        }),
      );
    }, 200);
    return () => clearTimeout(timer);
  }, [dispatch, section, userSearch, roleFilter, statusFilter]);

  const currentOrgItems = itemsByResource[activeOrgTab] || [];
  const departmentList = itemsByResource.departments || [];

  const filteredOrgItems = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    if (!q) return currentOrgItems;
    return currentOrgItems.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(q),
    );
  }, [currentOrgItems, orgSearch]);

  // --- ORG HANDLERS ---
  const resetOrgForm = () => {
    setOrgForm(EMPTY_ORG_FORM);
    setEditingOrgId(null);
  };

  const startEditOrg = (item) => {
    setEditingOrgId(item._id);
    setOrgForm({
      title: item.title || "",
      description: item.description || "",
      note: item.note || "",
      name: item.name || "",
      minSalary: item.minSalary ?? "",
      maxSalary: item.maxSalary ?? "",
      code: item.code || "",
      parentDepartment:
        item.parentDepartment?._id || item.parentDepartment || "",
      city: item.city || "",
      state: item.state || "",
      country: item.country || "India",
      pinCode: item.pinCode || "",
      address: item.address || "",
      phone: item.phone || "",
    });
  };

  const handleOrgSubmit = async (e) => {
    e.preventDefault();
    let payload = {};

    if (activeOrgTab === "job-titles") {
      payload = {
        title: orgForm.title,
        description: orgForm.description,
        note: orgForm.note,
      };
    } else if (activeOrgTab === "pay-grades") {
      payload = {
        name: orgForm.name,
        currency: "INR",
        minSalary: Number(orgForm.minSalary),
        maxSalary: Number(orgForm.maxSalary),
      };
    } else if (activeOrgTab === "employment-statuses") {
      payload = {
        name: orgForm.name,
        description: orgForm.description,
      };
    } else if (activeOrgTab === "departments") {
      payload = {
        code: orgForm.code,
        name: orgForm.name,
        description: orgForm.description,
        parentDepartment: orgForm.parentDepartment || null,
      };
    } else if (activeOrgTab === "locations") {
      payload = {
        name: orgForm.name,
        city: orgForm.city,
        state: orgForm.state,
        country: orgForm.country || "India",
        pinCode: orgForm.pinCode,
        address: orgForm.address,
        phone: orgForm.phone,
      };
    }

    const action = editingOrgId
      ? await dispatch(
          updateAdminItem({
            resource: activeOrgTab,
            id: editingOrgId,
            payload,
          }),
        )
      : await dispatch(createAdminItem({ resource: activeOrgTab, payload }));

    if (!action.error) {
      resetOrgForm();
      if (activeOrgTab === "departments") {
        dispatch(fetchAdminResource("departments"));
      }
    }
  };

  const handleDeleteOrg = async (id) => {
    const res = await dispatch(deleteAdminItem({ resource: activeOrgTab, id }));
    if (!res.error) {
      setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
    }
  };

  const handleBulkDeleteOrg = async () => {
    if (!selectedIds.length) return;
    const res = await dispatch(
      bulkDeleteAdminItems({ resource: activeOrgTab, ids: selectedIds }),
    );
    if (!res.error) {
      setSelectedIds([]);
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredOrgItems.map((item) => item._id);
    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  // --- USER HANDLERS ---
  const resetUserForm = () => {
    setUserForm(EMPTY_USER_FORM);
    setEditingUserId(null);
  };

  const startEditUser = (u) => {
    setEditingUserId(u._id);
    setUserForm({
      username: u.username || "",
      email: u.email || "",
      password: "",
      role: u.role || "ESS",
      status: u.status || "Enabled",
    });
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      username: userForm.username,
      email: userForm.email,
      role: userForm.role,
      status: userForm.status,
    };

    if (userForm.password.trim()) {
      payload.password = userForm.password.trim();
    }

    const res = editingUserId
      ? await dispatch(updateAdminUser({ id: editingUserId, payload }))
      : await dispatch(
          createAdminUser({ ...payload, password: userForm.password }),
        );

    if (!res.error) {
      resetUserForm();
    }
  };

  const handleToggleUserStatus = (u) => {
    const nextStatus = u.status === "Enabled" ? "Disabled" : "Enabled";
    dispatch(toggleAdminUserStatus({ id: u._id, status: nextStatus }));
  };

  const handleDeleteUser = (u) => {
    dispatch(deleteAdminUser(u._id));
  };

  const roleBadge = (role) => {
    if (role === "Admin") return "text-bg-primary";
    if (role === "Supervisor") return "text-bg-warning";
    return "text-bg-info";
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Top Section Switcher */}
      <div className="pulse-card p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h5 fw-bold mb-1">Admin Control Center</h2>
          <p className="text-secondary small mb-0">
            Manage system users, roles, account status, audit logs, and Indian
            organization master data.
          </p>
        </div>

        <div className="btn-group" role="group" aria-label="Admin sections">
          <button
            type="button"
            className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
              section === "users" ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setSection("users")}
          >
            <Users size={16} />
            Users & Roles
          </button>
          <button
            type="button"
            className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
              section === "audit" ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setSection("audit")}
          >
            <History size={16} />
            Audit Trail
          </button>
          <button
            type="button"
            className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
              section === "org" ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setSection("org")}
          >
            <ShieldCheck size={16} />
            Organization & Jobs
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between mb-0">
          <span className="small">{error}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Close alert"
            onClick={() => dispatch(clearAdminFeedback())}
          />
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success d-flex align-items-center justify-content-between mb-0">
          <span className="small">{successMessage}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Close alert"
            onClick={() => dispatch(clearAdminFeedback())}
          />
        </div>
      )}

      {/* ==================== USERS SECTION ==================== */}
      {section === "users" && (
        <div className="row g-4">
          {/* Left: Create / Edit User Form */}
          <div className="col-12 col-xl-4">
            <div className="pulse-card p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                  <UserPlus size={18} style={{ color: "#818cf8" }} />
                  {editingUserId ? "Edit User Account" : "Create System User"}
                </h3>
                {editingUserId && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-secondary p-0"
                    onClick={resetUserForm}
                    title="Cancel edit"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              <form
                onSubmit={handleUserSubmit}
                className="d-flex flex-column gap-3"
              >
                <div>
                  <label className="form-label small fw-medium">Username</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. priya.hr"
                    value={userForm.username}
                    onChange={(e) =>
                      setUserForm({ ...userForm, username: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="form-label small fw-medium">
                    Work Email
                  </label>
                  <input
                    type="email"
                    className="form-control form-control-sm"
                    placeholder="priya@pulsehr.in"
                    value={userForm.email}
                    onChange={(e) =>
                      setUserForm({ ...userForm, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="form-label small fw-medium">
                    {editingUserId
                      ? "New Password (leave blank to keep current)"
                      : "Password"}
                  </label>
                  <input
                    type="password"
                    className="form-control form-control-sm"
                    placeholder={
                      editingUserId ? "••••••••" : "Min 6 characters"
                    }
                    value={userForm.password}
                    onChange={(e) =>
                      setUserForm({ ...userForm, password: e.target.value })
                    }
                    required={!editingUserId}
                  />
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label small fw-medium">Role</label>
                    <select
                      className="form-select form-select-sm"
                      value={userForm.role}
                      onChange={(e) =>
                        setUserForm({ ...userForm, role: e.target.value })
                      }
                    >
                      <option value="Admin">Admin</option>
                      <option value="Supervisor">Supervisor</option>
                      <option value="ESS">ESS</option>
                    </select>
                  </div>

                  <div className="col-6">
                    <label className="form-label small fw-medium">Status</label>
                    <select
                      className="form-select form-select-sm"
                      value={userForm.status}
                      onChange={(e) =>
                        setUserForm({ ...userForm, status: e.target.value })
                      }
                    >
                      <option value="Enabled">Enabled</option>
                      <option value="Disabled">Disabled</option>
                    </select>
                  </div>
                </div>

                <div className="d-flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm flex-grow-1"
                    disabled={userSaving}
                  >
                    {userSaving
                      ? "Saving..."
                      : editingUserId
                        ? "Update User"
                        : "Create User"}
                  </button>
                  {editingUserId && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={resetUserForm}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Right: Search, Filters & Users Table */}
          <div className="col-12 col-xl-8">
            <div className="pulse-card p-4">
              <div className="row g-2 mb-3">
                <div className="col-12 col-md-5">
                  <div className="input-group input-group-sm">
                    <span className="input-group-text">
                      <Search size={15} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search username or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-6 col-md-3">
                  <select
                    className="form-select form-select-sm"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    aria-label="Filter by role"
                  >
                    <option value="">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="ESS">ESS</option>
                  </select>
                </div>

                <div className="col-6 col-md-4">
                  <select
                    className="form-select form-select-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                  >
                    <option value="">All Statuses</option>
                    <option value="Enabled">Enabled</option>
                    <option value="Disabled">Disabled</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="py-5 text-center text-secondary small">
                  <div
                    className="spinner-border spinner-border-sm text-primary me-2"
                    role="status"
                  />
                  Loading system users...
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 small">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="text-center text-secondary py-4"
                          >
                            No matching users found.
                          </td>
                        </tr>
                      ) : (
                        users.map((u) => {
                          const isSelf =
                            currentUser?._id &&
                            String(u._id) === String(currentUser._id);
                          return (
                            <tr key={u._id}>
                              <td>
                                <div className="fw-semibold">{u.username}</div>
                                <div className="text-secondary">{u.email}</div>
                              </td>
                              <td>
                                <span
                                  className={`badge rounded-pill ${roleBadge(
                                    u.role,
                                  )}`}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`badge rounded-pill ${
                                    u.status === "Enabled"
                                      ? "text-bg-success"
                                      : "text-bg-secondary"
                                  }`}
                                >
                                  {u.status}
                                </span>
                              </td>
                              <td className="text-end">
                                <div className="d-inline-flex gap-1">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => startEditUser(u)}
                                    title="Edit user"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-warning"
                                    onClick={() => handleToggleUserStatus(u)}
                                    disabled={userSaving || isSelf}
                                    title={
                                      isSelf
                                        ? "Cannot disable own account"
                                        : u.status === "Enabled"
                                          ? "Disable account"
                                          : "Enable account"
                                    }
                                  >
                                    <Power size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDeleteUser(u)}
                                    disabled={userSaving || isSelf}
                                    title={
                                      isSelf
                                        ? "Cannot delete own account"
                                        : "Delete user"
                                    }
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== AUDIT TRAIL SECTION ==================== */}
      {section === "audit" && (
        <div className="pulse-card p-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h3 className="h6 fw-bold mb-0">
                Audit Trail (Node.js EventEmitter)
              </h3>
              <small className="text-secondary">
                Recorded automatically whenever user or RBAC events are emitted.
              </small>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              onClick={() => dispatch(fetchAuditLogs(60))}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-5 text-center text-secondary small">
              <div
                className="spinner-border spinner-border-sm text-primary me-2"
                role="status"
              />
              Loading audit trail...
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center text-secondary py-4"
                      >
                        No audit entries yet. Create or update a user to emit an
                        event.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log._id}>
                        <td className="text-nowrap text-secondary">
                          {new Date(log.createdAt).toLocaleString("en-IN")}
                        </td>
                        <td>
                          <span className="fw-semibold">
                            {log.actorUsername}
                          </span>{" "}
                          <span className="badge text-bg-dark border">
                            {log.actorRole}
                          </span>
                        </td>
                        <td>
                          <span className="badge text-bg-primary">
                            {log.action}
                          </span>
                        </td>
                        <td className="fw-medium">{log.targetLabel || "—"}</td>
                        <td className="text-secondary">{log.details || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== ORG & JOBS SECTION (DAY 4) ==================== */}
      {section === "org" && (
        <div className="d-flex flex-column gap-3">
          <ul className="nav nav-pills flex-wrap gap-2">
            {ORG_TABS.map((tab) => (
              <li className="nav-item" key={tab.key}>
                <button
                  type="button"
                  className={`nav-link btn btn-sm ${
                    activeOrgTab === tab.key
                      ? "active"
                      : "btn-outline-secondary"
                  }`}
                  onClick={() => setActiveOrgTab(tab.key)}
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <div className="pulse-card p-4">
                <h3 className="h6 fw-bold mb-3">
                  {editingOrgId ? "Edit Record" : "Add Record"} —{" "}
                  {ORG_TABS.find((t) => t.key === activeOrgTab)?.label}
                </h3>

                <form
                  onSubmit={handleOrgSubmit}
                  className="d-flex flex-column gap-3"
                >
                  {activeOrgTab === "job-titles" && (
                    <>
                      <div>
                        <label className="form-label small fw-medium">
                          Job Title
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={orgForm.title}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, title: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div>
                        <label className="form-label small fw-medium">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          className="form-control form-control-sm"
                          value={orgForm.description}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="form-label small fw-medium">
                          Note
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={orgForm.note}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, note: e.target.value })
                          }
                        />
                      </div>
                    </>
                  )}

                  {activeOrgTab === "pay-grades" && (
                    <>
                      <div>
                        <label className="form-label small fw-medium">
                          Pay Grade Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={orgForm.name}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, name: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="row g-2">
                        <div className="col-6">
                          <label className="form-label small fw-medium">
                            Min CTC (INR ₹)
                          </label>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={orgForm.minSalary}
                            onChange={(e) =>
                              setOrgForm({
                                ...orgForm,
                                minSalary: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label small fw-medium">
                            Max CTC (INR ₹)
                          </label>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={orgForm.maxSalary}
                            onChange={(e) =>
                              setOrgForm({
                                ...orgForm,
                                maxSalary: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {activeOrgTab === "employment-statuses" && (
                    <>
                      <div>
                        <label className="form-label small fw-medium">
                          Status Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="e.g. Fixed-Term Employee"
                          value={orgForm.name}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, name: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div>
                        <label className="form-label small fw-medium">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          className="form-control form-control-sm"
                          value={orgForm.description}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </>
                  )}

                  {activeOrgTab === "departments" && (
                    <>
                      <div className="row g-2">
                        <div className="col-4">
                          <label className="form-label small fw-medium">
                            Code
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm text-uppercase"
                            placeholder="ENG"
                            value={orgForm.code}
                            onChange={(e) =>
                              setOrgForm({ ...orgForm, code: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="col-8">
                          <label className="form-label small fw-medium">
                            Department Name
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Engineering"
                            value={orgForm.name}
                            onChange={(e) =>
                              setOrgForm({ ...orgForm, name: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="form-label small fw-medium">
                          Parent Unit
                        </label>
                        <select
                          className="form-select form-select-sm"
                          value={orgForm.parentDepartment}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              parentDepartment: e.target.value,
                            })
                          }
                        >
                          <option value="">None (Top-Level Unit)</option>
                          {departmentList
                            .filter((d) => d._id !== editingOrgId)
                            .map((d) => (
                              <option key={d._id} value={d._id}>
                                {d.code} — {d.name}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="form-label small fw-medium">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          className="form-control form-control-sm"
                          value={orgForm.description}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </>
                  )}

                  {activeOrgTab === "locations" && (
                    <>
                      <div>
                        <label className="form-label small fw-medium">
                          Branch Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Chennai OMR Hub"
                          value={orgForm.name}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, name: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="row g-2">
                        <div className="col-6">
                          <label className="form-label small fw-medium">
                            City
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={orgForm.city}
                            onChange={(e) =>
                              setOrgForm({ ...orgForm, city: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label small fw-medium">
                            State
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={orgForm.state}
                            onChange={(e) =>
                              setOrgForm({ ...orgForm, state: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                      <div className="row g-2">
                        <div className="col-6">
                          <label className="form-label small fw-medium">
                            PIN Code (6-digit)
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="600097"
                            value={orgForm.pinCode}
                            onChange={(e) =>
                              setOrgForm({
                                ...orgForm,
                                pinCode: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label small fw-medium">
                            Country
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={orgForm.country}
                            onChange={(e) =>
                              setOrgForm({
                                ...orgForm,
                                country: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <label className="form-label small fw-medium">
                          Address
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={orgForm.address}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, address: e.target.value })
                          }
                        />
                      </div>
                    </>
                  )}

                  <div className="d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm flex-grow-1"
                      disabled={saving}
                    >
                      {saving
                        ? "Saving..."
                        : editingOrgId
                          ? "Save Changes"
                          : "Add Record"}
                    </button>
                    {editingOrgId && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={resetOrgForm}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            <div className="col-12 col-lg-8">
              <div className="pulse-card p-4">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <div
                    className="input-group input-group-sm"
                    style={{ maxWidth: "260px" }}
                  >
                    <span className="input-group-text">
                      <Search size={14} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Filter records..."
                      value={orgSearch}
                      onChange={(e) => setOrgSearch(e.target.value)}
                    />
                  </div>

                  {selectedIds.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={handleBulkDeleteOrg}
                      disabled={saving}
                    >
                      Delete Selected ({selectedIds.length})
                    </button>
                  )}
                </div>

                {loading ? (
                  <div className="py-5 text-center text-secondary small">
                    <div
                      className="spinner-border spinner-border-sm text-primary me-2"
                      role="status"
                    />
                    Loading records...
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0 small">
                      <thead>
                        <tr>
                          <th style={{ width: "36px" }}>
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={
                                filteredOrgItems.length > 0 &&
                                filteredOrgItems.every((item) =>
                                  selectedIds.includes(item._id),
                                )
                              }
                              onChange={toggleSelectAll}
                            />
                          </th>
                          <th>Primary</th>
                          <th>Secondary</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrgItems.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              className="text-center text-secondary py-4"
                            >
                              No records found for this tab.
                            </td>
                          </tr>
                        ) : (
                          filteredOrgItems.map((item) => (
                            <tr key={item._id}>
                              <td>
                                <input
                                  type="checkbox"
                                  className="form-check-input"
                                  checked={selectedIds.includes(item._id)}
                                  onChange={() => toggleSelectRow(item._id)}
                                />
                              </td>
                              <td className="fw-semibold">
                                {activeOrgTab === "job-titles" && item.title}
                                {activeOrgTab === "departments" &&
                                  `${item.code} — ${item.name}`}
                                {activeOrgTab !== "job-titles" &&
                                  activeOrgTab !== "departments" &&
                                  item.name}
                              </td>
                              <td className="text-secondary">
                                {activeOrgTab === "job-titles" &&
                                  (item.description || item.note || "—")}
                                {activeOrgTab === "pay-grades" &&
                                  `${formatINR(item.minSalary)} – ${formatINR(
                                    item.maxSalary,
                                  )}`}
                                {activeOrgTab === "employment-statuses" &&
                                  (item.description || "—")}
                                {activeOrgTab === "departments" &&
                                  (item.parentDepartment
                                    ? `Parent: ${
                                        item.parentDepartment.code || ""
                                      } ${item.parentDepartment.name || ""}`
                                    : "Top-Level")}
                                {activeOrgTab === "locations" &&
                                  `${item.city}, ${item.state}${
                                    item.pinCode ? ` - ${item.pinCode}` : ""
                                  }`}
                              </td>
                              <td className="text-end">
                                <div className="d-inline-flex gap-1">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => startEditOrg(item)}
                                    title="Edit"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDeleteOrg(item._id)}
                                    title="Delete"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
