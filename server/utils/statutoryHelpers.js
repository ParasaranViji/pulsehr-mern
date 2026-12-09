export const STATUTORY_PATTERNS = {
  pan: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
  maskedAadhaar: /^(X{4}-X{4}-|\*{4}-\*{4}-)[0-9]{4}$/,
  uan: /^[1-9][0-9]{11}$/,
  esic: /^[0-9]{10}$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
};

export const normalizeUpper = (val = "") => String(val).trim().toUpperCase();
export const normalizeDigits = (val = "") => String(val).replace(/\D/g, "");

export const formatMaskedAadhaar = (val = "") => {
  const cleaned = String(val).trim().toUpperCase();
  if (!cleaned) return "";
  const last4 = cleaned.slice(-4);
  return /^[0-9]{4}$/.test(last4) ? `XXXX-XXXX-${last4}` : cleaned;
};

export const buildEmployeeFilter = ({
  search = "",
  department = "",
  status = "",
  role = "",
}) => {
  const filter = {};
  if (department) filter.departmentId = department;
  if (status) filter.employmentStatus = status;
  if (role) filter.systemRole = role;

  if (search.trim()) {
    const rx = new RegExp(search.trim(), "i");
    filter.$or = [
      { empCode: rx },
      { firstName: rx },
      { lastName: rx },
      { workEmail: rx },
      { "statutory.pan": rx },
      { "statutory.uan": rx },
      { "statutory.esic": rx },
    ];
  }
  return filter;
};
