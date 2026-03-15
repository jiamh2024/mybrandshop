import { Router } from 'express';
import { 
  createReturn,
  getReturns,
  getReturn,
  cancelReturn,
  shipReturn 
} from '../controllers/return.controller';
import { protect } from '../middleware/auth';

export const returnRouter = Router();

// 所有路由都需要认证
returnRouter.use(protect);

// 创建退货申请
returnRouter.post('/', createReturn);

// 获取退货列表
returnRouter.get('/', getReturns);

// 获取退货详情
returnRouter.get('/:id', getReturn);

// 取消退货申请
returnRouter.put('/:id/cancel', cancelReturn);

// 填写退货物流
returnRouter.put('/:id/ship', shipReturn);
