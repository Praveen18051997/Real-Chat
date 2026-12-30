import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import conversationRoutes from './routes/conversations.js';
import messageRoutes from './routes/messages.js';
import uploadRoutes from './routes/upload.js';
import searchRoutes from './routes/search.js';
import { createAiRouter } from './routes/ai.js';
import { setupSocketHandlers } from './socket/handlers.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Setup Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE']
  },
  pingTimeout: 30000,
  pingInterval: 10000
});

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Socket.IO HTTP polling handler for serverless environments (Vercel)
app.all('/socket.io*', (req, res) => {
  io.engine.handleRequest(req, res);
});

// Static files for uploads
const uploadDir = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME ? '/tmp' : path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadDir));

// Health check (unauthenticated)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// REST Routes
app.use('/api/auth', authRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api', messageRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/ai', createAiRouter(io));

// Initialize WebSocket handlers
setupSocketHandlers(io);

// Start server
if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`🚀 Chat Server running on http://localhost:${PORT}`);
    console.log(`🔌 WebSocket server active`);
  });
}

export default app;
