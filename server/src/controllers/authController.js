import asyncHandler from "express-async-handler";
import { z } from "zod";
import { User } from "../models/User.js";
import { signToken } from "../utils/jwt.js";

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["donor", "hospital", "admin"])
});

export const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const exists = await User.findOne({ email: input.email }).lean();
  if (exists) {
    res.status(409);
    throw new Error("Email already registered");
  }

  const user = await User.create(input);
  const token = signToken(user);

  res.status(201).json({
    token,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role }
  });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email }).select("+password");
  if (!user) {
    res.status(401);
    throw new Error("Invalid credentials");
  }

  const ok = await user.comparePassword(input.password);
  if (!ok) {
    res.status(401);
    throw new Error("Invalid credentials");
  }

  const token = signToken(user);
  res.json({
    token,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role }
  });
});

