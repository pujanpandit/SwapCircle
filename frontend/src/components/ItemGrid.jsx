import React from "react";
import { FaStar } from "react-icons/fa";
import "./ItemGrid.css";

function ItemGrid({ items, onCardClick }) {
  const getLevel = (points) => {
    if (points >= 100) return "Pro";
    if (points >= 50) return "Intermediate";
    return "Beginner";
  };

  if (!items || items.length === 0) {
    return (
      <p className="text-gray-500 text-center mt-6">
        No items found in this category.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 p-3">
      {items.map((item) => (
        <div
          key={item._id}
          onClick={() => onCardClick(item._id)}
          className="bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
        >
          {/* Image Section */}
          <div className="relative w-full aspect-square bg-white flex items-center justify-center overflow-hidden">
            <img
              src={
                item.image?.startsWith("data:")
                  ? item.image
                  : `data:image/jpeg;base64,${item.image}`
              }
              alt={item.name}
              className="max-w-full max-h-full object-contain transition-transform duration-300 hover:scale-105"
            />
            <span className="absolute top-2 left-2 bg-white/80 text-xs font-semibold px-2 py-0.5 rounded-full shadow-sm">
              {item.category}
            </span>
          </div>

          {/* Content Section */}
          <div className="flex flex-col flex-grow p-3">
            <h3 className="font-semibold text-gray-800 text-sm truncate mb-0.5">
              {item.name}
            </h3>
            <p className="text-xs text-gray-500 truncate mb-1">
              {item.condition || "No condition specified"}
            </p>

            <div className="mt-auto border-t pt-2">
              <p className="text-sm font-medium text-gray-700 truncate">
                Owner: {item.owner?.name || "N/A"}
              </p>
              <div className="flex items-center justify-between mt-1">
                <span className="flex items-center text-xs text-gray-600">
                  <FaStar className="text-yellow-500 mr-1" />{" "}
                  {item.owner?.points || 0} pts
                </span>

                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    item.owner?.badge === "Pro Swapper"
                      ? "bg-green-100 text-green-700"
                      : item.owner?.badge === "Trader"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {item.owner?.badge || getLevel(item.owner?.points)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ItemGrid;
