const express = require('express');
const Category = require('../models/Category');

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const categories = await Category.find();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: "server error" });
    }
});

router.post("/", async (req, res) => {
    try {
        const { name } = req.body;

        let exists = await Category.findOne({ name });
        if (exists) return res.status(400).json({ message: "category already exists" });

        const category = new Category({ name });
        await category.save();
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: "server error" });
    }
})

module.exports = router;