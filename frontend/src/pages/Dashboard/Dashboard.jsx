import React, { useEffect, useState } from "react";
import API from "../../api";
import CategoryFilter from "../../components/CategoryFilter";
import ItemGrid from "../../components/ItemGrid";
import "./Dashboard.css";

function Dashboard({ selectedCategory, searchQuery }) {
  const token = localStorage.getItem("token");
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [category, setCategory] = useState(selectedCategory || "All");
  const [loading, setLoading] = useState(!!token);
  const [isLoggedIn, setIsLoggedIn] = useState(!!token);

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch all items
        const itemsRes = await API.get("/items");
        let availableItems = itemsRes.data;

        // Fetch swaps to filter completed ones
        const swapsRes = await API.get("/swaps");
        const completedSwaps = swapsRes.data.filter(
          (swap) => swap.status === "completed"
        );

        // Exclude items that are part of completed swaps
        const completedItemIds = new Set();
        completedSwaps.forEach((swap) => {
          if (swap.itemOffered?._id) completedItemIds.add(swap.itemOffered._id);
          if (swap.itemRequested?._id)
            completedItemIds.add(swap.itemRequested._id);
        });

        availableItems = availableItems.filter(
          (item) => !completedItemIds.has(item._id)
        );

        // Search filter
        if (searchQuery?.trim()) {
          const q = searchQuery.toLowerCase();
          availableItems = availableItems.filter(
            (item) =>
              item.name.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q)
          );
        }

        // Category filter
        if (category !== "All") {
          availableItems = availableItems.filter(
            (item) => item.category === category
          );
        }

        setItems(availableItems);

        const dynamicCategories = [
          "All",
          ...Array.from(new Set(itemsRes.data.map((i) => i.category))),
        ];
        setCategories(dynamicCategories);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isLoggedIn, searchQuery, category, token]);

  const handleCardClick = (itemId) => {
    window.location.href = `/items/${itemId}`;
  };

  if (!isLoggedIn) {
    return (
      <div className="full-height-message">
        <p className="message-text">Please login to continue</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="full-height-message">
        <div className="loader"></div>
        <p className="message-text mt-2">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

        <CategoryFilter
          categories={categories}
          selected={category}
          onSelect={setCategory}
        />

        <ItemGrid items={items} onCardClick={handleCardClick} />

        {items.length === 0 && (
          <p className="text-gray-500 mt-4">No items found.</p>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
