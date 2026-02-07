import React, { useEffect, useState } from "react";
import { deleteAdminUser, fetchAdminUsers, toggleBlockUser } from "../../../api/admin";
import Swal from "sweetalert2";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminUsers();
      const nonAdminUsers = res.data.filter((u) => (u.role || "user") !== "admin");
      setUsers(nonAdminUsers);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Error fetching users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This user will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await deleteAdminUser(id);
        setUsers((prev) => prev.filter((u) => u._id !== id));
        Swal.fire("Deleted!", "User has been deleted.", "success");
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to delete user", "error");
      }
    }
  };

  const handleBlockToggle = async (id, blocked) => {
    try {
      await toggleBlockUser(id);
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, blocked: !blocked } : u))
      );
      Swal.fire(
        blocked ? "Unblocked!" : "Blocked!",
        `User has been ${blocked ? "unblocked" : "blocked"}.`,
        "success"
      );
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update block status", "error");
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Blocked" && u.blocked) ||
      (filterStatus === "Active" && !u.blocked);
    return matchesSearch && matchesStatus;
  });

  if (loading) return <div>Loading users...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">All Users</h1>

      <div className="flex flex-wrap justify-between items-center mb-4">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border rounded px-2 py-1"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Blocked">Blocked</option>
        </select>

        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded px-3 py-1 w-64"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Points</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u._id} className="border-t hover:bg-gray-50">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.points ?? 0}</td>
                <td className="p-3">
                  {u.blocked ? (
                    <span className="text-red-600 font-medium">Blocked</span>
                  ) : (
                    <span className="text-green-600 font-medium">Active</span>
                  )}
                </td>
                <td className="p-3 flex gap-2">
                  <button
                    onClick={() => handleBlockToggle(u._id, u.blocked)}
                    className={`px-3 py-1 rounded text-sm ${
                      u.blocked
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {u.blocked ? "Unblock" : "Block"}
                  </button>
                  <button
                    onClick={() => handleDelete(u._id)}
                    className="px-3 py-1 bg-red-50 text-red-600 rounded text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;
