import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connection" : "disconnected";
  res.status(200).json({
    success: true,
    message: "PulseHR API is Online",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server Running on http://localhost:${PORT}`);
  });
});
