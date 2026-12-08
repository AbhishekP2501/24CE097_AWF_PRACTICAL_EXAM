const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({ success: false, message: 'password is required' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: typeof name === 'string' ? name.trim() : name,
    email: typeof email === 'string' ? email.trim().toLowerCase() : email,
    password: hashedPassword,
    phone,
    role: 'patient'
  });

  return res.status(201).json({
    success: true,
    message: 'Patient registered',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role
    }
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'email and password are required' });
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect' });
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return res.json({
    success: true,
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

module.exports = { register, login };
