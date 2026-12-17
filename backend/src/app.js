import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import infrastructureRoutes from "./routes/infrastructureRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import monitoringRoutes from "./routes/monitoringRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || env.corsOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(Object.assign(new Error("Origin is not allowed by CORS"), { status: 403 }));
      }
    },
    credentials: true
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false
  }));

  app.get("/", (req, res) => {
    res.json({ success: true, message: "CloudPulse API", data: { health: "/api/health" } });
  });
  app.use("/api/health", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/infrastructure", infrastructureRoutes);
  app.use("/api/services", serviceRoutes);
  app.use("/api/monitoring", monitoringRoutes);
  app.use("/api/incidents", incidentRoutes);
  app.use("/api/activity-logs", activityRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/team", teamRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/contact", contactRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
