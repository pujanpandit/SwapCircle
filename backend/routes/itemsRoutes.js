const express = require("express");
const multer = require("multer");
const Item = require("../models/Items");
const Swap = require("../models/Swap");
const Category = require("../models/Category");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { name, description, category, condition } = req.body;
    const userId = req.user._id;

    if (!name || !description || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const normalized = category.trim().toLowerCase();
    let categoryDoc = await Category.findOne({
      name: { $regex: `^${normalized}$`, $options: "i" },
    });
    if (!categoryDoc) {
      categoryDoc = await Category.create({ name: normalized });
    }

    const newItem = new Item({
      name,
      description,
      category: categoryDoc.name,
      condition,
      image: req.file ? req.file.buffer.toString("base64") : null,
      owner: userId,
    });

    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    console.error("Create item error:", err);
    res.status(500).json({ message: "Server error while creating item" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { search, category } = req.query;
    const query = {};

    const completedSwaps = await Swap.find({ status: "completed" }).lean();

    const completedItemIds = completedSwaps
      .flatMap((swap) => [swap.senderItemId, swap.receiverItemId])
      .filter((id) => id && typeof id === "object" && id.toString)
      .map((id) => id.toString());

    if (completedItemIds.length > 0) {
      query._id = { $nin: completedItemIds };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "All") {
      query.category = category.toLowerCase();
    }

    const items = await Item.find(query)
      .sort({ createdAt: -1 })
      .populate("owner", "name email points badge level");

    res.json(items);
  } catch (err) {
    console.error("Error fetching items:", err);
    res.status(500).json({ message: "Server error fetching items" });
  }
});


router.get("/my-items", authMiddleware, async (req, res) => {
  try {
    const allItems = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 });

    const completedSwaps = await Swap.find({ status: "completed" });
    const completedItemIds = completedSwaps
      .flatMap((swap) => [swap.senderItemId, swap.receiverItemId])
      .map((id) => id.toString());

    const availableItems = allItems.filter(
      (item) => !completedItemIds.includes(item._id.toString())
    );

    res.json(availableItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error" });
  }
});

router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const updatedData = {
      name: req.body.name,
      description: req.body.description,
      category: req.body.category ? req.body.category.trim().toLowerCase() : undefined,
      condition: req.body.condition,
    };

    if (req.file) {
      updatedData.image = req.file.buffer.toString("base64");
    }

    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true }
    );

    res.json(updatedItem);
  } catch (error) {
    console.error("Error updating item:", error);
    res.status(500).json({ message: "server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      "owner",
      "name bio badge points profilePic"
    );
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "server error" });
  }
});

router.get("/categories", async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching categories" });
  }
});

router.post("/categories", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Category name required" });

    const normalized = name.trim().toLowerCase();
    const exists = await Category.findOne({
      name: { $regex: `^${normalized}$`, $options: "i" },
    });

    if (exists) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const newCategory = await Category.create({ name: normalized });
    res.status(201).json(newCategory);
  } catch (error) {
    console.error("Add category error:", error);
    res.status(500).json({ message: "Server error adding category" });
  }
});

module.exports = router;
