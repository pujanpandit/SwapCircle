import React from "react";
import { LogOut } from "lucide-react";
import Swal from "sweetalert2";

const AdminNavbar = ({ pageTitle, onLogout }) => {
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of the admin panel.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      onLogout(); // original logout function
      Swal.fire("Logged out!", "You have been logged out.", "success");
    }
  };

  return (
    <nav className="bg-blue-600 text-white w-full h-16 flex items-center justify-between px-6 shadow">
      <h1 className="text-xl font-bold">{pageTitle}</h1>
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 bg-red-500 px-3 py-1 rounded hover:bg-red-600"
      >
        <LogOut size={18} /> Logout
      </button>
    </nav>
  );
};

export default AdminNavbar;
