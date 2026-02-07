import React, { useEffect, useState } from "react";
import API from "../../api";

const Leaderboard = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await API.get("/users/leaderboard");
        setUsers(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">
      <div className="bg-white rounded-2xl shadow-md p-6 w-[90%] md:w-[500px] text-center">
        <h2 className="text-2xl font-bold mb-4">🏆 Leaderboard</h2>

        {users.length === 0 ? (
          <p className="text-gray-500">No users found</p>
        ) : (
          <ul className="space-y-4">
            {users.map((user, index) => (
              <li
                key={user._id}
                className="flex justify-between items-center bg-gray-50 p-3 rounded-lg shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl font-semibold">
                    {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : index + 1}
                  </span>
                  <div className="text-left">
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.badge}</p>
                  </div>
                </div>
                <p className="font-bold text-blue-600">{user.points} pts</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
