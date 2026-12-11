import api from "./api.js";

export async function listTeamUsers(params = {}) {
  const { data } = await api.get("/team/users", { params });
  return data;
}

export async function createTeamUser(payload) {
  const { data } = await api.post("/team/users", payload);
  return data.data;
}

export async function updateTeamUser(id, payload) {
  const { data } = await api.patch(`/team/users/${id}`, payload);
  return data.data;
}

export async function listTeams() {
  const { data } = await api.get("/team");
  return data.data.items;
}

export async function createTeam(payload) {
  const { data } = await api.post("/team", payload);
  return data.data;
}

export async function updateTeam(id, payload) {
  const { data } = await api.patch(`/team/${id}`, payload);
  return data.data;
}

export async function deleteTeam(id) {
  const { data } = await api.delete(`/team/${id}`);
  return data.data;
}
