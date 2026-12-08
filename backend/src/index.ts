import app from './app';
import { config } from './config/env';
import { logger } from './utils/logger';
import './jobs/export.worker'; // Start the worker

const PORT = config.PORT;

app.listen(PORT, () => {
    logger.info(` Server running on port ${PORT} in ${config.NODE_ENV} mode`);
});
