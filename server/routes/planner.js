import express from 'express';
import { randomUUID } from 'node:crypto';
import MealPlan from '../../db/models/MealPlan.js';
import User from '../../db/models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { generateMealPlan, PlanGeneratorError } from '../services/mealPlanGenerator.js';
import { hasPlusAccess, isPlannerPlusAvailable } from '../services/userAccess.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();
const DAYS = new Set(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
const MEAL_TYPES = new Set(['breakfast', 'lunch', 'dinner']);

router.use(requireAuth);

async function requirePlus(userId, res) {
  if (!isPlannerPlusAvailable()) {
    res.status(503).json({ message: 'Custom meals and the AI planner are coming soon.' });
    return null;
  }
  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return null;
  }
  if (!hasPlusAccess(user)) {
    res.status(403).json({ message: 'Planner Plus is required for AI and custom meals' });
    return null;
  }
  return user;
}

function safeText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function normalizeIngredients(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((ingredient) => typeof ingredient === 'string')
    .map((ingredient) => ingredient.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 12);
}

function validateSlot(day, mealType) {
  return DAYS.has(day) && MEAL_TYPES.has(mealType);
}

async function appendMeals(userId, week, meals) {
  let plan = await MealPlan.findOne({ user_id: userId, week });
  if (!plan) plan = new MealPlan({ user_id: userId, week, meals: [] });
  plan.meals.push(...meals);
  return plan.save();
}

router.post('/generate', asyncHandler(async (req, res) => {
  const user = await requirePlus(req.auth.userId, res);
  if (!user) return;

  const request = safeText(req.body?.request, 800);
  const diets = Array.isArray(req.body?.diets)
    ? req.body.diets.map((diet) => safeText(diet, 40)).filter(Boolean).slice(0, 12)
    : [];
  if (request.length < 10) {
    return res.status(400).json({ message: 'Tell the planner a little more about what you need' });
  }

  try {
    const result = await generateMealPlan({ request, diets });
    res.json(result);
  } catch (error) {
    if (error instanceof PlanGeneratorError) {
      return res.status(error.status).json({ message: error.message });
    }
    throw error;
  }
}));

router.post('/approve', asyncHandler(async (req, res) => {
  const user = await requirePlus(req.auth.userId, res);
  if (!user) return;

  const requestedMeals = Array.isArray(req.body?.meals) ? req.body.meals.slice(0, 21) : [];
  if (!requestedMeals.length) return res.status(400).json({ message: 'Select at least one meal to approve' });

  const seed = Date.now() * 100;
  const meals = requestedMeals.map((meal, index) => {
    const day = safeText(meal.day, 12);
    const mealType = safeText(meal.mealType, 12).toLowerCase();
    const name = safeText(meal.name, 120);
    if (!validateSlot(day, mealType) || !name) {
      const error = new Error('The approved plan contains an invalid meal');
      error.status = 400;
      throw error;
    }
    const calories = Number(meal.estimatedCalories);
    return {
      entryId: randomUUID(),
      mealId: -(seed + index),
      name,
      day,
      mealType,
      source: 'ai',
      image: '',
      diets: Array.isArray(meal.diets) ? meal.diets.slice(0, 12) : [],
      description: safeText(meal.description, 500),
      ingredients: normalizeIngredients(meal.ingredients),
      estimatedCalories: Number.isFinite(calories) ? Math.round(calories) : undefined
    };
  });

  const plan = await appendMeals(user._id, Number(req.body?.week) || 1, meals);
  res.status(201).json(plan);
}));

router.post('/custom-meal', asyncHandler(async (req, res) => {
  const user = await requirePlus(req.auth.userId, res);
  if (!user) return;

  const meal = req.body?.meal ?? {};
  const day = safeText(meal.day, 12);
  const mealType = safeText(meal.mealType, 12).toLowerCase();
  const name = safeText(meal.name, 120);
  if (!name || !validateSlot(day, mealType)) {
    return res.status(400).json({ message: 'Meal name, day, and meal time are required' });
  }

  const calories = Number(meal.estimatedCalories);
  const entry = {
    entryId: randomUUID(),
    mealId: -Date.now(),
    name,
    day,
    mealType,
    source: 'custom',
    image: '',
    diets: Array.isArray(meal.diets) ? meal.diets.slice(0, 12) : [],
    description: safeText(meal.description, 500),
    ingredients: normalizeIngredients(meal.ingredients),
    estimatedCalories: Number.isFinite(calories) && calories > 0 ? Math.round(calories) : undefined
  };

  const plan = await appendMeals(user._id, Number(req.body?.week) || 1, [entry]);
  res.status(201).json(plan);
}));

export default router;
