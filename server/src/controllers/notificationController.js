import asyncHandler from "express-async-handler";
import { z } from "zod";
import { Notification } from "../models/Notification.js";
import { emitToUser } from "../socket.js";

export const listMyNotifications = asyncHandler(async (req, res) => {
  const items = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(items);
});

const sendSchema = z.object({
  userIds: z.array(z.string().min(1)).min(1),
  title: z.string().min(1),
  message: z.string().min(1),
  requestId: z.string().optional(),
  type: z.string().optional()
});

export const sendNotification = asyncHandler(async (req, res) => {
  const input = sendSchema.parse(req.body);
  const docs = input.userIds.map((userId) => ({
    userId,
    requestId: input.requestId,
    type: input.type || "manual",
    title: input.title,
    message: input.message
  }));

  const created = await Notification.insertMany(docs);
  const io = req.app.get("io");
  if (io) {
    for (const n of created) emitToUser(io, String(n.userId), "notification:new", n);
  }

  res.status(201).json({ sent: created.length });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const updated = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { read: true } },
    { new: true }
  );
  if (!updated) {
    res.status(404);
    throw new Error("Notification not found");
  }
  res.json(updated);
});

