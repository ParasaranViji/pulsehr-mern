import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import adminUserRoutes from "./routes/adminUserRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import registerAuditListeners from "./listeners/auditListener.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();
registerAuditListeners();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.status(200).json({
    success: true,
    message: "PulseHR India API is Online",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

// Module Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminUserRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/employees", employeeRoutes);

// Custom Error Middleware (must stay AFTER all routes)
app.use(notFound);
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server Running on http://localhost:${PORT}`);
  });
});
