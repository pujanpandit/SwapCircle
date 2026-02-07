const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Item = require("../models/Items");
const Swap = require("../models/Swap");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Get all users
router.get("/users", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalItems = await Item.countDocuments();
    const totalSwaps = await Swap.countDocuments();

    res.json({ totalUsers, totalItems, totalSwaps });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.patch("/users/:id/block", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.blocked = !user.blocked;
    await user.save();

    res.json({ message: user.blocked ? "User blocked" : "User unblocked" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete user
router.delete("/users/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

// Get all items
router.get("/items", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const items = await Item.find().populate("owner", "name email");
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

// Delete item
router.delete("/items/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

// View all swaps
router.get("/swaps", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const swaps = await Swap.find()
      .populate("senderId", "name email")
      .populate("receiverId", "name email")
      .populate("senderItemId", "name category owner")
      .populate("receiverItemId", "name category owner");


    res.json(swaps);
  } catch (err) {
    console.error("Error fetching swaps:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});



module.exports = router;
