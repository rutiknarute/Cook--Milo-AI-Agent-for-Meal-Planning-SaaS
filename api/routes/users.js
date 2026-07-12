import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../../db/models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();
const SALT_ROUNDS = 10;

// Register a new user
router.post('/register', asyncHandler(async (req, res) => {
  const { username, password, preferences } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const existingUser = await User.findOne({ username });
  if (existingUser) {
    return res.status(400).json({ message: 'Username already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const newUser = await User.create({ username, password: hashedPassword, preferences });

  res.status(201).json({ _id: newUser._id, username: newUser.username, preferences: newUser.preferences });
}));

// Login a user
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({ message: 'Login successful', userId: user._id });
}));

// Get user info by id
router.get('/:id', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(user);
}));

// Update user preferences
router.put('/:id/preferences', asyncHandler(async (req, res) => {
  const { preferences } = req.body;
  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    { preferences },
    { returnDocument: 'after' }
  ).select('-password');

  if (!updatedUser) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(updatedUser);
}));

export default router;
