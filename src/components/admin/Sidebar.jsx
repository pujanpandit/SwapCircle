import React from "react";
import { Link, useLocation } from "react-router-dom";

const modules = [
  { name: "Dashboard", path: "/admin" },
  { name: "Users", path: "/admin/users" },
  { name: "Items", path: "/admin/items" },
  { name: "Swaps", path: "/admin/swaps" },
];

const Sidebar = () => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col shadow-lg">
      {/* Admin Info */}
      <div className="px-6 py-6 border-b border-gray-700">
        <h2 className="text-xl font-bold">{user?.name || "Admin"}</h2>
        <p className="text-sm text-gray-400 mt-1">{user?.email || "admin@example.com"}</p>
      </div>

      {/* Modules */}
      <nav className="flex-1 flex flex-col px-2 py-4 gap-2">
        {modules.map((mod) => (
          <Link
            key={mod.path}
            to={mod.path}
            className={`px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors ${
              location.pathname === mod.path
                ? "bg-gray-800 font-semibold"
                : "text-gray-300"
            }`}
          >
            {mod.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
