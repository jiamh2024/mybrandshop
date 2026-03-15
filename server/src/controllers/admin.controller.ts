import { Request, Response, NextFunction } from 'express';
import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { Return } from '../models/Return';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import mongoose from 'mongoose';

// 仪表盘统计
export const getDashboardStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const [
      totalProducts,
      totalOrders,
      totalUsers,
      totalReturns,
      pendingOrders,
      pendingReturns,
      revenue
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Return.countDocuments(),
      Order.countDocuments({ status: { $in: ['pending', 'paid'] } }),
      Return.countDocuments({ status: 'pending' }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$finalAmount' } } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalReturns,
        pendingOrders,
        pendingReturns,
        revenue: revenue[0]?.total || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// 获取产品列表
export const getProductList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { page = 1, limit = 20, category, brand, status } = req.query;

    const query: Record<string, unknown> = {};
    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (status) query.status = status;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Product.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// 获取产品详情
export const getProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      throw new AppError('产品不存在', 404);
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// 创建产品
export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      message: '产品创建成功',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// 更新产品
export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      throw new AppError('产品不存在', 404);
    }

    res.json({
      success: true,
      message: '产品更新成功',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// 删除产品
export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      throw new AppError('产品不存在', 404);
    }

    res.json({
      success: true,
      message: '产品删除成功'
    });
  } catch (error) {
    next(error);
  }
};

// 获取订单列表
export const getOrderList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { page = 1, limit = 20, status, paymentStatus } = req.query;

    const query: Record<string, unknown> = {};
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('user', 'name email phone'),
      Order.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// 获取订单详情
export const getOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('user', 'name email phone')
      .populate('items.product');

    if (!order) {
      throw new AppError('订单不存在', 404);
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// 更新订单状态
export const updateOrderStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!order) {
      throw new AppError('订单不存在', 404);
    }

    res.json({
      success: true,
      message: '订单状态更新成功',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// 发货
export const shipOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { trackingNo, courierCompany } = req.body;

    if (!trackingNo || !courierCompany) {
      throw new AppError('请填写物流信息', 400);
    }

    const order = await Order.findById(id);
    if (!order) {
      throw new AppError('订单不存在', 404);
    }

    if (order.status !== 'paid' && order.status !== 'processing') {
      throw new AppError('该订单无法发货', 400);
    }

    order.trackingNo = trackingNo;
    order.courierCompany = courierCompany;
    order.shippedTime = new Date();
    order.status = 'shipped';
    await order.save();

    res.json({
      success: true,
      message: '订单已发货',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// 获取退货列表
export const getReturnList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const query: Record<string, unknown> = {};
    if (status) query.status = status;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [returns, total] = await Promise.all([
      Return.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('user', 'name email phone')
        .populate('order'),
      Return.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        returns,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// 获取退货详情
export const getReturn = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const returnRequest = await Return.findById(id)
      .populate('user', 'name email phone')
      .populate('order')
      .populate('items.product');

    if (!returnRequest) {
      throw new AppError('退货申请不存在', 404);
    }

    res.json({
      success: true,
      data: returnRequest
    });
  } catch (error) {
    next(error);
  }
};

// 审核退货
export const reviewReturn = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { approved, comment } = req.body;

    const returnRequest = await Return.findById(id);
    if (!returnRequest) {
      throw new AppError('退货申请不存在', 404);
    }

    if (returnRequest.status !== 'pending') {
      throw new AppError('该退货申请无法审核', 400);
    }

    returnRequest.status = approved ? 'approved' : 'rejected';
    returnRequest.reviewComment = comment || '';
    returnRequest.reviewTime = new Date();
    await returnRequest.save();

    // 如果拒绝，更新订单状态
    if (!approved) {
      await Order.findByIdAndUpdate(returnRequest.order, {
        status: 'delivered'
      });
    }

    res.json({
      success: true,
      message: approved ? '退货申请已通过' : '退货申请已拒绝',
      data: returnRequest
    });
  } catch (error) {
    next(error);
  }
};

// 确认收货
export const confirmReturnReceive = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const returnRequest = await Return.findById(id);
    if (!returnRequest) {
      throw new AppError('退货申请不存在', 404);
    }

    if (returnRequest.status !== 'shipped') {
      throw new AppError('退货尚未寄回', 400);
    }

    returnRequest.receivedTime = new Date();
    returnRequest.status = 'received';
    await returnRequest.save();

    res.json({
      success: true,
      message: '已确认收到退货',
      data: returnRequest
    });
  } catch (error) {
    next(error);
  }
};

// 处理退款
export const processReturnRefund = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const returnRequest = await Return.findById(id);
    if (!returnRequest) {
      throw new AppError('退货申请不存在', 404);
    }

    if (returnRequest.status !== 'received') {
      throw new AppError('退货尚未收货', 400);
    }

    // 这里应该调用支付平台的退款 API
    // 简化处理，直接标记为已退款

    returnRequest.refundedTime = new Date();
    returnRequest.status = 'refunded';
    await returnRequest.save();

    // 更新订单状态
    await Order.findByIdAndUpdate(returnRequest.order, {
      status: 'refunded'
    });

    // 恢复库存
    for (const item of returnRequest.items) {
      await mongoose.model('Product').findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    res.json({
      success: true,
      message: '退款已完成',
      data: returnRequest
    });
  } catch (error) {
    next(error);
  }
};
