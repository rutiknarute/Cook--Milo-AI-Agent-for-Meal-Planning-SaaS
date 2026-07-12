import express from 'express';
import MealPlan from '../../db/models/MealPlan.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

// Get all meal plans for a user
router.get('/:userId', asyncHandler(async (req, res) => {
  const mealplans = await MealPlan.find({ user_id: req.params.userId });
  res.json(mealplans);
}));

// Add a new meal plan or add meal to existing plan
router.post('/', asyncHandler(async (req, res) => {
  const { userId, week, meal, mealplanId } = req.body;

  if (mealplanId) {
    const updatedPlan = await MealPlan.findByIdAndUpdate(
      mealplanId,
      { $push: { meals: meal } },
      { returnDocument: 'after' }
    );

    if (!updatedPlan) {
      return res.status(404).json({ message: 'Meal plan not found' });
    }

    return res.status(201).json(updatedPlan);
  }

  const newMealPlan = await MealPlan.create({ user_id: userId, week, meals: [meal] });
  res.status(201).json(newMealPlan);
}));

// Delete a meal plan
router.delete('/:id', asyncHandler(async (req, res) => {
  const deleted = await MealPlan.findByIdAndDelete(req.params.id);

  if (!deleted) {
    return res.status(404).json({ message: 'Meal plan not found' });
  }

  res.json({ message: 'Meal plan deleted', deletedId: deleted._id });
}));

// Remove a single meal from a meal plan
router.delete('/:id/meals/:mealId', asyncHandler(async (req, res) => {
  const mealplan = await MealPlan.findByIdAndUpdate(
    req.params.id,
    { $pull: { meals: { mealId: parseInt(req.params.mealId) } } },
    { returnDocument: 'after' }
  );

  if (!mealplan) {
    return res.status(404).json({ message: 'Meal plan not found' });
  }

  res.json(mealplan);
}));

export default router;
