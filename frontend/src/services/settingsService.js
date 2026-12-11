import api from "./api.js";

export async function getProfile() {
  const { data } = await api.get("/settings/profile");
  return data.data;
}

export async function updateProfile(payload) {
  const { data } = await api.patch("/settings/profile", payload);
  return data.data;
}

export async function changePassword(payload) {
  const { data } = await api.patch("/settings/password", payload);
  return data;
}

export async function getPreferences() {
  const { data } = await api.get("/settings/preferences");
  return data.data;
}

export async function updatePreferences(payload) {
  const { data } = await api.patch("/settings/preferences", payload);
  return data.data;
}

export async function getConfiguration() {
  const { data } = await api.get("/settings/configuration");
  return data.data;
}

export async function updateConfiguration(payload) {
  const { data } = await api.patch("/settings/configuration", payload);
  return data.data;
}
