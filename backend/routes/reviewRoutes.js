const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, async (req, res) => {
    const { swapId, reviewedUser, rating, comment } = req.body;

    if (!swapId || !reviewedUser || !rating) {
        return res.status(400).json({ message: "swapId, reviewedUser and rating are required" });
    }

    try {
        const review = await Review.create({
            swapId,
            reviewer: req.user._id,
            reviewedUser,
            rating,
            comment: comment || "",
        });

        res.status(201).json({ message: "Review submitted successfully", review });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

router.get("/:userId", async (req, res) => {
  try {
    const reviews = await Review.find({ reviewedUser: req.params.userId })
      .populate("reviewer", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching reviews" });
  }
});

module.exports = router;
