import { Router } from 'express';
import { register, login, getProfile, updateProfile } from '../controllers/auth.controller';
import { protect } from '../middleware/auth';

export const authRouter = Router();

// 公开路由
authRouter.post('/register', register);
authRouter.post('/login', login);

// 需要认证的路由
authRouter.get('/profile', protect, getProfile);
authRouter.put('/profile', protect, updateProfile);
