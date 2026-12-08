import { Router } from 'express';
import { projectController } from '../controllers/project.controller';
import { exportController } from '../controllers/export.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createProjectSchema } from '../utils/validations/project.validation';

const projectRouter = Router();

projectRouter.use(authenticate); // Protect all routes

projectRouter.post('/', validate(createProjectSchema), projectController.createProject.bind(projectController));
projectRouter.get('/', projectController.getProjects.bind(projectController));
projectRouter.get('/:id', projectController.getProjectById.bind(projectController));
projectRouter.post('/:id/export', exportController.triggerExport.bind(exportController));

export default projectRouter;
