import React, { useEffect, useState } from "react";
import { fetchAdminSwaps } from "../../../api/admin";
import { X } from "lucide-react";

const statusOptions = ['pending', 'negotiation', 'accepted', 'rejected', 'cancelled', 'completed'];

const Swaps = () => {
  const [swaps, setSwaps] = useState([]);
  const [filteredSwaps, setFilteredSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    const loadSwaps = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchAdminSwaps();
        setSwaps(res.data);
        setFilteredSwaps(res.data);
      } catch (err) {
        console.error("Error fetching swaps:", err);
        setError("Failed to fetch swaps. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    loadSwaps();
  }, []);

  useEffect(() => {
    let filtered = [...swaps];

    if (startDate || endDate) {
      const start = startDate ? new Date(startDate).getTime() : 0;
      const end = endDate
        ? new Date(endDate).setHours(23, 59, 59, 999)
        : new Date().getTime();
      filtered = filtered.filter(s => {
        const created = new Date(s.createdAt).getTime();
        return created >= start && created <= end;
      });
    }

    if (statusFilter) {
      filtered = filtered.filter(s => s.status === statusFilter);
    }

    setFilteredSwaps(filtered);
  }, [startDate, endDate, statusFilter, swaps]);

  const clearDateFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  if (loading) return <div>Loading swaps...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">All Swaps</h1>

      <div className="flex justify-between mb-2 items-center">
        <div className="flex items-center">
          <label className="mr-2">From:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-gray-300 rounded p-1 mr-2"
          />
          <label className="mr-2">To:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-gray-300 rounded p-1 mr-2"
          />
          {(startDate || endDate) && (
            <button
              onClick={clearDateFilters}
              className="flex items-center border border-gray-300 rounded px-2 py-1 text-sm"
            >
              <X size={14} className="mr-1" /> Clear
            </button>
          )}
        </div>

        <div>
          <label className="mr-2 font-medium">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded p-1"
          >
            <option value="">All</option>
            {statusOptions.map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Requester</th>
              <th className="p-3">Receiver</th>
              <th className="p-3">Offered Item</th>
              <th className="p-3">Requested Item</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredSwaps.length > 0 ? (
              filteredSwaps.map(s => (
                <tr key={s._id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{s.senderId?.name || "-"}</td>
                  <td className="p-3">{s.receiverId?.name || "-"}</td>
                  <td className="p-3">{s.senderItemId?.name || "-"}</td>
                  <td className="p-3">{s.receiverItemId?.name || "-"}</td>
                  <td className="p-3 capitalize">{s.status}</td>
                  <td className="p-3">
                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-4 text-center text-gray-500">
                  No swaps found for selected filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Swaps;
