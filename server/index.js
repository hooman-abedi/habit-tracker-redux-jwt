const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const habitRoutes = require('./routes/habits');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes); // public: register + login hand out tokens
app.use('/api/habits', habitRoutes); // protected: needs a valid JWT

const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`🦸 Habit Hero API running on http://localhost:${PORT}`);
  console.log('   Demo login -> username: demo   password: habit123');
});
