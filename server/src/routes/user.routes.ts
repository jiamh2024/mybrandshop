import { Router } from 'express';
import { 
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress 
} from '../controllers/user.controller';
import { protect } from '../middleware/auth';

export const userRouter = Router();

// 所有路由都需要认证
userRouter.use(protect);

// 更新用户信息
userRouter.put('/profile', updateProfile);

// 地址管理
userRouter.post('/addresses', addAddress);
userRouter.put('/addresses/:id', updateAddress);
userRouter.delete('/addresses/:id', deleteAddress);
userRouter.put('/addresses/:id/default', setDefaultAddress);
