const express = require('express');
const bcrypt = require('bcryptjs');
const { users, createUser } = require('../db');
const { signToken } = require('../middleware/auth');

const router = express.Router();

const publicUser = (u) => ({ id: u.id, username: u.username, name: u.name });

// POST /api/auth/register  { username, name, password }
router.post('/register', (req, res) => {
  const { username, name, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Username and password are required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  if (users.some((u) => u.username === username.toLowerCase())) {
    return res.status(409).json({ error: 'That username is taken' });
  }
  const user = createUser({ username: username.toLowerCase(), name, password });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/login  { username, password }
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = users.find((u) => u.username === String(username || '').toLowerCase());
  if (!user || !bcrypt.compareSync(String(password || ''), user.passwordHash)) {
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

module.exports = router;
