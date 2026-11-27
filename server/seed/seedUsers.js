import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const seedUsers = async () => {
  try {
    await connectDB();

    const defaultUsers = [
      {
        username: "admin",
        email: "admin@pulsehr.in",
        password: "Password@123",
        role: "Admin",
        status: "Enabled",
      },
      {
        username: "arjun",
        email: "arjun@pulsehr.in",
        password: "Password@123",
        role: "ESS",
        status: "Enabled",
      },
    ];

    for (const account of defaultUsers) {
      const exists = await User.findOne({ username: account.username });
      if (exists) {
        console.log(`Skipped (already exists): ${account.username}`);
      } else {
        await User.create(account);
        console.log(`Created ${account.role} account: ${account.username}`);
      }
    }

    await mongoose.connection.close();
    console.log("Seed complete.");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seedUsers();
