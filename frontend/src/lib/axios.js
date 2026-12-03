import axios from "axios";

// Dev: backend on localhost:3001 (override with VITE_API_URL).
// Production (Docker monolith): same origin, so "/api".
const apiOrigin =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:3001" : "");

export const API_ORIGIN = apiOrigin;

export const axiosInstance = axios.create({
  baseURL: `${apiOrigin}/api`,
  withCredentials: true,
});

// Send the Clerk session token so the backend (clerkMiddleware) can identify the user.
axiosInstance.interceptors.request.use(async (config) => {
  try {
    const token = await window.Clerk?.session?.getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (error) {
    console.error("Could not get Clerk token:", error);
  }
  return config;
});
