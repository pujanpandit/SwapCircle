import React, { useEffect, useState } from "react";
import { deleteAdminItem, fetchAdminItems } from "../../../api/admin";
import { X } from "lucide-react";
import Swal from "sweetalert2";

const Items = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminItems();
      setItems(res.data);
      setFilteredItems(res.data);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Error fetching items", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    const lower = searchTerm.toLowerCase();
    const filtered = items.filter(
      (i) =>
        i.name?.toLowerCase().includes(lower) ||
        i.category?.toLowerCase().includes(lower) ||
        i.owner?.name?.toLowerCase().includes(lower)
    );
    setFilteredItems(filtered);
  }, [searchTerm, items]);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This item will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await deleteAdminItem(id);
        setItems((prev) => prev.filter((it) => it._id !== id));
        Swal.fire("Deleted!", "Item has been deleted.", "success");
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to delete item", "error");
      }
    }
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  if (loading) return <div>Loading items...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">All Items</h1>

      <div className="relative mb-4 w-full md:w-1/3">
        <input
          type="text"
          placeholder="Search by item, category, or owner..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 pr-8 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
        />
        {searchTerm && (
          <button
            onClick={clearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            title="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700 uppercase">
            <tr>
              <th className="p-3 text-left">Item Name</th>
              <th className="p-3 text-left">Owner</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Condition</th>
              <th className="p-3 text-left">Date Added</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredItems.length > 0 ? (
              filteredItems.map((i) => (
                <tr
                  key={i._id}
                  className="border-t hover:bg-gray-50 transition-colors"
                >
                  <td className="p-3 font-medium">{i.name || i.title}</td>
                  <td className="p-3">{i.owner?.name || i.owner}</td>
                  <td className="p-3">{i.category}</td>
                  <td className="p-3">{i.condition || "—"}</td>
                  <td className="p-3">
                    {new Date(i.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => handleDelete(i._id)}
                      className="px-3 py-1 bg-red-100 text-red-600 rounded-md text-xs hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-4 text-center text-gray-500">
                  No items found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Items;
