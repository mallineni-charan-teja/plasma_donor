import asyncHandler from "express-async-handler";
import { User } from "../models/User.js";
import { Request } from "../models/Request.js";

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).select("name email role createdAt");
  res.json(users);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  await user.deleteOne();
  res.json({ ok: true });
});

export const listAllRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find().sort({ createdAt: -1 }).populate("hospitalId");
  res.json(requests);
});

