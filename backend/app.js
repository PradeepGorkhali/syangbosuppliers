import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import { connectDatabase } from './config/db.js';
import { setSocketIo } from './utils/notify.js';
import { setProductSocketIo } from './controllers/productController.js';
import apiRoutes from './routes/index.js';

dotenv.config();

export function createBackendServer() {
  connectDatabase();

  const app = express();
  const httpServer = createServer(app);
  const allowedOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
  const corsOrigin = (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, origin || true);
      return;
    }
    callback(new Error(`Origin not allowed: ${origin}`));
  };
  const io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
    }
  });

  setSocketIo(io);
  setProductSocketIo(io);

  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  app.use('/api', apiRoutes);

  return { app, httpServer, io };
}
