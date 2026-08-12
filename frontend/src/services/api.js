import axios from "axios";

// Base API URL pointing to the FastAPI backend port (8000)
const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Attaches or removes the JWT token from the shared request headers.
 */
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

// Initialize with stored token if present on page load
const storedToken = localStorage.getItem("token");
if (storedToken) {
  setAuthToken(storedToken);
}

export default api;
