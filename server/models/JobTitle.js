import mongoose from "mongoose";

const jobTitleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: [80, "Job title cannot exceed 80 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [400, "Description cannot exceed 400 characters"],
      default: "",
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, "Note cannot exceed 300 characters"],
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

jobTitleSchema.index(
  { title: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

const JobTitle = mongoose.model("JobTitle", jobTitleSchema);
export default JobTitle;
