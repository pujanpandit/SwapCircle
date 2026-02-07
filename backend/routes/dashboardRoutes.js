const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
    res.json({
        message: "welcome to your dashboard",
        user: req.user,
        status: {
            totalPosts: 12,
            totalLikes: 34,
        }
    })
})

module.exports = router;