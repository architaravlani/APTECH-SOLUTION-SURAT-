import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { registerSchema, loginSchema } from '../utils/validations/auth.validation';

const authRouter = Router();

authRouter.post('/register', validate(registerSchema), authController.register.bind(authController));
authRouter.post('/login', validate(loginSchema), authController.login.bind(authController));

export default authRouter;
