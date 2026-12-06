import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Location name is required"],
      trim: true,
      maxlength: [80, "Location name cannot exceed 80 characters"],
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      maxlength: [60, "City cannot exceed 60 characters"],
    },
    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
      maxlength: [60, "State cannot exceed 60 characters"],
    },
    country: {
      type: String,
      trim: true,
      default: "India",
    },
    pinCode: {
      type: String,
      trim: true,
      match: [
        /^[1-9][0-9]{5}$/,
        "Please enter a valid 6-digit Indian PIN code",
      ],
      default: "",
    },
    address: {
      type: String,
      trim: true,
      maxlength: [250, "Address cannot exceed 250 characters"],
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [25, "Phone cannot exceed 25 characters"],
      default: "",
    },
  },
  { timestamps: true },
);

locationSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

const Location = mongoose.model("Location", locationSchema);
export default Location;
