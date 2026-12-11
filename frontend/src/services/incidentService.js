import api from "./api.js";

export async function listIncidents(params) {
  const { data } = await api.get("/incidents", { params });
  return data;
}

export async function getIncident(id) {
  const { data } = await api.get(`/incidents/${id}`);
  return data.data;
}

export async function createIncident(payload) {
  const { data } = await api.post("/incidents", payload);
  return data.data;
}

export async function getIncidentAssignees() {
  const { data } = await api.get("/incidents/assignees");
  return data.data.items;
}

export async function assignIncident(id, assignedTo) {
  const { data } = await api.patch(`/incidents/${id}/assign`, { assignedTo });
  return data.data;
}

export async function updateIncidentStatus(id, status) {
  const { data } = await api.patch(`/incidents/${id}/status`, { status });
  return data.data;
}

export async function addIncidentNote(id, note) {
  const { data } = await api.post(`/incidents/${id}/notes`, { note });
  return data.data;
}

export async function resolveIncident(id, resolution) {
  const { data } = await api.post(`/incidents/${id}/resolve`, { resolution });
  return data.data;
}
