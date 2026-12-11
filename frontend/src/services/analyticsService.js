import api from "./api.js";

export async function getAnalyticsSummary(range) {
  const { data } = await api.get("/analytics/summary", { params: { range } });
  return data.data;
}

export async function exportAnalytics(range) {
  const response = await api.get("/analytics/export.csv", { params: { range }, responseType: "blob" });
  return response.data;
}
