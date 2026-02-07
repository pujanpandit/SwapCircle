const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { generateOtp, hashOtp, verifyHashedOtp, generateRandomToken, hashToken } = require('../utils/otp');
const { sendOtpEmail } = require('../utils/mailer');

const OTP_EXPIRY_MIN = parseInt(process.env.OTP_EXPIRY_MIN) || 10;
const RESET_TOKEN_EXPIRY_MIN = parseInt(process.env.RESET_TOKEN_EXPIRY_MIN) || 15;

// registration
exports.register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" })

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name, email, password: hashedPassword
    });

    await newUser.save();

    res.json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

//Login

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (user.blocked) {
      return res.status(403).json({ message: "Your account has been blocked by admin" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required' });

    const user = await User.findOne({ email });

    // Security: do not reveal whether user exists
    if (!user) return res.status(200).json({ message: 'If that email exists, an OTP has been sent.' });

    const otp = generateOtp(6);
    const otpHash = await hashOtp(otp);
    const expiry = new Date(Date.now() + OTP_EXPIRY_MIN * 60 * 1000);

    user.resetOtpHash = otpHash;
    user.resetOtpExpiry = expiry;
    user.resetOtpAttempts = 0;
    await user.save();

    // Send OTP email
    await sendOtpEmail(email, otp);

    return res.status(200).json({ message: 'If that email exists, an OTP has been sent.' });
  } catch (err) {
    console.error('forgotPassword error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};



// verifyOtp
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP required' });

    const user = await User.findOne({ email });
    if (!user || !user.resetOtpHash) return res.status(400).json({ message: 'Invalid OTP or email' });

    if (user.resetOtpExpiry && user.resetOtpExpiry < new Date()) return res.status(400).json({ message: 'OTP expired' });
    if ((user.resetOtpAttempts || 0) >= 5) return res.status(429).json({ message: 'Too many attempts. Try again later.' });

    const ok = await verifyHashedOtp(otp, user.resetOtpHash);
    if (!ok) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    const resetToken = generateRandomToken(20);
    const resetTokenHash = hashToken(resetToken);
    const resetTokenExpiry = new Date(Date.now() + RESET_TOKEN_EXPIRY_MIN * 60 * 1000);

    user.resetOtpHash = undefined;
    user.resetOtpExpiry = undefined;
    user.resetOtpAttempts = 0;
    user.resetTokenHash = resetTokenHash;
    user.resetTokenExpiry = resetTokenExpiry;
    await user.save();

    return res.status(200).json({ resetToken, message: 'OTP verified' });
  } catch (err) {
    console.error('verifyOtp error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};


// 3) resetPassword - update password using resetToken
exports.resetPassword = async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    if (!email || !resetToken || !newPassword) return res.status(400).json({ message: 'Missing fields' });

    const resetTokenHash = hashToken(resetToken);
    const user = await User.findOne({
      email,
      resetTokenHash,
      resetTokenExpiry: { $gt: new Date() }
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    user.resetTokenHash = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('resetPassword error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
