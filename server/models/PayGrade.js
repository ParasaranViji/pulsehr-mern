import mongoose from "mongoose";

const payGradeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Pay grade name is required"],
      trim: true,
      maxlength: [80, "Pay grade name cannot exceed 80 characters"],
    },
    currency: {
      type: String,
      default: "INR",
      enum: ["INR"],
    },
    minSalary: {
      type: Number,
      required: [true, "Minimum salary is required"],
      min: [0, "Minimum salary cannot be negative"],
    },
    maxSalary: {
      type: Number,
      required: [true, "Maximum salary is required"],
      min: [0, "Maximum salary cannot be negative"],
      validate: {
        validator: function (value) {
          return value >= this.minSalary;
        },
        message:
          "Maximum salary must be greater than or equal to minimum salary",
      },
    },
  },
  { timestamps: true },
);

payGradeSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

const PayGrade = mongoose.model("PayGrade", payGradeSchema);
export default PayGrade;
