import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getAllResourceItems,
  createResourceItem,
  updateResourceItem,
  deleteResourceItem,
  bulkDeleteResourceItems,
} from "../controllers/adminOrgController.js";

const router = express.Router();

// Every route in this router requires a valid JWT and Admin role
router.use(protect, authorize("Admin"));

router.post("/:resource/bulk-delete", bulkDeleteResourceItems);
router.get("/:resource", getAllResourceItems);
router.post("/:resource", createResourceItem);
router.put("/:resource/:id", updateResourceItem);
router.delete("/:resource/:id", deleteResourceItem);

export default router;
