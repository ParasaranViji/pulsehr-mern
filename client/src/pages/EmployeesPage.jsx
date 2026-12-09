import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Search, UserCheck, Shield } from "lucide-react";
import {
  fetchEmployees,
  createEmployeeRecord,
  deleteEmployeeRecord,
  clearEmployeeFeedback,
  selectEmployeesState,
} from "../features/employees/employeeSlice";
import {
  fetchAdminResource,
  selectAdminItems,
} from "../features/admin/adminSlice";

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  workEmail: "",
  phone: "",
  employmentStatus: "Permanent",
  systemRole: "ESS",
  departmentId: "",
  jobTitleId: "",
  pan: "",
  maskedAadhaar: "",
  uan: "",
  esic: "",
  bankIfsc: "",
  createLogin: false,
  username: "",
  password: "",
};

export default function EmployeesPage() {
  const dispatch = useDispatch();
  const { list, loading, saving, error, notice } =
    useSelector(selectEmployeesState);
  const departments = useSelector(selectAdminItems("departments"));
  const jobTitles = useSelector(selectAdminItems("job-titles"));

  const [filters, setFilters] = useState({
    search: "",
    department: "",
    status: "",
    role: "",
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  useEffect(() => {
    dispatch(fetchEmployees(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    dispatch(fetchAdminResource("departments"));
    dispatch(fetchAdminResource("job-titles"));
  }, [dispatch]);

  const setField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { pan, maskedAadhaar, uan, esic, bankIfsc, ...rest } = form;
    const payload = {
      ...rest,
      statutory: { pan, maskedAadhaar, uan, esic, bankIfsc },
    };
    const res = await dispatch(createEmployeeRecord(payload));
    if (createEmployeeRecord.fulfilled.match(res)) {
      setForm(INITIAL_FORM);
      setShowForm(false);
    }
  };

  return (
    <div className="container-fluid py-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h4 className="mb-0 fw-semibold">Employee Directory (PIM)</h4>
          <small className="text-body-secondary">
            2026 Indian statutory records & atomic login provisioning
          </small>
        </div>
        <button
          type="button"
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => {
            dispatch(clearEmployeeFeedback());
            setShowForm((v) => !v);
          }}
        >
          <Plus size={16} />
          {showForm ? "Close Form" : "Add Employee"}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible" role="alert">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => dispatch(clearEmployeeFeedback())}
          />
        </div>
      )}
      {notice && (
        <div className="alert alert-success alert-dismissible" role="alert">
          {notice}
          <button
            type="button"
            className="btn-close"
            onClick={() => dispatch(clearEmployeeFeedback())}
          />
        </div>
      )}

      {showForm && (
        <form className="card shadow-sm mb-4" onSubmit={handleSubmit}>
          <div className="card-header fw-semibold">
            New Employee & Optional Login Account
          </div>
          <div className="card-body row g-3">
            <div className="col-md-4">
              <label className="form-label">First Name *</label>
              <input
                className="form-control"
                required
                value={form.firstName}
                onChange={(e) => setField("firstName", e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Last Name *</label>
              <input
                className="form-control"
                required
                value={form.lastName}
                onChange={(e) => setField("lastName", e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Work Email *</label>
              <input
                type="email"
                className="form-control"
                required
                value={form.workEmail}
                onChange={(e) => setField("workEmail", e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Department</label>
              <select
                className="form-select"
                value={form.departmentId}
                onChange={(e) => setField("departmentId", e.target.value)}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Job Title</label>
              <select
                className="form-select"
                value={form.jobTitleId}
                onChange={(e) => setField("jobTitleId", e.target.value)}
              >
                <option value="">Select Job Title</option>
                {jobTitles.map((j) => (
                  <option key={j._id} value={j._id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Employment Status</label>
              <select
                className="form-select"
                value={form.employmentStatus}
                onChange={(e) => setField("employmentStatus", e.target.value)}
              >
                <option value="Permanent">Permanent</option>
                <option value="Fixed-Term">Fixed-Term</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Phone</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
              />
            </div>

            <div className="col-12">
              <hr className="my-1" />
              <span className="small fw-semibold text-body-secondary">
                2026 Indian Statutory Details
              </span>
            </div>
            <div className="col-md-3">
              <label className="form-label">PAN</label>
              <input
                className="form-control text-uppercase"
                placeholder="ABCDE1234F"
                value={form.pan}
                onChange={(e) => setField("pan", e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Masked Aadhaar</label>
              <input
                className="form-control"
                placeholder="XXXX-XXXX-1234"
                value={form.maskedAadhaar}
                onChange={(e) => setField("maskedAadhaar", e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">UAN (12 digits)</label>
              <input
                className="form-control"
                placeholder="100123456789"
                value={form.uan}
                onChange={(e) => setField("uan", e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">ESIC (10 digits)</label>
              <input
                className="form-control"
                placeholder="3100123456"
                value={form.esic}
                onChange={(e) => setField("esic", e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Bank IFSC</label>
              <input
                className="form-control text-uppercase"
                placeholder="HDFC0001234"
                value={form.bankIfsc}
                onChange={(e) => setField("bankIfsc", e.target.value)}
              />
            </div>

            <div className="col-12">
              <div className="form-check form-switch">
                <input
                  id="createLoginSwitch"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.createLogin}
                  onChange={(e) => setField("createLogin", e.target.checked)}
                />
                <label
                  htmlFor="createLoginSwitch"
                  className="form-check-label fw-medium"
                >
                  Create Login Details atomically with Employee
                </label>
              </div>
            </div>

            {form.createLogin && (
              <>
                <div className="col-md-4">
                  <label className="form-label">Username *</label>
                  <input
                    className="form-control"
                    required={form.createLogin}
                    value={form.username}
                    onChange={(e) => setField("username", e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Password *</label>
                  <input
                    type="password"
                    className="form-control"
                    required={form.createLogin}
                    value={form.password}
                    onChange={(e) => setField("password", e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">System Role</label>
                  <select
                    className="form-select"
                    value={form.systemRole}
                    onChange={(e) => setField("systemRole", e.target.value)}
                  >
                    <option value="ESS">ESS</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </>
            )}

            <div className="col-12 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Employee"}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="card shadow-sm mb-3">
        <div className="card-body row g-2">
          <div className="col-md-5">
            <div className="input-group">
              <span className="input-group-text">
                <Search size={16} />
              </span>
              <input
                className="form-control"
                placeholder="Search ID, name, email, PAN, UAN, ESIC..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, search: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="col-md-3">
            <select
              className="form-select"
              value={filters.department}
              onChange={(e) =>
                setFilters((f) => ({ ...f, department: e.target.value }))
              }
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select"
              value={filters.status}
              onChange={(e) =>
                setFilters((f) => ({ ...f, status: e.target.value }))
              }
            >
              <option value="">All Statuses</option>
              <option value="Permanent">Permanent</option>
              <option value="Fixed-Term">Fixed-Term</option>
              <option value="Contract">Contract</option>
              <option value="Intern">Intern</option>
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select"
              value={filters.role}
              onChange={(e) =>
                setFilters((f) => ({ ...f, role: e.target.value }))
              }
            >
              <option value="">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Supervisor">Supervisor</option>
              <option value="ESS">ESS</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Emp ID</th>
                <th>Employee</th>
                <th>Dept / Role</th>
                <th>Statutory (PAN / UAN / ESIC)</th>
                <th>Login</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    Loading employees...
                  </td>
                </tr>
              ) : list.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-4 text-body-secondary"
                  >
                    No matching employees found.
                  </td>
                </tr>
              ) : (
                list.map((emp) => (
                  <tr key={emp._id}>
                    <td className="fw-semibold text-nowrap">{emp.empCode}</td>
                    <td>
                      <div className="fw-medium">
                        {emp.firstName} {emp.lastName}
                      </div>
                      <small className="text-body-secondary">
                        {emp.workEmail}
                      </small>
                    </td>
                    <td>
                      <div>{emp.departmentId?.name || "—"}</div>
                      <small className="text-body-secondary">
                        {emp.jobTitleId?.title || emp.employmentStatus}
                      </small>
                    </td>
                    <td className="small">
                      <div>
                        PAN: {emp.statutory?.pan || "—"} · Aadhaar:{" "}
                        {emp.statutory?.maskedAadhaar || "—"}
                      </div>
                      <div className="text-body-secondary">
                        UAN: {emp.statutory?.uan || "—"} · ESIC:{" "}
                        {emp.statutory?.esic || "—"}
                      </div>
                    </td>
                    <td>
                      {emp.userId ? (
                        <span className="badge text-bg-success d-inline-flex align-items-center gap-1">
                          <UserCheck size={12} /> {emp.userId.username} (
                          {emp.userId.role})
                        </span>
                      ) : (
                        <span className="badge text-bg-secondary d-inline-flex align-items-center gap-1">
                          <Shield size={12} /> No Login
                        </span>
                      )}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => dispatch(deleteEmployeeRecord(emp._id))}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
