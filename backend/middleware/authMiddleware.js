const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: "Please login to continue" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) return res.status(401).json({ message: "Please login to continue" });

    next();
  } catch (error) {
    // console.error("JWT verification failed:", error.message);
    return res.status(401).json({ message: "Please login to continue" });
  }
};

module.exports = authMiddleware;
