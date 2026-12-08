import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createTaskSchema, updateTaskSchema } from '../utils/validations/task.validation';

const taskRouter = Router();

taskRouter.use(authenticate);

taskRouter.post('/', validate(createTaskSchema), taskController.createTask.bind(taskController));
taskRouter.get('/', taskController.getTasks.bind(taskController));
taskRouter.patch('/:id', validate(updateTaskSchema), taskController.updateTask.bind(taskController));
taskRouter.delete('/:id', taskController.deleteTask.bind(taskController));

export default taskRouter;
