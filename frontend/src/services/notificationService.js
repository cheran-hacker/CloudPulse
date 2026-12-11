import api from "./api.js";

export async function listNotifications() {
  const { data } = await api.get("/notifications", { params: { page: 1, limit: 6 } });
  return data.data;
}

export async function markNotificationRead(id) {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data.data;
}

export async function markAllNotificationsRead() {
  const { data } = await api.patch("/notifications/read-all");
  return data.data;
}
