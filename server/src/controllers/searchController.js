import asyncHandler from "express-async-handler";
import { z } from "zod";
import { Donor } from "../models/Donor.js";
import { User } from "../models/User.js";

const querySchema = z.object({
  bloodGroup: z.string().optional(),
  location: z.string().optional(),
  availability: z.enum(["available", "unavailable"]).optional()
});

export const searchDonors = asyncHandler(async (req, res) => {
  const q = querySchema.parse(req.query);

  const filter = {};
  if (q.bloodGroup) filter.bloodGroup = q.bloodGroup;
  if (q.availability) filter.availabilityStatus = q.availability;
  if (q.location) filter.location = { $regex: q.location, $options: "i" };

  const donors = await Donor.find(filter).sort({ availabilityStatus: 1, updatedAt: -1 }).lean();

  const userIds = donors.map((d) => d.userId);
  const users = await User.find({ _id: { $in: userIds } }).select("name email").lean();
  const userMap = new Map(users.map((u) => [String(u._id), u]));

  res.json(
    donors.map((d) => ({
      ...d,
      user: userMap.get(String(d.userId)) || null
    }))
  );
});

