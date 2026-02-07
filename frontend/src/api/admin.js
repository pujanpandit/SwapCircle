import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
});

export const setAuthToken = (token) => {
  if (token) API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete API.defaults.headers.common["Authorization"];
};

// USERS
export const fetchAdminUsers = () => API.get("/api/admin/users");
export const deleteAdminUser = (userId) => API.delete(`/api/admin/users/${userId}`);
export const toggleBlockUser = (userId) => API.patch(`/api/admin/users/${userId}/block`); // 👈 NEW

// ITEMS
export const fetchAdminItems = () => API.get("/api/admin/items");
export const deleteAdminItem = (itemId) => API.delete(`/api/admin/items/${itemId}`);

// SWAPS
export const fetchAdminSwaps = () => API.get("/api/admin/swaps");

export default API;
