import mongoose from "mongoose";

const employmentStatusSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Employment status name is required"],
      trim: true,
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [250, "Description cannot exceed 250 character"],
      default: "",
    },
  },
  { timestamps: true },
);

employmentStatusSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

const EmploymentStatus = mongoose.model(
  "EmploymentStatus",
  employmentStatusSchema,
);
export default EmploymentStatus;
