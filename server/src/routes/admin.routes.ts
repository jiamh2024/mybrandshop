import { Router } from 'express';
import { protect, admin } from '../middleware/auth';
import { 
  getDashboardStats,
  getProductList,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getOrderList,
  getOrder,
  updateOrderStatus,
  shipOrder,
  getReturnList,
  getReturn,
  reviewReturn,
  confirmReturnReceive,
  processReturnRefund 
} from '../controllers/admin.controller';

export const adminRouter = Router();

// 所有路由都需要管理员权限
adminRouter.use(protect);
adminRouter.use(admin);

// 仪表盘统计
adminRouter.get('/dashboard', getDashboardStats);

// 产品管理
adminRouter.get('/products', getProductList);
adminRouter.get('/products/:id', getProduct);
adminRouter.post('/products', createProduct);
adminRouter.put('/products/:id', updateProduct);
adminRouter.delete('/products/:id', deleteProduct);

// 订单管理
adminRouter.get('/orders', getOrderList);
adminRouter.get('/orders/:id', getOrder);
adminRouter.put('/orders/:id/status', updateOrderStatus);
adminRouter.put('/orders/:id/ship', shipOrder);

// 退货管理
adminRouter.get('/returns', getReturnList);
adminRouter.get('/returns/:id', getReturn);
adminRouter.put('/returns/:id/review', reviewReturn);
adminRouter.put('/returns/:id/receive', confirmReturnReceive);
adminRouter.put('/returns/:id/refund', processReturnRefund);
