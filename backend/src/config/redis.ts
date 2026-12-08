import { Redis } from 'ioredis';
import { config } from './env';
import { logger } from '../utils/logger';

export const redisConfig = {
    host: config.REDIS_HOST,
    port: config.REDIS_PORT,
    password: config.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null, // Required for BullMQ
    connectTimeout: 5000, // Fail fast
    // Enable TLS for Upstash (detected by domain or simply enabled safely)
    ...(config.REDIS_HOST.includes('upstash') && { tls: {} }),
};

export const redis = new Redis(redisConfig);

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error', (err) => logger.error(`Redis error: ${err.message}`));
