import { Router } from 'express';
import { 
  getUserOrders, 
  getUserOrder,
  createOrder,
  cancelOrder,
  confirmDelivery 
} from '../controllers/order.controller';
import { protect } from '../middleware/auth';

export const orderRouter = Router();

// 所有路由都需要认证
orderRouter.use(protect);

// 获取用户订单列表
orderRouter.get('/', getUserOrders);

// 创建订单
orderRouter.post('/', createOrder);

// 获取订单详情
orderRouter.get('/:id', getUserOrder);

// 取消订单
orderRouter.put('/:id/cancel', cancelOrder);

// 确认收货
orderRouter.put('/:id/confirm', confirmDelivery);
