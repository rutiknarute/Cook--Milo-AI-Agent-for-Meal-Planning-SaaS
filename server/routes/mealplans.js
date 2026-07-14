import express from 'express';
import { randomUUID } from 'node:crypto';
import MealPlan from '../../db/models/MealPlan.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireSelf } from '../middleware/requireAuth.js';

const router = express.Router();
const MEAL_TYPES = new Set(['breakfast', 'lunch', 'dinner']);

router.use(requireAuth);

// Get all meal plans for a user
router.get('/:userId', requireSelf, asyncHandler(async (req, res) => {
  const mealplans = await MealPlan.find({ user_id: req.params.userId });
  res.json(mealplans);
}));

// Add a new meal plan or add meal to existing plan
router.post('/', asyncHandler(async (req, res) => {
  const { userId, week, meal, mealplanId } = req.body;

  if (!userId || !week || !meal) {
    return res.status(400).json({ message: 'userId, week, and meal are required' });
  }
  if (String(userId) !== String(req.auth.userId)) {
    return res.status(403).json({ message: 'You cannot edit another account' });
  }

  const mealType = meal.mealType ?? 'dinner';
  if (!MEAL_TYPES.has(mealType)) {
    return res.status(400).json({ message: 'mealType must be breakfast, lunch, or dinner' });
  }

  const mealEntry = {
    ...meal,
    entryId: randomUUID(),
    mealType
  };

  if (mealplanId) {
    const updatedPlan = await MealPlan.findOneAndUpdate(
      { _id: mealplanId, user_id: req.auth.userId },
      { $push: { meals: mealEntry } },
      { returnDocument: 'after' }
    );

    if (!updatedPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    return res.status(201).json(updatedPlan);
  }

  const newMealPlan = await MealPlan.create({ user_id: userId, week, meals: [mealEntry] });
  res.status(201).json(newMealPlan);
}));

// Delete a meal plan
router.delete('/:id', asyncHandler(async (req, res) => {
  const deleted = await MealPlan.findOneAndDelete({ _id: req.params.id, user_id: req.auth.userId });

  if (!deleted) {
    return res.status(404).json({ message: 'Meal plan not found' });
  }

  res.json({ message: 'Meal plan deleted', deletedId: deleted._id });
}));

// Remove one saved meal entry without affecting the same recipe in another slot.
router.delete('/:id/meals/by-entry/:entryId', asyncHandler(async (req, res) => {
  const mealplan = await MealPlan.findOneAndUpdate(
    { _id: req.params.id, user_id: req.auth.userId },
    { $pull: { meals: { entryId: req.params.entryId } } },
    { returnDocument: 'after' }
  );

  if (!mealplan) {
    return res.status(404).json({ message: 'Meal plan not found' });
  }

  res.json(mealplan);
}));

// Remove a single meal from a meal plan
router.delete('/:id/meals/:mealId', asyncHandler(async (req, res) => {
  const mealplan = await MealPlan.findOneAndUpdate(
    { _id: req.params.id, user_id: req.auth.userId },
    { $pull: { meals: { mealId: parseInt(req.params.mealId) } } },
    { returnDocument: 'after' }
  );

  if (!mealplan) {
    return res.status(404).json({ message: 'Meal plan not found' });
  }

  res.json(mealplan);
}));

export default router;
