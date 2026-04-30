import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { authRouter } from "./routes/authRoutes.js";
import { donorRouter } from "./routes/donorRoutes.js";
import { hospitalRouter } from "./routes/hospitalRoutes.js";
import { requestRouter } from "./routes/requestRoutes.js";
import { searchRouter } from "./routes/searchRoutes.js";
import { notificationRouter } from "./routes/notificationRoutes.js";
import { adminRouter } from "./routes/adminRoutes.js";
import { errorHandler, notFound } from "./middleware/error.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      credentials: true
    })
  );
  app.use(morgan("dev"));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (req, res) => res.json({ ok: true }));

  app.use("/api/auth", authRouter);
  app.use("/api/donor", donorRouter);
  app.use("/api/hospital", hospitalRouter);
  app.use("/api/request", requestRouter);
  app.use("/api/search", searchRouter);
  app.use("/api/notify", notificationRouter);
  app.use("/api/admin", adminRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

