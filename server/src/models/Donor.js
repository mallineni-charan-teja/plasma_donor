import mongoose from "mongoose";

const donorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
    },
    location: { type: String, required: true, trim: true },
    availabilityStatus: { type: String, enum: ["available", "unavailable"], default: "available" },
    contactNumber: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

donorSchema.index({ bloodGroup: 1, location: 1, availabilityStatus: 1 });

export const Donor = mongoose.model("Donor", donorSchema);

