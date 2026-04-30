import express from "express";
import { createDonorProfile, getMyDonorProfile, updateDonorProfile } from "../controllers/donorController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const donorRouter = express.Router();

donorRouter.use(requireAuth, requireRole("donor"));
donorRouter.post("/create", createDonorProfile);
donorRouter.put("/update", updateDonorProfile);
donorRouter.get("/", getMyDonorProfile);

