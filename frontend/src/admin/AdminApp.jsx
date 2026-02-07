import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "../components/admin/Sidebar";
import AdminNavbar from "../components/admin/AdminNavbar";
import Dashboard from "../pages/admin/Dashboard/Dashboard";
import Users from "../pages/admin/Users/Users";
import Items from "../pages/admin/Items/Items";
import Swaps from "../pages/admin/Swaps/Swaps";
import { setAuthToken } from "../api/admin";

const AdminApp = () => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token || user?.role !== "admin") return <Navigate to="/login" replace />;

  setAuthToken(token);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AdminNavbar pageTitle="Admin Panel" onLogout={handleLogout} />
      <div className="flex flex-1">
        <Sidebar user={user} />
        <main className="flex-1 p-6 bg-gray-50">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/items" element={<Items />} />
            <Route path="/swaps" element={<Swaps />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminApp;
