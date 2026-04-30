import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { deleteUser, listAllRequests, listUsers } from "../controllers/adminController.js";

export const adminRouter = express.Router();

adminRouter.use(requireAuth, requireRole("admin"));
adminRouter.get("/users", listUsers);
adminRouter.delete("/users/:id", deleteUser);
adminRouter.get("/requests", listAllRequests);

