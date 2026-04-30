import asyncHandler from "express-async-handler";
import { z } from "zod";
import { Donor } from "../models/Donor.js";

const createSchema = z.object({
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  location: z.string().min(1),
  contactNumber: z.string().min(5),
  availabilityStatus: z.enum(["available", "unavailable"]).optional()
});

export const createDonorProfile = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const existing = await Donor.findOne({ userId: req.user._id }).lean();
  if (existing) {
    res.status(409);
    throw new Error("Donor profile already exists");
  }

  const donor = await Donor.create({ userId: req.user._id, ...input });
  res.status(201).json(donor);
});

const updateSchema = createSchema.partial();

export const updateDonorProfile = asyncHandler(async (req, res) => {
  const input = updateSchema.parse(req.body);
  const donor = await Donor.findOneAndUpdate(
    { userId: req.user._id },
    { $set: input },
    { new: true }
  );
  if (!donor) {
    res.status(404);
    throw new Error("Donor profile not found");
  }
  res.json(donor);
});

export const getMyDonorProfile = asyncHandler(async (req, res) => {
  const donor = await Donor.findOne({ userId: req.user._id });
  if (!donor) {
    res.status(404);
    throw new Error("Donor profile not found");
  }
  res.json(donor);
});

