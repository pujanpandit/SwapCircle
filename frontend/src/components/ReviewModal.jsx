import React, { useState } from "react";
import API from "../api";

const ReviewModal = ({ swapId, reviewedUser, onClose }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating < 1 || rating > 5) {
      alert("Please select a rating between 1 and 5!");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to continue");
      return;
    }

    try {
      await API.post(
        "/reviews",
        { swapId, reviewedUser, rating, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Review submitted!");
      onClose();
    } catch (err) {
      console.error(err.response?.data || err.message);
      const message = err.response?.data?.message || "Something went wrong";
      alert(message);
    }1
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-md w-[90%] md:w-[400px]">
        <h2 className="text-lg font-semibold mb-3">Rate Your Swap Partner</h2>
        <form onSubmit={handleSubmit}>
          <div className="flex gap-1 mb-3 justify-center">
            {[1,2,3,4,5].map(star => (
              <span
                key={star}
                className={`text-2xl cursor-pointer ${star <= rating ? "text-yellow-500" : "text-gray-300"}`}
                onClick={() => setRating(star)}
              >
                ★
              </span>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Leave a comment..."
            className="w-full border rounded-lg p-2 mb-3"
          />

          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
            Submit Review
          </button>
        </form>

        <button onClick={onClose} className="mt-3 w-full text-gray-500 hover:text-black">
          Cancel
        </button>
      </div>
    </div>
  );
};

export default ReviewModal;
