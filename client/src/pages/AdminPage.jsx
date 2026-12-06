import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Briefcase,
  IndianRupee,
  BadgeCheck,
  Network,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";
import {
  fetchAdminResource,
  createAdminItem,
  updateAdminItem,
  deleteAdminItem,
  bulkDeleteAdminItems,
  clearAdminFeedback,
  selectAdminState,
  selectResourceItems,
} from "../features/admin/adminSlice";

const TABS = [
  { key: "job-titles", label: "Job Titles", icon: Briefcase },
  { key: "pay-grades", label: "Pay Grades (INR)", icon: IndianRupee },
  {
    key: "employment-statuses",
    label: "Employment Statuses",
    icon: BadgeCheck,
  },
  { key: "departments", label: "Departments", icon: Network },
  { key: "locations", label: "Locations", icon: MapPin },
];

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const defaultFormForTab = (tab) => {
  switch (tab) {
    case "job-titles":
      return { title: "", description: "", note: "", isActive: true };
    case "pay-grades":
      return { name: "", minSalary: "", maxSalary: "" };
    case "employment-statuses":
      return { name: "", description: "" };
    case "departments":
      return { code: "", name: "", description: "", parentDepartment: "" };
    case "locations":
      return {
        name: "",
        city: "",
        state: "",
        country: "India",
        pinCode: "",
        address: "",
        phone: "",
      };
    default:
      return {};
  }
};

export default function AdminPage() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("job-titles");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(() =>
    defaultFormForTab("job-titles"),
  );
  const [selectedIds, setSelectedIds] = useState([]);

  const { loading, submitting, error, notice } = useSelector(selectAdminState);
  const items = useSelector(selectResourceItems(activeTab));
  const departmentOptions = useSelector(selectResourceItems("departments"));

  useEffect(() => {
    dispatch(clearAdminFeedback());
    setEditingId(null);
    setSelectedIds([]);
    setSearchTerm("");
    setFormData(defaultFormForTab(activeTab));
    dispatch(fetchAdminResource(activeTab));

    if (activeTab === "departments") {
      dispatch(fetchAdminResource("departments"));
    }
  }, [dispatch, activeTab]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(q),
    );
  }, [items, searchTerm]);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEditClick = (item) => {
    setEditingId(item._id);
    if (activeTab === "departments") {
      setFormData({
        code: item.code || "",
        name: item.name || "",
        description: item.description || "",
        parentDepartment:
          item.parentDepartment?._id || item.parentDepartment || "",
      });
    } else {
      setFormData({ ...defaultFormForTab(activeTab), ...item });
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(defaultFormForTab(activeTab));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let payload = { ...formData };

    if (activeTab === "pay-grades") {
      payload = {
        ...payload,
        minSalary: Number(payload.minSalary),
        maxSalary: Number(payload.maxSalary),
      };
    }

    const action = editingId
      ? updateAdminItem({ resource: activeTab, id: editingId, payload })
      : createAdminItem({ resource: activeTab, payload });

    const result = await dispatch(action);
    if (!result.error) {
      setEditingId(null);
      setFormData(defaultFormForTab(activeTab));
      if (activeTab === "departments") {
        dispatch(fetchAdminResource("departments"));
      }
    }
  };

  const handleSingleDelete = async (id) => {
    const result = await dispatch(deleteAdminItem({ resource: activeTab, id }));
    if (!result.error) {
      setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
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
    if (
      selectedIds.length === filteredItems.length &&
      filteredItems.length > 0
    ) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map((row) => row._id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const result = await dispatch(
      bulkDeleteAdminItems({ resource: activeTab, ids: selectedIds }),
    );
    if (!result.error) {
      setSelectedIds([]);
    }
  };

  const renderFormFields = () => {
    switch (activeTab) {
      case "job-titles":
        return (
          <>
            <div className="col-md-5">
              <label className="form-label small fw-medium">Job Title *</label>
              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="e.g., Senior React Developer"
                value={formData.title}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium">Description</label>
              <input
                type="text"
                name="description"
                className="form-control"
                placeholder="Key responsibilities"
                value={formData.description}
                onChange={handleFieldChange}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-medium">Note</label>
              <input
                type="text"
                name="note"
                className="form-control"
                placeholder="Internal note"
                value={formData.note}
                onChange={handleFieldChange}
              />
            </div>
          </>
        );

      case "pay-grades":
        return (
          <>
            <div className="col-md-4">
              <label className="form-label small fw-medium">
                Pay Grade Name *
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g., Grade L2 - Mid Level (INR)"
                value={formData.name}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium">
                Min Annual CTC (₹) *
              </label>
              <input
                type="number"
                name="minSalary"
                min="0"
                className="form-control"
                placeholder="e.g., 600000"
                value={formData.minSalary}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium">
                Max Annual CTC (₹) *
              </label>
              <input
                type="number"
                name="maxSalary"
                min="0"
                className="form-control"
                placeholder="e.g., 1200000"
                value={formData.maxSalary}
                onChange={handleFieldChange}
                required
              />
            </div>
          </>
        );

      case "employment-statuses":
        return (
          <>
            <div className="col-md-5">
              <label className="form-label small fw-medium">
                Status Name *
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g., Fixed-Term Employee (FTE)"
                value={formData.name}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-7">
              <label className="form-label small fw-medium">Description</label>
              <input
                type="text"
                name="description"
                className="form-control"
                placeholder="e.g., Direct fixed-term contract under Indian Labour Codes"
                value={formData.description}
                onChange={handleFieldChange}
              />
            </div>
          </>
        );

      case "departments":
        return (
          <>
            <div className="col-md-2">
              <label className="form-label small fw-medium">Code *</label>
              <input
                type="text"
                name="code"
                className="form-control text-uppercase"
                placeholder="ENG"
                value={formData.code}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium">
                Department Name *
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g., Core Engineering"
                value={formData.name}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-medium">Parent Unit</label>
              <select
                name="parentDepartment"
                className="form-select"
                value={formData.parentDepartment}
                onChange={handleFieldChange}
              >
                <option value="">Top-Level Unit (None)</option>
                {departmentOptions
                  .filter((d) => d._id !== editingId)
                  .map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-medium">Description</label>
              <input
                type="text"
                name="description"
                className="form-control"
                placeholder="Optional summary"
                value={formData.description}
                onChange={handleFieldChange}
              />
            </div>
          </>
        );

      case "locations":
        return (
          <>
            <div className="col-md-3">
              <label className="form-label small fw-medium">
                Branch Name *
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g., Chennai OMR Hub"
                value={formData.name}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-medium">City *</label>
              <input
                type="text"
                name="city"
                className="form-control"
                placeholder="Chennai"
                value={formData.city}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-medium">State *</label>
              <input
                type="text"
                name="state"
                className="form-control"
                placeholder="Tamil Nadu"
                value={formData.state}
                onChange={handleFieldChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-medium">PIN Code</label>
              <input
                type="text"
                name="pinCode"
                maxLength="6"
                className="form-control"
                placeholder="600097"
                value={formData.pinCode}
                onChange={handleFieldChange}
              />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  const renderTableRows = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="6" className="text-center py-4 text-secondary small">
            Loading records...
          </td>
        </tr>
      );
    }

    if (filteredItems.length === 0) {
      return (
        <tr>
          <td colSpan="6" className="text-center py-4 text-secondary small">
            No records found. Use the form above to add one.
          </td>
        </tr>
      );
    }

    return filteredItems.map((row) => {
      const checked = selectedIds.includes(row._id);

      return (
        <tr key={row._id}>
          <td style={{ width: "42px" }}>
            <input
              type="checkbox"
              className="form-check-input"
              checked={checked}
              onChange={() => toggleSelectRow(row._id)}
            />
          </td>

          {activeTab === "job-titles" && (
            <>
              <td className="fw-semibold">{row.title}</td>
              <td className="text-secondary small">{row.description || "—"}</td>
              <td className="text-secondary small">{row.note || "—"}</td>
            </>
          )}

          {activeTab === "pay-grades" && (
            <>
              <td className="fw-semibold">{row.name}</td>
              <td>{formatINR(row.minSalary)}</td>
              <td>{formatINR(row.maxSalary)}</td>
            </>
          )}

          {activeTab === "employment-statuses" && (
            <>
              <td className="fw-semibold">{row.name}</td>
              <td colSpan="2" className="text-secondary small">
                {row.description || "—"}
              </td>
            </>
          )}

          {activeTab === "departments" && (
            <>
              <td>
                <span className="badge text-bg-primary bg-opacity-25 text-primary">
                  {row.code}
                </span>
              </td>
              <td className="fw-semibold">{row.name}</td>
              <td className="text-secondary small">
                {row.parentDepartment?.name
                  ? `${row.parentDepartment.name} (${row.parentDepartment.code})`
                  : "Root Unit"}
              </td>
            </>
          )}

          {activeTab === "locations" && (
            <>
              <td className="fw-semibold">{row.name}</td>
              <td>
                {row.city}, {row.state}
              </td>
              <td className="text-secondary small">
                {row.pinCode ? `PIN ${row.pinCode}` : row.country}
              </td>
            </>
          )}

          <td className="text-end" style={{ width: "110px" }}>
            <div className="d-inline-flex gap-1">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => handleEditClick(row)}
                title="Edit"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => handleSingleDelete(row._id)}
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="container-fluid px-0">
      <div className="pulse-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-3">
          <div>
            <span className="badge rounded-pill text-bg-primary bg-opacity-25 text-primary mb-2">
              Day 4 — Admin Master Setup
            </span>
            <h2 className="h4 fw-bold mb-1">Organization & Jobs</h2>
            <p className="small text-secondary mb-0">
              Configure Job Titles, INR Pay Grades, Employment Statuses,
              Departments, and Locations.
            </p>
          </div>
        </div>

        {/* Sub-Module Navigation Tabs */}
        <div className="d-flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`btn btn-sm px-3 py-2 d-inline-flex align-items-center gap-2 ${
                  active ? "btn-indigo fw-semibold" : "btn-outline-secondary"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="alert alert-success py-2 small" role="alert">
          {notice}
        </div>
      )}

      {/* Create / Edit Form Card */}
      <div className="pulse-card p-4 mb-4">
        <h3 className="h6 fw-bold mb-3">
          {editingId ? "Edit Record" : "Add New Record"}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="row g-3 align-items-end">
            {renderFormFields()}
            <div className="col-12 d-flex gap-2">
              <button
                type="submit"
                className="btn btn-indigo btn-sm px-3 py-2 d-inline-flex align-items-center gap-1"
                disabled={submitting}
              >
                <Plus size={15} />
                <span>
                  {submitting
                    ? "Saving..."
                    : editingId
                      ? "Update Record"
                      : "Save Record"}
                </span>
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm px-3 py-2"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Records Table Card */}
      <div className="pulse-card p-4">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
          <div
            className="position-relative"
            style={{ maxWidth: "280px", width: "100%" }}
          >
            <Search
              size={15}
              className="text-secondary position-absolute top-50 translate-middle-y ms-3"
            />
            <input
              type="text"
              className="form-control form-control-sm ps-5"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              className="btn btn-danger btn-sm d-inline-flex align-items-center gap-1"
              onClick={handleBulkDelete}
              disabled={submitting}
            >
              <Trash2 size={14} />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th style={{ width: "42px" }}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={
                      filteredItems.length > 0 &&
                      selectedIds.length === filteredItems.length
                    }
                    onChange={toggleSelectAll}
                  />
                </th>
                {activeTab === "job-titles" && (
                  <>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Note</th>
                  </>
                )}
                {activeTab === "pay-grades" && (
                  <>
                    <th>Grade Name</th>
                    <th>Min (INR)</th>
                    <th>Max (INR)</th>
                  </>
                )}
                {activeTab === "employment-statuses" && (
                  <>
                    <th>Status Name</th>
                    <th colSpan="2">Description</th>
                  </>
                )}
                {activeTab === "departments" && (
                  <>
                    <th>Code</th>
                    <th>Department</th>
                    <th>Parent Unit</th>
                  </>
                )}
                {activeTab === "locations" && (
                  <>
                    <th>Branch</th>
                    <th>City & State</th>
                    <th>PIN / Country</th>
                  </>
                )}
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>{renderTableRows()}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
