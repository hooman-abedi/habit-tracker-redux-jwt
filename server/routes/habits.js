// All habit routes are protected: requireAuth runs before each one,
// and every query is filtered by req.user.sub (the user id from the token),
// so users can only ever see and change their own habits.
const express = require('express');
const { habits, createHabit } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const findOwnHabit = (req) => habits.find((h) => h.id === Number(req.params.id) && h.userId === req.user.sub);

// GET /api/habits
router.get('/', (req, res) => {
  res.json(habits.filter((h) => h.userId === req.user.sub));
});

// POST /api/habits  { name, emoji, color }
router.post('/', (req, res) => {
  const { name, emoji, color } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Habit name is required' });
  res.status(201).json(createHabit(req.user.sub, { name: name.trim(), emoji, color }));
});

// PATCH /api/habits/:id/toggle  { date: "YYYY-MM-DD" }
router.patch('/:id/toggle', (req, res) => {
  const habit = findOwnHabit(req);
  if (!habit) return res.status(404).json({ error: 'Habit not found' });
  const { date } = req.body || {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return res.status(400).json({ error: 'date must be YYYY-MM-DD' });

  habit.completedDates = habit.completedDates.includes(date)
    ? habit.completedDates.filter((d) => d !== date)
    : [...habit.completedDates, date];
  res.json(habit);
});

// DELETE /api/habits/:id
router.delete('/:id', (req, res) => {
  const habit = findOwnHabit(req);
  if (!habit) return res.status(404).json({ error: 'Habit not found' });
  habits.splice(habits.indexOf(habit), 1);
  res.json({ id: habit.id });
});

module.exports = router;
