import React, { useEffect, useState } from "react";
import { getMySwaps } from "../../api/swaps";
import { Link } from "react-router-dom";
import { RefreshCw, Package, ArrowLeftRight, User, X } from "lucide-react";
import API from "../../api";
import Swal from "sweetalert2";

function MySwaps() {
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSwaps = async () => {
      try {
        const res = await getMySwaps();
        setSwaps(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load swaps");
      } finally {
        setLoading(false);
      }
    };
    fetchSwaps();
  }, []);

  const getProfileUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `http://localhost:5000${path}`;
  };

  const handleDelete = async (swapId) => {
    // SweetAlert confirmation
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This swap will be permanently deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await API.delete(`/swaps/${swapId}`);
      setSwaps(swaps.filter((s) => s._id !== swapId));
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Swap has been deleted.",
        timer: 1200,
        showConfirmButton: false,
        position: "center",
      });
    } catch (err) {
      console.error("Delete failed", err);
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: "Could not delete the swap.",
      });
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 w-full flex-col">
        <RefreshCw className="animate-spin text-blue-500 w-10 h-10" />
        <p className="mt-2 text-gray-600 text-lg font-medium">Loading swaps...</p>
      </div>
    );

  if (error)
    return (
      <p className="p-6 text-center text-red-500 font-medium w-full">{error}</p>
    );

  return (
    <div className="p-6 w-full bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-blue-600">
        My Swaps
      </h1>

      {swaps.length === 0 ? (
        <div className="text-center text-gray-500 bg-white p-6 rounded-xl shadow-sm w-full">
          <Package className="mx-auto mb-3 w-12 h-12 text-gray-400" />
          <p className="text-lg font-medium">You don’t have any swaps yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-5 w-full">
          {swaps.map((swap) => (
            <div
              key={swap._id}
              className="w-full border border-gray-200 p-4 rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300 bg-white"
            >
              {/* Status & Arrow */}
              <div className="flex justify-between items-center mb-2">
                <span
                  className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    swap.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : swap.status === "pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {swap.status.toUpperCase()}
                </span>
                <div className="flex flex-col items-center">
                  <ArrowLeftRight className="text-blue-500 w-5 h-5 mb-1" />
                  <X
                    className="text-red-500 w-5 h-5 cursor-pointer hover:text-red-700"
                    onClick={() => handleDelete(swap._id)}
                  />
                </div>
              </div>

              {/* Item Info */}
              <div className="text-gray-800 mb-3">
                <p className="text-lg font-medium">
                  You offered <b>{swap.senderItemId?.name || "N/A"}</b>
                </p>
                <p className="text-lg font-medium mt-1">
                  For <b>{swap.receiverItemId?.name || "N/A"}</b>
                </p>
              </div>

              {/* Sender & Receiver */}
              <div className="grid grid-cols-2 gap-4">
                {/* Sender */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 border border-blue-100 shadow-sm hover:shadow-md transition-shadow duration-300">
                  {swap.senderId?.profilePic ? (
                    <img
                      src={getProfileUrl(swap.senderId.profilePic)}
                      alt="sender"
                      className="w-12 h-12 rounded-full object-cover border-2 border-blue-200"
                    />
                  ) : (
                    <div className="w-12 h-12 flex items-center justify-center bg-blue-200 rounded-full">
                      <User className="text-white w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-900">{swap.senderId?.name || "Unknown"}</p>
                    <p className="text-sm text-gray-600">📱 {swap.senderId?.mobile || "No number"}</p>
                    <p className="text-xs text-blue-500 font-medium">Sender</p>
                  </div>
                </div>

                {/* Receiver */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-green-50 border border-green-100 shadow-sm hover:shadow-md transition-shadow duration-300">
                  {swap.receiverId?.profilePic ? (
                    <img
                      src={getProfileUrl(swap.receiverId.profilePic)}
                      alt="receiver"
                      className="w-12 h-12 rounded-full object-cover border-2 border-green-200"
                    />
                  ) : (
                    <div className="w-12 h-12 flex items-center justify-center bg-green-200 rounded-full">
                      <User className="text-white w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-900">{swap.receiverId?.name || "Unknown"}</p>
                    <p className="text-sm text-gray-600">📱 {swap.receiverId?.mobile || "No number"}</p>
                    <p className="text-xs text-green-500 font-medium">Receiver</p>
                  </div>
                </div>
              </div>

              {/* View Details */}
              <div className="mt-3 text-right">
                <Link
                  to={`/swaps/${swap._id}`}
                  className="inline-block text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MySwaps;
