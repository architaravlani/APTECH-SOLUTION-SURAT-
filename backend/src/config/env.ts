import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

// Load .env
dotenv.config(); // Try default
dotenv.config({ path: path.resolve(__dirname, '../../../.env') }); // Try root

console.log('Environment Variables Loaded:', {
    DATABASE_URL: process.env.DATABASE_URL ? 'Set' : 'Not Set',
    REDIS_HOST: process.env.REDIS_HOST,
    JWT_SECRET: process.env.JWT_SECRET ? 'Set' : 'Not Set',
});

const envSchema = z.object({
    PORT: z.string().default('3000').transform((val) => parseInt(val, 10)),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    DATABASE_URL: z.string(),
    REDIS_HOST: z.string().default('localhost'),
    REDIS_PORT: z.string().default('6379').transform((val) => parseInt(val, 10)),
    REDIS_PASSWORD: z.string().optional(),
    JWT_SECRET: z.string().min(10),
    JWT_EXPIRES_IN: z.string().default('7d'),
    FRONTEND_URL: z.string().url().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error(' Invalid environment variables:', JSON.stringify(parsed.error.format(), null, 2));
    process.exit(1);
}

export const config = parsed.data;
