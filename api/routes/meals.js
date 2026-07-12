import express from 'express';
import fetch from 'node-fetch';

import User from '../../db/models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

// Search for meals
router.get('/search', asyncHandler(async (req, res) => {
  const user = await User.findById(req.headers.user_id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Spoonacular's `diet` param accepts a single value, so only the first preference is applied.
  const diet = user.preferences[0];
  const { query } = req.query;
  const apiKey = process.env.SPOONACULAR_API_KEY;
  const dietParam = diet ? `&diet=${encodeURIComponent(diet)}` : '';
  const url = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${apiKey}&query=${encodeURIComponent(query)}${dietParam}&number=10`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    res.json(data.results);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching meals from Spoonacular API' });
  }
}));

export default router;
