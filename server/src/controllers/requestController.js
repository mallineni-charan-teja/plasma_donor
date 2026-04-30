import asyncHandler from "express-async-handler";
import { z } from "zod";
import { Hospital } from "../models/Hospital.js";
import { Donor } from "../models/Donor.js";
import { Request } from "../models/Request.js";
import { Notification } from "../models/Notification.js";
import { emitToUser } from "../socket.js";

const createSchema = z.object({
  bloodGroupRequired: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  location: z.string().min(1),
  urgent: z.boolean().optional()
});

export const createRequest = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const hospital = await Hospital.findOne({ userId: req.user._id });
  if (!hospital) {
    res.status(400);
    throw new Error("Create hospital profile first");
  }

  const matchingDonors = await Donor.find({
    bloodGroup: input.bloodGroupRequired,
    availabilityStatus: "available",
    location: { $regex: input.location, $options: "i" }
  }).lean();

  const request = await Request.create({
    hospitalId: hospital._id,
    bloodGroupRequired: input.bloodGroupRequired,
    location: input.location,
    urgent: input.urgent ?? false,
    matchedDonors: matchingDonors.map((d) => d._id),
    donorResponses: matchingDonors.map((d) => ({ donorId: d._id, status: "pending" }))
  });

  const io = req.app.get("io");
  const notifications = matchingDonors.map((d) => ({
    userId: d.userId,
    requestId: request._id,
    type: "request",
    title: input.urgent ? "Urgent plasma request" : "New plasma request",
    message: `Blood group needed: ${input.bloodGroupRequired}. Location: ${input.location}.`
  }));

  if (notifications.length) {
    await Notification.insertMany(notifications);
    if (io) {
      for (const n of notifications) emitToUser(io, String(n.userId), "notification:new", n);
    }
  }

  res.status(201).json({ request, matchedCount: matchingDonors.length });
});

export const listRequests = asyncHandler(async (req, res) => {
  if (req.user.role === "admin") {
    const all = await Request.find().sort({ createdAt: -1 }).populate("hospitalId");
    return res.json(all);
  }

  if (req.user.role === "hospital") {
    const hospital = await Hospital.findOne({ userId: req.user._id });
    if (!hospital) return res.json([]);
    const mine = await Request.find({ hospitalId: hospital._id }).sort({ createdAt: -1 });
    return res.json(mine);
  }

  // donor
  const donor = await Donor.findOne({ userId: req.user._id });
  if (!donor) return res.json([]);
  const matched = await Request.find({ "donorResponses.donorId": donor._id }).sort({ createdAt: -1 });
  return res.json(matched);
});

export const getRequestById = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id).populate("hospitalId matchedDonors");
  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }
  res.json(request);
});

const respondSchema = z.object({
  status: z.enum(["accepted", "rejected"])
});

export const respondToRequest = asyncHandler(async (req, res) => {
  const input = respondSchema.parse(req.body);
  const donor = await Donor.findOne({ userId: req.user._id });
  if (!donor) {
    res.status(400);
    throw new Error("Create donor profile first");
  }

  const request = await Request.findById(req.params.id);
  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }

  const idx = request.donorResponses.findIndex((r) => String(r.donorId) === String(donor._id));
  if (idx === -1) {
    res.status(403);
    throw new Error("You are not a matched donor for this request");
  }

  request.donorResponses[idx].status = input.status;
  request.donorResponses[idx].respondedAt = new Date();

  if (input.status === "accepted") {
    request.requestStatus = "fulfilled";
  }

  await request.save();

  res.json(request);
});

