const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');
const upload = require('../middleware/upload');
const updateMe = require('../controllers/userController');

const router = express.Router();

router.put("/me", authMiddleware, upload.single("profilePic"), async (req, res) => {
  try {
    const { name, email, bio, mobile } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = name || user.name;
    user.email = email || user.email;
    user.bio = bio || user.bio;
    user.mobile = mobile || user.mobile;

    if (req.file) {
      user.profilePic = `/uploads/${req.file.filename}`;
    }

    await user.save();
    res.json({ message: "Profile updated", user });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

    

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/leaderboard", async (req, res) => {
  try {
    const topUsers = await User.find()
      .sort({ points: -1 })
      .limit(3)
      .select("name points badge");
    res.json(topUsers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/me", authMiddleware, upload.single('profilePic'), async(req, res) => {
    try {
        const {name, email} = req.body;

        const user = await User.findById(req.user._id);
        if(!user) return res.status(404).json({message: "user not found"});

        user.name = name || user.name;
        user.email = email || user.email;

        if(req.file) {
            user.profilePic = `/uploads/${req.file.filename}`;
        }
        await user.save();
        res.json({ message: "Profile updated", user});
    } catch (error) {
        res.status(500).json({message: "server error"});
    }
})

module.exports = router;