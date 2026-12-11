import api from "./api.js";

export async function getMonitoringOverview(range = "24h") {
  const { data } = await api.get("/monitoring/overview", { params: { range } });
  return data.data;
}

export async function getTelemetry(range = "24h") {
  const { data } = await api.get("/monitoring/telemetry", { params: { range } });
  return data.data;
}
