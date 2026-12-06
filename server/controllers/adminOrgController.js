import JobTitle from "../models/JobTitle.js";
import PayGrade from "../models/PayGrade.js";
import EmploymentStatus from "../models/EmploymentStatus.js";
import Department from "../models/Department.js";
import Location from "../models/Location.js";

const RESOURCE_CONFIG = {
  "job-titles": {
    Model: JobTitle,
    label: "Job Title",
    sort: { title: 1 },
    populate: null,
  },
  "pay-grades": {
    Model: PayGrade,
    label: "Pay Grade",
    sort: { name: 1 },
    populate: null,
  },
  "employment-statuses": {
    Model: EmploymentStatus,
    label: "Employment Status",
    sort: { name: 1 },
    populate: null,
  },
  departments: {
    Model: Department,
    label: "Department",
    sort: { name: 1 },
    populate: { path: "parentDepartment", select: "name code" },
  },
  locations: {
    Model: Location,
    label: "Location",
    sort: { name: 1 },
    populate: null,
  },
};

const getConfig = (resource, res) => {
  const config = RESOURCE_CONFIG[resource];
  if (!config) {
    res.status(404);
    throw new Error(`Unknown admin resource: ${resource}`);
  }
  return config;
};

// @desc   Get all items for an organization/job resource
// @route  GET /api/admin/:resource
// @access Private / Admin
export const getAllResourceItems = async (req, res, next) => {
  try {
    const { Model, sort, populate } = getConfig(req.params.resource, res);
    let query = Model.find().sort(sort);
    if (populate) {
      query = query.populate(populate);
    }
    const items = await query;

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Create a new item for an organization/job resource
// @route  POST /api/admin/:resource
// @access Private / Admin
export const createResourceItem = async (req, res, next) => {
  try {
    const { Model, label, populate } = getConfig(req.params.resource, res);
    const payload = { ...req.body };

    // Normalize empty parentDepartment string to null for ObjectId field
    if (req.params.resource === "departments" && !payload.parentDepartment) {
      payload.parentDepartment = null;
    }

    const created = await Model.create(payload);
    const item = populate ? await created.populate(populate) : created;

    res.status(201).json({
      success: true,
      message: `${label} created successfully`,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Update an existing item by ID
// @route  PUT /api/admin/:resource/:id
// @access Private / Admin
export const updateResourceItem = async (req, res, next) => {
  try {
    const { Model, label, populate } = getConfig(req.params.resource, res);
    const payload = { ...req.body };

    if (req.params.resource === "departments" && !payload.parentDepartment) {
      payload.parentDepartment = null;
    }

    // Prevent a department from setting itself as its own parent
    if (
      req.params.resource === "departments" &&
      payload.parentDepartment &&
      String(payload.parentDepartment) === String(req.params.id)
    ) {
      res.status(400);
      return next(
        new Error("A department cannot be its own parent department"),
      );
    }

    let query = Model.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
      context: "query",
    });
    if (populate) {
      query = query.populate(populate);
    }

    const updated = await query;
    if (!updated) {
      res.status(404);
      return next(new Error(`${label} not found`));
    }

    res.status(200).json({
      success: true,
      message: `${label} updated successfully`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Delete a single item by ID
// @route  DELETE /api/admin/:resource/:id
// @access Private / Admin
export const deleteResourceItem = async (req, res, next) => {
  try {
    const { Model, label } = getConfig(req.params.resource, res);
    const deleted = await Model.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      return next(new Error(`${label} not found`));
    }
    res.status(200).json({
      success: true,
      message: `${label} deleted successfully`,
      deletedId: deleted._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Bulk-delete selected items by array of IDs
// @route  POST /api/admin/:resource/bulk-delete
// @access Private / Admin
export const bulkDeleteResourceItems = async (req, res, next) => {
  try {
    const { Model, label } = getConfig(req.params.resource, res);
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(
        new Error("Please provide a non-empty array of IDs to delete"),
      );
    }

    const result = await Model.deleteMany({ _id: { $in: ids } });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} ${label}(s) deleted`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
};
