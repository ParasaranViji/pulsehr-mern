import express from "express";
import {
  loginUser,
  getMe,
  changePassword,
} from "../controllers/authController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.post("/login", loginUser);

// Protected routes (any logged-in role)
router.get("/me", protect, getMe);
router.put("/change-password", protect, changePassword);

// Admin-only RBAC verification route
router.get("/admin-check", protect, authorize("Admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome Admin (${req.user.username}) - RBAC gate passed!`,
  });
});

export default router;
