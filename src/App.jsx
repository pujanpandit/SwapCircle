import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/Profile";
import Navbar from "./components/Navbar";
import Items from "./pages/Items/Items";
import AddItem from "./pages/Items/AddItem";
import EditItem from "./pages/Items/EditItem";
import MySwaps from "./pages/MySwaps/MySwaps";
import SwapDetail from "./pages/SwapDetail/SwapDetail";
import ItemDetail from "./pages/ItemDetails/ItemDetail";
import History from "./components/History";
import Leaderboard from "./pages/Leaderboard/Leaderboard";
import AdminApp from "./admin/AdminApp";
import ForgotPassword from "./pages/Auth/ForgotPassword/ForgotPassword";
import VerifyOtp from "./pages/Auth/VerifyOtp/VerifyOtp";
import ResetPassword from "./pages/Auth/ResetPassword/ResetPassword";
import NavbarMinimal from "./components/NavbarMinimal";

function AppContent() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const location = useLocation();

  const hideNavbarRoutes = [
    "/register",
    "/login",
    "/forgot-password",
    "/verify-otp",
    "/reset-password",
  ];

  const shouldHideNavbar =
    hideNavbarRoutes.includes(location.pathname) ||
    location.pathname.startsWith("/admin");

  const minimalNavbarRoutes = [
    "/forgot-password",
    "/verify-otp",
    "/reset-password",
  ];

  return (
    <div>
      {!shouldHideNavbar && (
        <Navbar
          categories={categories}
          onCategoryselect={setSelectedCategory}
          onSearch={setSearchQuery}
        />
      )}

      {minimalNavbarRoutes.includes(location.pathname) && <NavbarMinimal />}

      <Routes>
        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin */}
        <Route path="/admin/*" element={<AdminApp />} />

        {/* User */}
        <Route
          path="/"
          element={
            <Dashboard
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
            />
          }
        />
        <Route path="/profile" element={<Profile />} />
        <Route path="/items" element={<Items />} />
        <Route path="/add-item" element={<AddItem />} />
        <Route path="/edit/:id" element={<EditItem />} />
        <Route path="/items/:id" element={<ItemDetail />} />
        <Route path="/swaps" element={<MySwaps />} />
        <Route path="/swaps/:id" element={<SwapDetail />} />
        <Route path="/history" element={<History />} />
        <Route path="/leaderboard" element={<Leaderboard />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
