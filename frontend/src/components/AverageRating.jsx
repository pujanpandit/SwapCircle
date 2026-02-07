import React from "react";

const renderStars = (rating) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  return (
    <>
      {"★".repeat(fullStars)}
      {halfStar && "½"}
      {"☆".repeat(emptyStars)}
    </>
  );
};

const AverageRating = ({ reviews = [] }) => {
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="mb-4 p-3 bg-yellow-50 rounded-lg text-center">
      <h2 className="text-lg font-semibold mb-1">Average Rating</h2>
      <p className="text-xl">
        {renderStars(avgRating)} ({avgRating} / 5)
      </p>
      <p className="text-sm text-gray-600">{reviews.length} reviews</p>
    </div>
  );
};


export default AverageRating;
