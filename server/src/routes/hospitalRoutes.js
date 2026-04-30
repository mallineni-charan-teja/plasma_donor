import express from "express";
import { createHospitalProfile, getMyHospitalProfile } from "../controllers/hospitalController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const hospitalRouter = express.Router();

hospitalRouter.use(requireAuth, requireRole("hospital"));
hospitalRouter.post("/create", createHospitalProfile);
hospitalRouter.get("/", getMyHospitalProfile);

