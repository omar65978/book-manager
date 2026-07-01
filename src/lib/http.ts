import axios from "axios";

export const http = axios.create({
  baseURL: "https://my-json-server.github.io/omar65978/book-manager",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});