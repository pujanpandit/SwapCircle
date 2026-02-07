import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import API from "../../../api";

function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalItems: 0,
    totalSwaps: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get("/admin/stats");
        setStats(res.data);
      } catch (err) {
        console.error("Error fetching stats:", err.response || err);
      }
    };
    fetchStats();
  }, []);

  const data = [
    { name: "Users", value: stats.totalUsers },
    { name: "Items", value: stats.totalItems },
    { name: "Swaps", value: stats.totalSwaps },
  ];

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B"];

  return (
    <div className="p-4">
      <h2 className="text-2xl font-semibold mb-6">Overview</h2>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl shadow text-center">
          <h3 className="text-gray-600 mb-1">Total Users</h3>
          <p className="text-3xl font-bold text-blue-600">
            {stats.totalUsers}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow text-center">
          <h3 className="text-gray-600 mb-1">Total Items</h3>
          <p className="text-3xl font-bold text-green-600">
            {stats.totalItems}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow text-center">
          <h3 className="text-gray-600 mb-1">Total Swaps</h3>
          <p className="text-3xl font-bold text-yellow-600">
            {stats.totalSwaps}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h3 className="text-lg font-semibold mb-4 text-gray-700">
          Platform Overview
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
