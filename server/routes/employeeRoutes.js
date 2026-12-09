import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  deleteEmployee,
} from "../controllers/employeeController.js";

const router = express.Router();

router.use(protect);
router.get("/", authorize("Admin", "Supervisor"), getEmployees);
router.get("/:id", authorize("Admin", "Supervisor"), getEmployeeById);
router.post("/", authorize("Admin"), createEmployee);
router.delete("/:id", authorize("Admin"), deleteEmployee);

export default router;
