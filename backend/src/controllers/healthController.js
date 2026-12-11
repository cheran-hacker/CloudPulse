import mongoose from "mongoose";
import { success } from "../utils/apiResponse.js";

export function getHealth(req, res) {
  const databaseConnected = mongoose.connection.readyState === 1;
  const health = {
    service: "CloudPulse API",
    status: databaseConnected ? "healthy" : "degraded",
    database: databaseConnected ? "connected" : "disconnected",
    mode: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString()
  };
  if (!databaseConnected) {
    return res.status(503).json({
      success: false,
      code: "DATABASE_UNAVAILABLE",
      message: "CloudPulse database connection is unavailable",
      data: health
    });
  }
  success(res, {
    ...health
  }, "CloudPulse API is healthy");
}
