import express from "express";
import { listMyNotifications, markNotificationRead, sendNotification } from "../controllers/notificationController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const notificationRouter = express.Router();

notificationRouter.use(requireAuth);
notificationRouter.get("/", listMyNotifications);
notificationRouter.post("/", requireRole("hospital", "admin"), sendNotification);
notificationRouter.put("/:id/read", markNotificationRead);

