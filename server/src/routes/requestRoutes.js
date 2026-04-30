import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createRequest, getRequestById, listRequests, respondToRequest } from "../controllers/requestController.js";

export const requestRouter = express.Router();

requestRouter.use(requireAuth);

requestRouter.post("/", requireRole("hospital"), createRequest);
requestRouter.get("/", listRequests);
requestRouter.get("/:id", getRequestById);
requestRouter.put("/:id/respond", requireRole("donor"), respondToRequest);

