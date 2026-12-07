import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  deleteUser,
  getAuditLogs,
} from "../controllers/adminUserController.js";

const router = express.Router();

router.use(protect, authorize("Admin"));

router.get("/users", getUsers);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.patch("/users/:id/status", toggleUserStatus);
router.delete("/users/:id", deleteUser);
router.get("/audit-logs", getAuditLogs);

export default router;
