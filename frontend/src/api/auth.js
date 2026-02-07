import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api/auth",
});

export const forgotPassword = (email) => API.post("/forgot-password", { email });
export const verifyOtp = (email, otp) => API.post("/verify-otp", { email, otp });
export const resetPassword = (email, resetToken, newPassword) =>
    API.post("/reset-password", { email, resetToken, newPassword });
