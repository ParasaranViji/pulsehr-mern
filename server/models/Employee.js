import mongoose from "mongoose";
import Counter from "./Counter.js";
import {
  STATUTORY_PATTERNS,
  formatMaskedAadhaar,
  normalizeUpper,
} from "../utils/statutoryHelpers.js";

const statutoryField = (pattern, message, transform = (v) => v) => ({
  type: String,
  trim: true,
  set: transform,
  default: "",
  validate: {
    validator: (v) => !v || pattern.test(v),
    message,
  },
});

const employeeSchema = new mongoose.Schema(
  {
    empCode: { type: String, unique: true, trim: true, index: true },
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      maxlength: 60,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      maxlength: 60,
    },
    workEmail: {
      type: String,
      required: [true, "Work email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid work email"],
    },
    phone: { type: String, trim: true, default: "" },
    dateOfJoining: { type: Date, default: Date.now },
    employmentStatus: {
      type: String,
      enum: ["Permanent", "Fixed-Term", "Contract", "Intern"],
      default: "Permanent",
    },
    systemRole: {
      type: String,
      enum: ["Admin", "Supervisor", "ESS"],
      default: "ESS",
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },
    jobTitleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobTitle",
      default: null,
    },
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    statutory: {
      pan: statutoryField(
        STATUTORY_PATTERNS.pan,
        "Invalid PAN format (e.g. ABCDE1234F)",
        normalizeUpper,
      ),
      maskedAadhaar: statutoryField(
        STATUTORY_PATTERNS.maskedAadhaar,
        "Masked Aadhaar must end with 4 digits (e.g. XXXX-XXXX-1234)",
        formatMaskedAadhaar,
      ),
      uan: statutoryField(
        STATUTORY_PATTERNS.uan,
        "UAN must be a 12-digit number",
      ),
      esic: statutoryField(
        STATUTORY_PATTERNS.esic,
        "ESIC must be a 10-digit number",
      ),
      bankIfsc: statutoryField(
        STATUTORY_PATTERNS.ifsc,
        "Invalid IFSC code",
        normalizeUpper,
      ),
      bankAccount: { type: String, trim: true, default: "" },
    },
  },
  { timestamps: true },
);

employeeSchema.pre("save", async function () {
  if (this.empCode) return;
  const seq = await Counter.nextSequence("employee_code", this.$session());
  this.empCode = `PHR-${String(seq).padStart(4, "0")}`;
});

const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;
