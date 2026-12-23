import axios from "axios";
import { BACKEND_URL } from "../config";

export const api = axios.create({
  baseURL: `${BACKEND_URL}/api/v1`,
});

// Automatically attach Authorization header if token exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = token;
  }
  return config;
});

// Global response interceptor: redirect to /signin when the token is missing, expired or invalid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403 && /token|not signed in/.test(error.response?.data?.message ?? "")) {
      localStorage.removeItem("token");
      if (window.location.pathname !== "/signin" && window.location.pathname !== "/signup") {
        window.location.href = "/signin";
      }
    }
    return Promise.reject(error);
  }
);

