import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL?.trim() || "/api";

export const http = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});
