import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../../api";
import { createSwap } from "../../api/swaps";
import Swal from "sweetalert2";
import "./ItemDetail.css";

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [myItems, setMyItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const itemRes = await API.get(`/items/${id}`);
        setItem(itemRes.data);

        const myItemsRes = await API.get("/items/my-items");
        let myItemsData = myItemsRes.data;

        const swapsRes = await API.get("/swaps");
        const completedSwapItemIds = swapsRes.data
          .filter((swap) => swap.status === "completed")
          .flatMap((swap) => [swap.senderItemId?._id, swap.receiverItemId?._id])
          .filter(Boolean);

        myItemsData = myItemsData.filter(
          (item) => !completedSwapItemIds.includes(item._id)
        );

        setMyItems(myItemsData);
      } catch (err) {
        console.error(err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to load item details",
        });
      }
    };
    fetchData();
  }, [id]);

  const handleProposeSwap = async () => {
    if (!selectedItem) {
      Swal.fire({
        icon: "warning",
        title: "Select an item",
        text: "Please select your item to propose a swap",
        timer: 1500,
        showConfirmButton: false,
        position: "center",
      });
      return;
    }

    try {
      await createSwap({
        senderItemId: selectedItem,
        receiverItemId: id,
      });

      Swal.fire({
        icon: "success",
        title: "Swap Request Sent!",
        text: "Your swap proposal has been sent.",
        timer: 1200,
        showConfirmButton: false,
        position: "center",
      });

      navigate("/swaps");
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.response?.data?.message || "Failed to send swap request",
      });
    }
  };

  if (!item) return <p>Loading item...</p>;

  const imageSrc = item.image
    ? `data:image/jpeg;base64,${item.image}`
    : "/placeholder.png";

  return (
    <div className="item-detail-container">
      <div className="item-image-container">
        <img src={imageSrc} alt={item.name} className="item-image" />
      </div>

      <div className="item-info">
        <h1 className="text-4xl font-bold mb-4">{item.name}</h1>
        <p className="text-gray-600 mb-2">Category: {item.category}</p>
        <p className="text-gray-600 mb-2">
          Condition: {item.condition || "Not specified"}
        </p>

        <div className="border-t border-gray-200 mt-4 pt-4">
          <h2 className="text-2xl font-semibold mb-2">Owner Info</h2>
          <p className="text-gray-800">Name: {item.owner?.name || "Unknown"}</p>
          <p className="text-gray-600 mb-2">
            Description: {item.description || "No description available"}
          </p>

          {item.owner?.badge && (
            <span
              className={`text-xs px-2 py-1 rounded inline-block mb-1 ${
                item.owner.badge === "Pro Swapper"
                  ? "bg-green-200 text-green-800"
                  : item.owner.badge === "Trader"
                  ? "bg-blue-200 text-blue-800"
                  : "bg-yellow-200 text-yellow-800"
              }`}
            >
              {item.owner.badge}
            </span>
          )}
          {item.owner?.points != null && (
            <p className="text-gray-500 text-sm">⭐ {item.owner.points} pts</p>
          )}
        </div>
      </div>

      <div className="swap-card">
        <h2 className="font-semibold text-lg mb-4">Propose Swap</h2>
        <select
          value={selectedItem}
          onChange={(e) => setSelectedItem(e.target.value)}
          className="border p-2 rounded w-full mb-4"
        >
          <option value="">-- Select Your Item --</option>
          {myItems.map((i) => (
            <option key={i._id} value={i._id}>
              {i.name}
            </option>
          ))}
        </select>
        <button
          onClick={handleProposeSwap}
          className="px-4 py-2 bg-blue-500 text-white rounded w-full"
        >
          Send Swap
        </button>
      </div>
    </div>
  );
}

export default ItemDetail;
