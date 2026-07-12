import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './db/connection.js';
import usersRouter from './api/routes/users.js';
import mealplansRouter from './api/routes/mealplans.js';
import mealsRouter from './api/routes/meals.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.use('/api/users', usersRouter);
app.use('/api/mealplans', mealplansRouter);
app.use('/api/meals', mealsRouter);

// Serve the built frontend (frontend/dist) when it exists, e.g. in production.
// In local dev, the frontend runs on its own Vite dev server instead.
const frontendDist = path.join(__dirname, 'frontend', 'dist');
if (fs.existsSync(path.join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id format' });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: 'That value is already taken' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

try {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
} catch (error) {
  console.error('Failed to start server:', error.message);
  process.exit(1);
}
