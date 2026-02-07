const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String, required: true
    },
    email: {
        type: String, required: true, unique: true
    },
    password: {
        type: String, required: true
    },
    resetOtpHash: {
        type: String
    },
    resetOtpExpiry: {
        type: Date
    },
    resetOtpAttempts: {
        type: Number, default: 0
    },

    resetTokenHash: {
        type: String
    },
    resetTokenExpiry: {
        type: Date
    },

    profilePic: {
        type: String, default: ""
    },
    bio: {
        type: String, default: ""
    },

    mobile: {
        type: String, default: ""
    },
    points: {
        type: Number,
        default: 0,
    },
    badge: {
        type: String,
        default: "Beginner"
    },
    role: {
        type: String, enum: ["user", "admin"], default: "user"
    },

    blocked: { type: Boolean, default: false },

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);