import jwt from "jsonwebtoken";
import User from "../models/User.js";

// 1. Verifies JWT token and attaches logged-in user to req.user
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401);
      return next(new Error("Not authorized - no token provided"));
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401);
      return next(new Error("Not authorized - user account no longer exists"));
    }

    if (user.status !== "Enabled") {
      res.status(403);
      return next(new Error("Account is disabled. Contact HR Admin."));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    next(error);
  }
};

// 2. Role-Based Access Control (RBAC) gate
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(
          `Access denied: role '${req.user?.role || "Unknown"}' is not allowed here`,
        ),
      );
    }
    next();
  };
};
