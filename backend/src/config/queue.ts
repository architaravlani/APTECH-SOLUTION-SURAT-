import { Queue } from 'bullmq';
import { redisConfig } from './redis';

export const exportQueue = new Queue('export-queue', {
    connection: redisConfig,
});
