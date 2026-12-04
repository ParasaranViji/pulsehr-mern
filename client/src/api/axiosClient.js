import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Callback injected by main.jsx to dispatch Redux logout() without circular imports
let onUnauthorized = null;

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

// REQUEST INTERCEPTOR: Automatically attach Bearer JWT token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("pulsehr_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// RESPONSE INTERCEPTOR: Auto-logout on expired/invalid JWT (401)
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    // Do NOT force-logout when the user simply mistype a password on login or change-password
    const isCredentialCheck =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/change-password");

    if (status === 401 && !isCredentialCheck) {
      localStorage.removeItem("pulsehr_token");
      localStorage.removeItem("pulsehr_token");
      if (onUnauthorized) {
        onUnauthorized();
      }
    }
    return Promise.reject(error);
  },
);

export default axiosClient;
