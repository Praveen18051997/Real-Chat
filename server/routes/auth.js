import express from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../store/db.js';
import { JWT_SECRET, authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Register new user
router.post('/register', (req, res) => {
  try {
    const { name, email, password, avatar, bio } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const user = db.createUser({ name, email, password, avatar, bio });
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, avatar: user.avatar, bio: user.bio },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const userRecord = db.getUserByEmail(email);
    if (!userRecord || userRecord.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = db.getUser(userRecord.id);
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, avatar: user.avatar, bio: user.bio },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Demo switch login (1-click fast login for any demo user)
router.post('/switch', (req, res) => {
  try {
    const { userId, userProfile } = req.body;
    let user = db.getUser(userId);
    if (!user && userProfile) {
      user = db.restoreUser(userProfile);
    }
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, avatar: user.avatar, bio: user.bio },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current user profile
router.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

// Get all users directory for contact selection & quick switch
router.get('/users', authMiddleware, (req, res) => {
  try {
    const users = db.getAllUsers();
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
