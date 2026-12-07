// In-memory "database". Data resets every time the server restarts,
// which keeps the demo simple (no database to install).
const bcrypt = require('bcryptjs');

let nextUserId = 1;
let nextHabitId = 1;

const users = [];
const habits = [];

function createUser({ username, name, password }) {
  const user = {
    id: nextUserId++,
    username,
    name: name || username,
    passwordHash: bcrypt.hashSync(password, 10), // never store plain-text passwords
  };
  users.push(user);
  return user;
}

function createHabit(userId, { name, emoji, color }) {
  const habit = {
    id: nextHabitId++,
    userId,
    name,
    emoji: emoji || '✨',
    color: color || '#ff6b6b',
    completedDates: [], // "YYYY-MM-DD" strings
    createdAt: new Date().toISOString(),
  };
  habits.push(habit);
  return habit;
}

// ---- Seed a demo account so the app has something to show right away ----
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  // local date (same format the React app uses), not UTC
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const demo = createUser({ username: 'demo', name: 'Demo Hero', password: 'habit123' });
createHabit(demo.id, { name: 'Drink 8 glasses of water', emoji: '💧', color: '#4dabf7' }).completedDates =
  [1, 2, 3, 4, 5].map(daysAgo);
createHabit(demo.id, { name: 'Read 20 pages', emoji: '📚', color: '#9775fa' }).completedDates =
  [0, 1, 2, 4].map(daysAgo);
createHabit(demo.id, { name: 'Go for a walk', emoji: '🚶', color: '#51cf66' }).completedDates =
  [0, 2, 3, 6].map(daysAgo);

module.exports = { users, habits, createUser, createHabit };
