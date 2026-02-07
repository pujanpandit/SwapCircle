import API from "../api";

export const createSwap = (data) => API.post('/swaps', data);

export const getMySwaps = () => API.get("/swaps");

export const getSwap = (id) => API.get(`/swaps/${id}`);

export const sendMessage = (id, data) => API.post(`/swaps/${id}/message`, data);

export const respondSwap = (id, data) => API.put(`/swaps/${id}/respond`, data);
