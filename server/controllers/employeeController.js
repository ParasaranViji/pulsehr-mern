import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import auditEmitter, { AUDIT_EVENTS } from "../utils/auditEmitter.js";
import { buildEmployeeFilter } from "../utils/statutoryHelpers.js";

const POPULATE_FIELDS = [
  { path: "departmentId", select: "name code" },
  { path: "jobTitleId", select: "title" },
  { path: "locationId", select: "name city state" },
  { path: "userId", select: "username email role status" },
];

const applyPopulate = (query) =>
  POPULATE_FIELDS.reduce((q, p) => q.populate(p), query);

// POST /api/employees — Atomic Employee + optional User Login transaction
export const createEmployee = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const {
      createLogin = false,
      username,
      password,
      systemRole = "ESS",
      departmentId,
      jobTitleId,
      locationId,
      ...employeeInput
    } = req.body;

    let createdEmployeeId;

    await session.withTransaction(async () => {
      const [employee] = await Employee.create(
        [
          {
            ...employeeInput,
            systemRole,
            departmentId: departmentId || null,
            jobTitleId: jobTitleId || null,
            locationId: locationId || null,
          },
        ],
        { session },
      );

      if (createLogin) {
        if (!username || !password) {
          const err = new Error(
            "Username and password are required when creating a login",
          );
          err.statusCode = 400;
          throw err;
        }

        const [user] = await User.create(
          [
            {
              username: username.trim().toLowerCase(),
              email: employee.workEmail,
              password,
              role: systemRole,
              status: "Enabled",
              employeeId: employee._id,
            },
          ],
          { session },
        );

        employee.userId = user._id;
        await employee.save({ session });
      }

      createdEmployeeId = employee._id;
    });

    const populated = await applyPopulate(Employee.findById(createdEmployeeId));

    auditEmitter.emit(AUDIT_EVENTS.USER_CREATED, {
      actor: req.user,
      targetType: "Employee",
      targetId: populated._id,
      targetLabel: `${populated.empCode} (${populated.firstName} ${populated.lastName})`,
      details: createLogin
        ? `Created employee + linked ${systemRole} login '${username}'`
        : "Created employee record (no login)",
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: createLogin
        ? "Employee and user login created atomically"
        : "Employee created successfully",
      data: populated,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  } finally {
    await session.endSession();
  }
};

// GET /api/employees?search=&department=&status=&role=
export const getEmployees = async (req, res, next) => {
  try {
    const filter = buildEmployeeFilter(req.query);
    const employees = await applyPopulate(
      Employee.find(filter).sort({ createdAt: -1 }),
    );
    res
      .status(200)
      .json({ success: true, count: employees.length, data: employees });
  } catch (error) {
    next(error);
  }
};

// GET /api/employees/:id
export const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await applyPopulate(Employee.findById(req.params.id));
    if (!employee) {
      res.status(404);
      return next(new Error("Employee not found"));
    }
    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/employees/:id
export const deleteEmployee = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    let deletedEmp;
    await session.withTransaction(async () => {
      deletedEmp = await Employee.findByIdAndDelete(req.params.id, { session });
      if (!deletedEmp) {
        const err = new Error("Employee not found");
        err.statusCode = 404;
        throw err;
      }
      if (deletedEmp.userId) {
        await User.findByIdAndDelete(deletedEmp.userId, { session });
      }
    });

    res.status(200).json({
      success: true,
      message: `Employee ${deletedEmp.empCode} removed`,
      deletedId: deletedEmp._id,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  } finally {
    await session.endSession();
  }
};
