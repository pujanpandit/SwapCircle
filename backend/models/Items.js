const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    name: {
        type: String, required: true
    },
    description: {
        type: String, required: true
    },
    category: {
        type: String, required: true
    },
    image: {
        type: String, required: true
    },

    condition: {
        type: String,
        enum: ["New", "Like New", "Good", "Fair", "Poor"],
        default: "Good",
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    status: {
        type: String, default: "available"
    },
    
    isAvailable: {
        type: Boolean, default: true
    },
},
    { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);