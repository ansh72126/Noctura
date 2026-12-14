import express from 'express';
import { createServer } from 'http';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

import { connectDB } from './db.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import userRoutes from './routes/userRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import { attachSocket } from './socket.js';

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const app = express();
const PORT = process.env.PORT || 5000;
const LOCAL_URL = `http://localhost:${PORT}`;

const allowedOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);

app.set('trust proxy', 1);

app.use(
    cors({
        origin: (origin, callback) => {
            if (
                !origin ||
                /^http:\/\/localhost:\d+$/.test(origin) ||
                allowedOrigins.includes(origin)
            ) {
                return callback(null, true);
            }
            return callback(new Error('Not allowed by CORS'));
        },
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

app.get('/', (_req, res) => {
    res.send('API is running...');
});

// Used by the uptime pinger. 503 if the DB is down so you get alerted.
app.get('/health', (_req, res) => {
    const dbUp = mongoose.connection.readyState === 1;
    res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'db_down' });
});

app.use((err, _req, res, _next) => {
    console.error(err.message);
    const status = err.message === 'Not allowed by CORS' ? 403 : 500;
    res.status(status).json({ message: err.message || 'Server error' });
});

const httpServer = createServer(app);
attachSocket(httpServer);

httpServer.listen(PORT, () => {
    console.log(`Server started at ${LOCAL_URL}`);
    connectDB();
});

// Render sends SIGTERM on deploy/restart
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down');
    httpServer.close(() => {
        mongoose.connection.close(false).finally(() => process.exit(0));
    });
});

process.on('unhandledRejection', (e) => console.error('Unhandled:', e));
process.on('uncaughtException', (e) => console.error('Uncaught:', e));