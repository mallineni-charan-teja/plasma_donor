import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    hospitalName: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true, index: true },
    contactDetails: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

export const Hospital = mongoose.model("Hospital", hospitalSchema);

