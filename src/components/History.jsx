import React, { useEffect, useState } from "react";
import API from "../api";

function History() {
  const [swaps, setSwaps] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await API.get("/swaps", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const completed = data.filter((swap) => swap.status === "completed");
        setSwaps(completed);
      } catch (err) {
        console.error(err);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-gray-800 text-center">
        Swap History
      </h1>

      {swaps.length === 0 ? (
        <p className="text-gray-500 text-lg text-center">
          No completed swaps yet.
        </p>
      ) : (
        <div
          className="
            grid 
            gap-6 
            justify-center 
            sm:grid-cols-1 
            md:grid-cols-2 
            lg:grid-cols-3
          "
        >
          {swaps.map((swap) => (
            <div
              key={swap._id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300 w-full max-w-md"
            >
              {/* Header */}
              <div className="flex justify-between items-center px-6 py-4 bg-blue-50 border-b">
                <p className="text-gray-600 font-medium">Swap ID: {swap._id}</p>
                <p className="font-semibold text-green-600">
                  {swap.status.toUpperCase()}
                </p>
              </div>

              <div className="flex justify-around items-center p-6">
                <div className="flex flex-col items-center">
                  <img
                    src={
                      swap.senderItemId.image
                        ? `data:image/jpeg;base64,${swap.senderItemId.image}`
                        : "/placeholder.png"
                    }
                    alt={swap.senderItemId.name}
                    className="w-28 h-28 object-cover rounded-lg mb-2"
                  />
                  <p className="font-semibold text-center">
                    {swap.senderItemId.name}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {swap.senderId?.name || "Unknown User"}
                  </p>
                </div>

                <p className="text-2xl font-bold text-gray-500">↔</p>

                <div className="flex flex-col items-center">
                  <img
                    src={
                      swap.receiverItemId.image
                        ? `data:image/jpeg;base64,${swap.receiverItemId.image}`
                        : "/placeholder.png"
                    }
                    alt={swap.receiverItemId.name}
                    className="w-28 h-28 object-cover rounded-lg mb-2"
                  />
                  <p className="font-semibold text-center">
                    {swap.receiverItemId.name}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {swap.receiverId?.name || "Unknown User"}
                  </p>
                </div>
              </div>

              {/* Date */}
              <div className="px-6 py-4 border-t">
                <p className="text-gray-600 text-center text-sm">
                  Swapped on{" "}
                  {swap.updatedAt
                    ? new Date(swap.updatedAt).toLocaleString()
                    : "Unknown Date"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default History;
