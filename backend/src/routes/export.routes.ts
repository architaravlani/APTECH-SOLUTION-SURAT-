import { Router } from 'express';
import { exportController } from '../controllers/export.controller';
import { authenticate } from '../middlewares/auth.middleware';

const exportRouter = Router();

exportRouter.use(authenticate);


// For standard listing/checking:
exportRouter.get('/', exportController.getExports.bind(exportController));
exportRouter.get('/:id', exportController.getExportById.bind(exportController));
exportRouter.get('/:id/download', exportController.downloadExport.bind(exportController));


export default exportRouter;
