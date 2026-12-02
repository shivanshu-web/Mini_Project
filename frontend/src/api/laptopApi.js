import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const getHealth = () =>
  axios.get(`${API_BASE_URL}/health`).then((res) => res.data);

export const getMetadata = () =>
  axios.get(`${API_BASE_URL}/metadata`).then((res) => res.data);

export const getHistory = () =>
  axios.get(`${API_BASE_URL}/history`).then((res) => res.data);

// Returns { id, timestamp, specs, prediction }
export const predictPrice = (specs) =>
  axios.post(`${API_BASE_URL}/predict`, specs).then((res) => res.data);

// Returns { specs, explanation } where explanation holds the SHAP impacts in INR
export const explainPrice = (specs) =>
  axios.post(`${API_BASE_URL}/explain`, specs).then((res) => res.data);
