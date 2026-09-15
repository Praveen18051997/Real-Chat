import jwt from 'jsonwebtoken';
import { db } from '../store/db.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'chat-app-jwt-secret-key-2024';

export const authMiddleware = (req, res, next) => {
  // Support both Authorization header and x-user-id for quick switching
  const authHeader = req.headers.authorization;
  const directUserId = req.headers['x-user-id'];

  if (directUserId) {
    const user = db.getUser(directUserId);
    if (user) {
      req.user = user;
      return next();
    }
  }

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      let user = db.getUser(decoded.id);
      if (!user && decoded.id) {
        user = db.restoreUser({
          id: decoded.id,
          email: decoded.email,
          name: decoded.name,
          avatar: decoded.avatar,
          bio: decoded.bio
        });
      }
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }
      req.user = user;
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  return res.status(401).json({ error: 'Authentication required' });
};
