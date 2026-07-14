import express from 'express';
import fetch from 'node-fetch';

import User from '../../db/models/User.js';
import NutritionEstimate from '../../db/models/NutritionEstimate.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { estimateNutrition, NutritionEstimatorError } from '../services/nutritionEstimator.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 20;
const nutritionRequests = new Map();

router.use(requireAuth);

function normalizeMealName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

function nutritionLookupKey(mealId, mealName) {
  return Number.isInteger(mealId) && mealId > 0
    ? `recipe:${mealId}`
    : `name:${mealName.toLocaleLowerCase('en-US')}`;
}

function serializeEstimate(estimate, cached) {
  return {
    mealId: estimate.mealId,
    mealName: estimate.mealName,
    servingDescription: estimate.servingDescription,
    calories: estimate.calories,
    proteinGrams: estimate.proteinGrams,
    carbsGrams: estimate.carbsGrams,
    fatGrams: estimate.fatGrams,
    fiberGrams: estimate.fiberGrams,
    sugarGrams: estimate.sugarGrams,
    sodiumMg: estimate.sodiumMg,
    confidence: estimate.confidence,
    summary: estimate.summary,
    estimatedAt: estimate.updatedAt,
    cached
  };
}

function isRateLimited(userId) {
  const now = Date.now();
  const recent = (nutritionRequests.get(userId) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  );

  if (recent.length >= RATE_LIMIT_MAX) {
    nutritionRequests.set(userId, recent);
    return true;
  }

  recent.push(now);
  nutritionRequests.set(userId, recent);
  return false;
}

// Search for meals
router.get('/search', asyncHandler(async (req, res) => {
  const user = await User.findById(req.auth.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Spoonacular's `diet` param accepts a single value, so only the first preference is applied.
  const diet = user.preferences[0];
  const query = typeof req.query.query === 'string' ? req.query.query.trim() : '';
  const apiKey = process.env.SPOONACULAR_API_KEY;

  if (!query) {
    return res.status(400).json({ message: 'A search query is required' });
  }
  if (!apiKey) {
    return res.status(503).json({ message: 'Recipe search is not configured yet' });
  }

  const dietParam = diet ? `&diet=${encodeURIComponent(diet)}` : '';
  const url = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${apiKey}&query=${encodeURIComponent(query)}${dietParam}&number=10`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({ message: 'Recipe search is temporarily unavailable' });
    }
    res.json(data.results);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching meals from Spoonacular API' });
  }
}));

// Generate an AI nutrition estimate once, then reuse the saved result for this recipe.
router.post('/nutrition', asyncHandler(async (req, res) => {
  const user = await User.findById(req.auth.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const mealName = normalizeMealName(req.body?.name);
  const numericMealId = Number(req.body?.mealId);
  const mealId = Number.isInteger(numericMealId) && numericMealId > 0 ? numericMealId : undefined;
  const diets = Array.isArray(req.body?.diets)
    ? req.body.diets
        .filter((diet) => typeof diet === 'string')
        .map((diet) => normalizeMealName(diet).slice(0, 40))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  if (!mealName || mealName.length > 160) {
    return res.status(400).json({ message: 'A valid meal name is required' });
  }

  const lookupKey = nutritionLookupKey(mealId, mealName);
  const cachedEstimate = await NutritionEstimate.findOne({ lookupKey });
  if (cachedEstimate) {
    return res.json(serializeEstimate(cachedEstimate, true));
  }

  if (isRateLimited(String(user._id))) {
    return res.status(429).json({ message: 'Too many new nutrition estimates. Please try again in a few minutes.' });
  }

  try {
    const { estimate, model } = await estimateNutrition({ mealName, diets });
    const savedEstimate = await NutritionEstimate.findOneAndUpdate(
      { lookupKey },
      {
        $setOnInsert: {
          lookupKey,
          mealId,
          mealName,
          ...estimate,
          model
        }
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    res.status(201).json(serializeEstimate(savedEstimate, false));
  } catch (error) {
    if (error instanceof NutritionEstimatorError) {
      return res.status(error.status).json({ message: error.message });
    }
    throw error;
  }
}));

export default router;
