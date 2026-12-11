import api from "./api.js";

export async function listActivity(params) {
  const { data } = await api.get("/activity-logs", { params });
  return data;
}

export async function listActivityActors() {
  const { data } = await api.get("/activity-logs/actors");
  return data.data.items;
}
