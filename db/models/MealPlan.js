import mongoose from 'mongoose';

const mealSchema = new mongoose.Schema(
  {
    mealId: { type: Number, required: true },
    name: { type: String, required: true },
    diets: { type: [String], default: [] },
    image: String,
    day: String
  },
  { _id: false }
);

const mealPlanSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  week: { type: Number, required: true },
  meals: { type: [mealSchema], default: [] }
});

const MealPlan = mongoose.model('MealPlan', mealPlanSchema);

export default MealPlan;
