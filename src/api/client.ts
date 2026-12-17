import axios from "axios";
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080", headers: { "Content-Type": "application/json" } });
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem("kkart-token");
  const path = config.url ?? "";
  const method = config.method?.toLowerCase();
  const publicAuth = /^\/api\/(?:users\/auth|v1\/auth)\/(?:login|register)$/.test(path);
  const publicCatalog = method === "get"
    && /^\/api\/v1\/products(?:\/|$)/.test(path)
    && !/^\/api\/v1\/products\/(?:reviews\/mine|\d+\/reviews\/eligibility)(?:\/|$)/.test(path);
  if (token && !publicAuth && !publicCatalog) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
