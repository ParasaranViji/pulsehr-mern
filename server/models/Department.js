import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Department code is required"],
      trim: true,
      uppercase: true,
      maxlength: [15, "Department code cannot exceed 15 characters"],
    },
    name: {
      type: String,
      required: [true, "Department name is required"],
      trim: true,
      maxlength: [80, "Department name cannot exceed 80 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"],
      default: "",
    },
    parentDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },
  },
  { timestamps: true },
);

departmentSchema.index({ code: 1 }, { unique: true });

const Department = mongoose.model("Department", departmentSchema);
export default Department;
