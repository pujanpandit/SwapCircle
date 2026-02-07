import React, { useEffect, useState, useRef } from "react";
import { FaBell, FaShoppingCart, FaUser } from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import API from "../api";
import Swal from "sweetalert2"; // <-- import sweetalert2

function Navbar({ onCategoryselect, categories, onSearch }) {
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const [profilePic, setProfilePic] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [pendingCount, setPendingCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await API.get("/user/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(res.data);

        if (res.data.profilePic) {
          const img = `http://localhost:5000${res.data.profilePic}`;
          setProfilePic(img);
        }
      } catch (err) {
        console.log(err);
        setUser(null);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    const fetchPendingSwaps = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const { data } = await API.get("/swaps", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const pending = data.filter((swap) => swap.status === "pending");
        setPendingCount(pending.length);
      } catch (err) {
        console.error(err);
      }
    };

    fetchPendingSwaps();
    const interval = setInterval(fetchPendingSwaps, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, onSearch]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    Swal.fire({
      icon: "success",
      title: "Logged out successfully",
      timer: 1000,
      showConfirmButton: false,
      position: "center",
    });

    setTimeout(() => {
      navigate("/login");
    }, 1000);
  };

  return (
    <nav className="bg-white shadow flex flex-col">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="text-2xl font-bold text-blue-600">
          <Link to="/">SwapeCircle</Link>
        </div>

        {/* Searchbox */}
        <div className="w-1/3 px-6 flex items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items..."
            className="w-full border rounded px-4 py-2 text-sm bg-gray-100 focus:outline-none"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-6">
          <Link
            to="/swaps"
            className="relative flex items-center space-x-1 text-gray-600 hover:text-blue-600"
          >
            <FaShoppingCart className="text-gray-600 text-lg" />
            <span className="font-medium">Swaps</span>

            {pendingCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                {pendingCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <div
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 cursor-pointer"
              >
                {profilePic ? (
                  <img
                    src={profilePic}
                    alt="Profile"
                    className="w-8 h-8 rounded-full object-cover border"
                  />
                ) : (
                  <FaUser className="text-gray-600 w-8 h-8" />
                )}

                <div className="flex flex-col leading-tight">
                  <span className="font-medium text-sm">{user.name}</span>

                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full mt-0.5 ${
                      user.badge === "Pro Swapper"
                        ? "bg-green-200 text-green-800"
                        : user.badge === "Trader"
                        ? "bg-blue-200 text-blue-800"
                        : "bg-yellow-200 text-yellow-800"
                    }`}
                  >
                    {user.badge || "Beginner"}
                  </span>

                  <span className="text-[10px] text-gray-500">
                    ⭐ {user.points || 0} pts
                  </span>
                </div>
              </div>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md py-2 z-50">
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/add-item"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Add Item
                  </Link>
                  <Link
                    to="/items"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Items
                  </Link>
                  <Link
                    to="/history"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    History
                  </Link>
                  <Link
                    to="/leaderboard"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Leaderboard
                  </Link>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
