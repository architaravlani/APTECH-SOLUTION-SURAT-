import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';

// Configuration
import { config } from './config/env';

// Middlewares
import { requestLogger } from './middlewares/requestLogger.middleware';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.middleware';

// Routes
import authRoutes from './routes/auth.routes';
import projectRoutes from './routes/project.routes';
import taskRoutes from './routes/task.routes';
import exportRoutes from './routes/export.routes';
import userRoutes from './routes/user.routes';

const app: Application = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================
app.use(helmet({
    contentSecurityPolicy: config.NODE_ENV === 'production',
    crossOriginEmbedderPolicy: config.NODE_ENV === 'production',
}));

// ============================================
// CORS CONFIGURATION
// ============================================
const allowedOrigins = [config.FRONTEND_URL];
if (config.NODE_ENV === 'development') {
    allowedOrigins.push('http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000');
}

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ============================================
// BODY PARSING
// ============================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================
// STATIC FILES
// ============================================
app.use('/exports', express.static(path.join(__dirname, '../exports')));

// ============================================
// REQUEST LOGGING
// ============================================
if (config.NODE_ENV !== 'test') {
    app.use(requestLogger);
}

// ============================================
// TRUST PROXY
// ============================================
app.set('trust proxy', 1);

// ============================================
// HEALTH CHECK
// ============================================
app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        data: {
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: config.NODE_ENV,
        },
    });
});

// ============================================
// API ROUTES
// ============================================
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/exports', exportRoutes);
app.use('/api/users', userRoutes);

// ============================================
// ERROR HANDLERS
// ============================================
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
