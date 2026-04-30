import jwt from "jsonwebtoken";

export function signToken(user) {
  return jwt.sign(
    { role: user.role },
    process.env.JWT_SECRET,
    { subject: String(user._id), expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

