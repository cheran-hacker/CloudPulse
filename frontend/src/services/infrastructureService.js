import api from "./api.js";

export async function listInfrastructure(params) {
  const { data } = await api.get("/infrastructure", { params });
  return data;
}

export async function createInfrastructure(payload) {
  const { data } = await api.post("/infrastructure", payload);
  return data.data;
}

export async function updateInfrastructure(id, payload) {
  const { data } = await api.patch(`/infrastructure/${id}`, payload);
  return data.data;
}

export async function deleteInfrastructure(id) {
  const { data } = await api.delete(`/infrastructure/${id}`);
  return data.data;
}
