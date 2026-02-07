import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import API from "../../api";
import Swal from "sweetalert2";

function Items() {
  const [items, setItems] = useState([]);
  const [swaps, setSwaps] = useState([]);
  const location = useLocation();

  useEffect(() => {
    fetchMyItems();
    fetchSwaps();
  }, [location.search]);

  const fetchMyItems = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await API.get(`/items/my-items${location.search}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems(data);
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  };

  const fetchSwaps = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await API.get("/swaps", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSwaps(data);
    } catch (error) {
      console.error("Error fetching swaps:", error);
    }
  };

  const completedSwapItemIds = swaps
    .filter((swap) => swap.status === "completed")
    .flatMap((swap) => [swap.senderItemId._id, swap.receiverItemId._id]);

  const availableItems = items.filter(
    (item) => !completedSwapItemIds.includes(item._id)
  );

  const handleDelete = async (id) => {
    const confirmResult = await Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to delete this item?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No",
      reverseButtons: true,
      focusCancel: true,
    });

    if (confirmResult.isConfirmed) {
      try {
        await API.delete(`/items/${id}`);
        setItems(items.filter((item) => item._id !== id));

        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "Item has been deleted.",
          timer: 1000,
          showConfirmButton: false,
          position: "center",
        });
      } catch (error) {
        console.error("Error deleting item:", error);
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to delete the item.",
        });
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Items</h1>
        <Link
          to="/add-item"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + add item
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {availableItems.length > 0 ? (
          availableItems.map((item) => (
            <div
              key={item._id}
              className="border rounded-lg shadow bg-white hover:shadow-md transition flex flex-col"
            >
              <div className="w-full aspect-square bg-gray-100 flex items-center justify-center">
                {item.image && (
                  <img
                    src={`data:image/jpeg;base64,${item.image}`}
                    alt={item.name}
                    className="w-full h-full object-contain rounded"
                  />
                )}
              </div>

              <div className="p-3 flex flex-col flex-1">
                <h2 className="text-sm font-semibold text-gray-800 truncate">
                  {item.name}
                </h2>
                <p className="text-xs text-gray-500 mb-2 truncate">
                  {item.category}
                </p>

                <div className="flex space-x-4 text-sm mt-auto">
                  <Link
                    to={`/edit/${item._id}`}
                    className="text-blue-600 font-medium hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    className="text-red-600 font-medium hover:underline"
                    onClick={() => handleDelete(item._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No items found.</p>
        )}
      </div>
    </div>
  );
}

export default Items;
