// src/api/axios.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000", // ✅ Now you can use just "/tasks" in components
});

export default api;