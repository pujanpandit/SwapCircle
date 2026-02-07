const dotenv = require('dotenv');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const rateLimit = require('express-rate-limit');

dotenv.config();

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

app.use("/uploads", express.static("uploads"));


const forgotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: 'Too many requests, try again later.' },
});

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const userRoutes = require('./routes/userRoutes');
const itemsRoutes = require('./routes/itemsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const swapRoutes = require('./routes/swapRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');


app.use("/api/auth/forgot-password", forgotLimiter);
app.use("/api/auth/verify-otp", forgotLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/user", userRoutes);
app.use("/api/items", itemsRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/swaps", swapRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);


const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log("MongoDB Connected");
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch(err => console.log("MongoDB Error:", err));
