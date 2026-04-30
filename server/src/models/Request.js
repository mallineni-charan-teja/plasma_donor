import mongoose from "mongoose";

const donorResponseSchema = new mongoose.Schema(
  {
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: "Donor", required: true },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
    respondedAt: { type: Date }
  },
  { _id: false }
);

const requestSchema = new mongoose.Schema(
  {
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", required: true, index: true },
    bloodGroupRequired: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      index: true
    },
    location: { type: String, required: true, trim: true, index: true },
    requestStatus: { type: String, enum: ["pending", "fulfilled"], default: "pending", index: true },
    urgent: { type: Boolean, default: false },
    matchedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: "Donor" }],
    donorResponses: [donorResponseSchema]
  },
  { timestamps: true }
);

requestSchema.index({ bloodGroupRequired: 1, location: 1, requestStatus: 1 });

export const Request = mongoose.model("Request", requestSchema);

