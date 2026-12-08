import { Router } from 'express';
import { getAllUsers } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';

const userRouter = Router();

userRouter.get('/', authenticate, getAllUsers);

export default userRouter;
