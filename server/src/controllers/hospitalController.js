import asyncHandler from "express-async-handler";
import { z } from "zod";
import { Hospital } from "../models/Hospital.js";

const createSchema = z.object({
  hospitalName: z.string().min(1),
  location: z.string().min(1),
  contactDetails: z.string().min(3)
});

export const createHospitalProfile = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const existing = await Hospital.findOne({ userId: req.user._id }).lean();
  if (existing) {
    res.status(409);
    throw new Error("Hospital profile already exists");
  }
  const hospital = await Hospital.create({ userId: req.user._id, ...input });
  res.status(201).json(hospital);
});

export const getMyHospitalProfile = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findOne({ userId: req.user._id });
  if (!hospital) {
    res.status(404);
    throw new Error("Hospital profile not found");
  }
  res.json(hospital);
});

