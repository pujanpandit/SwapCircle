import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { getSwap, sendMessage, respondSwap } from "../../api/swaps";
import { useAuth } from "../../hooks/useAuth";
import ReviewModal from "../../components/ReviewModal";
import { FaUser, FaArrowLeft } from "react-icons/fa";
import Swal from "sweetalert2";

function SwapDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [swap, setSwap] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showReview, setShowReview] = useState(false);
  const [hasGivenReview, setHasGivenReview] = useState(false);

  const chatRef = useRef(null);
  const defaultAvatar = "/uploads/default-profile.png";

  const getProfilePic = (sender) => {
    if (!sender) return null;
    if (sender.profilePic) {
      return sender.profilePic.startsWith("http")
        ? sender.profilePic
        : `http://localhost:5000${sender.profilePic}`;
    }
    return null;
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchSwap() {
      try {
        setLoading(true);
        const res = await getSwap(id);
        const swapData = res.data;

        swapData.messages = swapData.messages.map((m) => ({
          ...m,
          sender: m.sender || {
            name: "Deleted User",
            profilePic: null,
            _id: `deleted-${Math.random()}`,
          },
        }));

        if (isMounted) setSwap(swapData);
      } catch (err) {
        console.error("loadSwap error:", err);
        if (isMounted) setError("Failed to load swap");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchSwap();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [swap?.messages.length]);

  const handleSend = async () => {
    if (!msg.trim()) return;
    try {
      const res = await sendMessage(id, { text: msg });
      setMsg("");

      const newMsg = res.data.messages[res.data.messages.length - 1];
      newMsg.sender = newMsg.sender || {
        name: "Deleted User",
        profilePic: null,
        _id: `deleted-${Math.random()}`,
      };

      setSwap((prev) => ({
        ...prev,
        messages: [...prev.messages, newMsg],
      }));
    } catch (err) {
      console.error("sendMessage error:", err);
      Swal.fire({
        icon: "error",
        title: "Message not sent",
      });
    }
  };

  const handleRespond = async (action) => {
    let confirmText = "";
    if (action === "accept") confirmText = "Are you sure you want to accept this swap?";
    if (action === "reject") confirmText = "Are you sure you want to reject this swap?";
    if (action === "cancel") confirmText = "Are you sure you want to cancel this swap?";

    const result = await Swal.fire({
      title: "Confirm Action",
      text: confirmText,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: action === "reject" || action === "cancel" ? "#d33" : "#3085d6",
      cancelButtonColor: "#aaa",
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await respondSwap(id, { action });
      const swapData = res.data.swap;

      swapData.messages = swapData.messages.map((m) => ({
        ...m,
        sender: m.sender || {
          name: "Deleted User",
          profilePic: null,
          _id: `deleted-${Math.random()}`,
        },
      }));

      setSwap(swapData);

      Swal.fire({
        icon: "success",
        title: "Success",
        text: `Swap ${action}ed successfully`,
        timer: 1200,
        showConfirmButton: false,
        position: "center",
      });
    } catch (err) {
      console.error("respondSwap error:", err);
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: "Could not update swap",
      });
    }
  };

  if (loading) return <p className="p-6">Loading swap...</p>;
  if (error) return <p className="p-6 text-red-500">{error}</p>;
  if (!swap) return <p className="p-6 text-red-500">Swap not found</p>;

  const senderItem = swap.senderItemId;
  const receiverItem = swap.receiverItemId;

  const getBase64Image = (img) =>
    img?.startsWith("http")
      ? img
      : img
      ? `data:image/jpeg;base64,${img}`
      : "/placeholder.png";

  const otherUser =
    user._id === swap?.senderId?._id ? swap?.receiverId : swap?.senderId;
  const otherUserProfilePic = getProfilePic(otherUser);

  const isSwapCompleted =
    swap.status === "completed" ||
    swap.status === "cancelled" ||
    swap.status === "rejected";

  return (
    <div className=" bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white rounded-3xl shadow-lg w-full max-w-9xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-green-600 text-white">
          <div className="flex items-center gap-3">
            <FaArrowLeft
              className="cursor-pointer text-xl"
              onClick={() => window.history.back()}
            />
            {otherUserProfilePic ? (
              <img
                src={otherUserProfilePic}
                alt={otherUser?.name || "User"}
                className="w-10 h-10 rounded-full object-cover"
                onError={(e) => {
                  e.target.src = defaultAvatar;
                }}
              />
            ) : (
              <FaUser className="w-10 h-10 text-gray-200 bg-gray-500 rounded-full p-2" />
            )}
            <div>
              <p className="font-semibold text-lg">{otherUser?.name}</p>
              <p className="text-sm text-green-100">
                Ticket ID: {swap?._id?.slice(0, 12)}
              </p>
            </div>
          </div>

          <span
            className={`text-sm font-semibold px-3 py-1 rounded-full ${
              swap.status === "pending"
                ? "bg-yellow-400 text-black"
                : swap.status === "completed"
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {swap.status.toUpperCase()}
          </span>
        </div>

        {/* Items */}
        <div className="flex flex-col md:flex-row justify-between gap-4 p-4 bg-gray-50 border-b">
          {[senderItem, receiverItem].map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-3 bg-white rounded-2xl shadow-sm flex-1 hover:shadow-md transition"
            >
              <img
                src={getBase64Image(item?.image)}
                alt={item?.name}
                className="w-24 h-24 rounded-xl object-cover border"
              />
              <div>
                <p className="font-semibold text-gray-800">{item?.name}</p>
                <p className="text-sm text-gray-500">{item?.category}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Chat Section */}
        <div className="p-4 bg-gray-50 flex flex-col flex-1">
          <div
            ref={chatRef}
            className="bg-white h-[350px] overflow-y-auto rounded-2xl shadow-inner flex flex-col space-y-3 p-4"
          >
            {swap.messages.length === 0 ? (
              <p className="text-gray-400 text-center mt-20">No messages yet.</p>
            ) : (
              swap.messages.map((m) => {
                const isSender = m.sender?._id === user?._id;
                const profilePic = getProfilePic(m.sender);
                const key = m._id || `msg-${Math.random()}`;

                return (
                  <div
                    key={key}
                    className={`flex ${
                      isSender ? "justify-end" : "justify-start"
                    } items-end gap-2`}
                  >
                    {!isSender &&
                      (profilePic ? (
                        <img
                          src={profilePic}
                          alt={m.sender?.name || "user"}
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => (e.target.src = defaultAvatar)}
                        />
                      ) : (
                        <FaUser className="w-8 h-8 text-gray-400" />
                      ))}

                    <div
                      className={`px-4 py-2 rounded-2xl max-w-xs text-sm ${
                        isSender
                          ? "bg-green-600 text-white rounded-br-none"
                          : "bg-gray-100 text-gray-800 border rounded-bl-none"
                      } shadow`}
                    >
                      {m.text}
                      <div className="text-[10px] mt-1 text-white-400 text-right">
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>

                    {isSender &&
                      (profilePic ? (
                        <img
                          src={profilePic}
                          alt={m.sender?.name || "user"}
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => (e.target.src = defaultAvatar)}
                        />
                      ) : (
                        <FaUser className="w-8 h-8 text-gray-400" />
                      ))}
                  </div>
                );
              })
            )}
          </div>

          {/* Message Input */}
          <div className="mt-3 bg-white rounded-2xl shadow-md flex items-center gap-3">
            <input
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder={
                isSwapCompleted
                  ? "Swap completed — chat disabled"
                  : "Type your message..."
              }
              disabled={isSwapCompleted}
              className={`flex-grow px-4 py-3 rounded-full border shadow-sm focus:outline-none ${
                isSwapCompleted
                  ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                  : "focus:ring-2 focus:ring-green-500"
              }`}
            />
            <button
              onClick={handleSend}
              disabled={isSwapCompleted}
              className={`px-5 py-2 rounded-full text-white font-semibold transition ${
                isSwapCompleted
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 shadow-md"
              }`}
            >
              Send
            </button>
          </div>
        </div>

        {/* Respond Buttons */}
        {!isSwapCompleted && (
          <div className="p-4 flex justify-center gap-4 border-t bg-white">
            {swap.receiverId?._id === user?._id && (
              <>
                <button
                  onClick={() => handleRespond("accept")}
                  className="px-6 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 shadow-md"
                >
                  Accept
                </button>
                <button
                  onClick={() => handleRespond("reject")}
                  className="px-6 py-2 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-md"
                >
                  Reject
                </button>
              </>
            )}
            {swap.senderId?._id === user?._id && (
              <button
                onClick={() => handleRespond("cancel")}
                className="px-6 py-2 rounded-full bg-gray-600 text-white hover:bg-gray-700 shadow-md"
              >
                Cancel
              </button>
            )}
          </div>
        )}

        {/* Review */}
        {swap.status === "completed" && !hasGivenReview && (
          <div className="p-4 flex justify-center bg-gray-50">
            <button
              onClick={() => setShowReview(true)}
              className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 shadow-md"
            >
              Leave a Review
            </button>
          </div>
        )}

        {showReview && (
          <ReviewModal
            swapId={swap._id}
            reviewedUser={
              swap.senderId._id === user._id
                ? swap.receiverId._id
                : swap.senderId._id
            }
            onClose={() => setShowReview(false)}
          />
        )}
      </div>
    </div>
  );
}

export default SwapDetail;
