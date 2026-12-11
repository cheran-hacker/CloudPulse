import { simulatedTelemetryProvider } from "../services/monitoring/SimulatedTelemetryProvider.js";
import { success } from "../utils/apiResponse.js";

export async function getTelemetry(req, res, next) {
  try {
    const telemetry = await simulatedTelemetryProvider.getTelemetry(req.query.range || "24h");
    success(res, telemetry, "Simulated telemetry");
  } catch (error) {
    next(error);
  }
}

export async function getOverview(req, res, next) {
  try {
    const overview = await simulatedTelemetryProvider.getOverview(req.query.range || "24h");
    success(res, overview, "Simulated system overview");
  } catch (error) {
    next(error);
  }
}
