// src/utils/api.js
import axios from "axios";
import { getToken } from "./auth";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const api = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: false, // set true only if backend uses cookie auth
});

api.interceptors.request.use(cfg => {
  const token = getToken();
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
}, e => Promise.reject(e));

export default api;
