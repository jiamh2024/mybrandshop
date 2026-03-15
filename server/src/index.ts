import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { connectDB } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';
import { productRouter } from './routes/product.routes';
import { userRouter } from './routes/user.routes';
import { orderRouter } from './routes/order.routes';
import { returnRouter } from './routes/return.routes';
import { adminRouter } from './routes/admin.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// 连接数据库
connectDB();

// 中间件
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://192.168.30.252:3000',
    process.env.CLIENT_URL
  ].filter(Boolean),
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件目录
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API 路由
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/users', userRouter);
app.use('/api/orders', orderRouter);
app.use('/api/returns', returnRouter);
app.use('/api/admin', adminRouter);

// 健康检查
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', message: '品牌电商 API 运行正常' });
});

// 404 处理
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: '接口不存在' });
});

// 错误处理中间件
app.use(errorHandler);

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📦 环境：${process.env.NODE_ENV}`);
});
