import React from "react";

function CategoryFilter({ categories = [], selected, onSelect }) {
  return (
    <div className="flex gap-2 mb-4">
      {categories.map((cat) => (
        <button
          key={cat}
          className={`px-4 py-2 rounded ${
            selected === cat ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => onSelect(cat)}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
