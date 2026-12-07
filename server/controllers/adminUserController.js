import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import auditEmitter, { AUDIT_EVENTS } from "../utils/auditEmitter.js";

// GET /api/admin/users?search=&role=&status=
export const getUsers = async (req, res, next) => {
  try {
    const { search = "", role = "", status = "" } = req.query;
    const filter = {};

    if (role && ["Admin", "Supervisor", "ESS"].includes(role)) {
      filter.role = role;
    }

    if (status && ["Enabled", "Disabled"].includes(status)) {
      filter.status = status;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ username: regex }, { email: regex }];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/users
export const createUser = async (req, res, next) => {
  try {
    const {
      username,
      email,
      password,
      role = "ESS",
      status = "Enabled",
    } = req.body;

    const created = await User.create({
      username,
      email,
      password,
      role,
      status,
    });

    const safeUser = await User.findById(created._id).select("-password");

    auditEmitter.emit(AUDIT_EVENTS.USER_CREATED, {
      actor: req.user,
      targetType: "User",
      targetId: created._id,
      targetLabel: created.username,
      details: `Created ${created.role} account (${created.email}) with status ${created.status}`,
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: `User '${created.username}' created successfully`,
      data: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/users/:id
export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("+password");
    if (!user) {
      res.status(404);
      return next(new Error("User not found"));
    }

    const { username, email, password, role, status } = req.body;

    if (
      String(user._id) === String(req.user._id) &&
      status &&
      status !== "Enabled"
    ) {
      res.status(400);
      return next(
        new Error("You cannot disable your own active Admin account"),
      );
    }

    const changes = [];

    if (username !== undefined && username.trim() !== user.username) {
      changes.push(
        `username: ${user.username} -> ${username.trim().toLowerCase()}`,
      );
      user.username = username.trim().toLowerCase();
    }

    if (email !== undefined && email.trim() !== user.email) {
      changes.push(`email: ${user.email} -> ${email.trim().toLowerCase()}`);
      user.email = email.trim().toLowerCase();
    }

    if (role !== undefined && role !== user.role) {
      changes.push(`role: ${user.role} -> ${role}`);
      user.role = role;
    }

    if (status !== undefined && status !== user.status) {
      changes.push(`status: ${user.status} -> ${status}`);
      user.status = status;
    }

    if (password && password.trim().length > 0) {
      user.password = password.trim();
      changes.push("password updated");
    }

    await user.save();
    const safeUser = await User.findById(user._id).select("-password");

    auditEmitter.emit(AUDIT_EVENTS.USER_UPDATED, {
      actor: req.user,
      targetType: "User",
      targetId: user._id,
      targetLabel: user.username,
      details: changes.length ? changes.join("; ") : "Profile details saved",
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: `User '${user.username}' updated successfully`,
      data: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/status
export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      res.status(404);
      return next(new Error("User not found"));
    }

    const nextStatus =
      req.body?.status && ["Enabled", "Disabled"].includes(req.body.status)
        ? req.body.status
        : user.status === "Enabled"
          ? "Disabled"
          : "Enabled";

    if (
      String(user._id) === String(req.user._id) &&
      nextStatus === "Disabled"
    ) {
      res.status(400);
      return next(
        new Error("You cannot disable your own active Admin account"),
      );
    }

    user.status = nextStatus;
    await user.save();

    auditEmitter.emit(AUDIT_EVENTS.USER_STATUS_TOGGLED, {
      actor: req.user,
      targetType: "User",
      targetId: user._id,
      targetLabel: user.username,
      details: `Account status set to ${nextStatus}`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: `User '${user.username}' is now ${nextStatus}`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      res.status(404);
      return next(new Error("User not found"));
    }

    if (String(user._id) === String(req.user._id)) {
      res.status(400);
      return next(
        new Error("You cannot delete your own logged-in Admin account"),
      );
    }

    const deletedInfo = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    await user.deleteOne();

    auditEmitter.emit(AUDIT_EVENTS.USER_DELETED, {
      actor: req.user,
      targetType: "User",
      targetId: deletedInfo.id,
      targetLabel: deletedInfo.username,
      details: `Deleted ${deletedInfo.role} account (${deletedInfo.email})`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: `User '${deletedInfo.username}' deleted`,
      data: { _id: deletedInfo.id },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/audit-logs?limit=50
export const getAuditLogs = async (req, res, next) => {
  try {
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit =
      Number.isFinite(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, 200)
        : 50;

    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit);

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};
