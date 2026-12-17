import axios from "axios";

function resolveApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  if (!configured) return "http://localhost:5000/api";
  return configured.endsWith("/api") ? configured : `${configured}/api`;
}

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("cloudpulse-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("cloudpulse-token");
      localStorage.removeItem("cloudpulse-user");
      window.dispatchEvent(new Event("cloudpulse:session-expired"));
    }
    return Promise.reject(error);
  }
);

export default api;
