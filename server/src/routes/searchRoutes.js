import express from "express";
import { searchDonors } from "../controllers/searchController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const searchRouter = express.Router();

searchRouter.get("/", requireAuth, requireRole("hospital", "admin"), searchDonors);

