const crypto = require('crypto');
const bcrypt = require('bcryptjs');

function generateOtp(digits = 6) {
  const min = 10 ** (digits - 1);
  const max = 10 ** digits - 1;
  return String(Math.floor(Math.random() * (max - min + 1) + min));
}

async function hashOtp(otp) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
}

async function verifyHashedOtp(otp, hash) {
  return bcrypt.compare(otp, hash);
}

function generateRandomToken(bytes = 20) {
  return crypto.randomBytes(bytes).toString('hex');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { generateOtp, hashOtp, verifyHashedOtp, generateRandomToken, hashToken };
