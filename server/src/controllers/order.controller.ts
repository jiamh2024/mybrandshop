import { Response, NextFunction } from 'express';
import { Order, IOrderItem } from '../models/Order';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

// 获取用户订单列表
export const getUserOrders = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const query: Record<string, unknown> = { user: req.user!.id };
    if (status) query.status = status;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('items.product', 'name coverImage price'),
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
export const getUserOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      user: req.user!.id
    }).populate('items.product');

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

// 创建订单
export const createOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { items, shippingAddressId, paymentMethod, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new AppError('请选择商品', 400);
    }

    if (!shippingAddressId) {
      throw new AppError('请选择收货地址', 400);
    }

    if (!paymentMethod) {
      throw new AppError('请选择支付方式', 400);
    }

    // 获取用户信息
    const { User } = await import('../models/User');
    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError('用户不存在', 404);
    }

    // 获取收货地址
    const address = user.addresses.find(a => a.id === shippingAddressId);
    if (!address) {
      throw new AppError('收货地址不存在', 400);
    }

    // 验证商品并计算总价
    const orderItems: IOrderItem[] = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        throw new AppError(`商品不存在：${item.productId}`, 400);
      }

      if (product.status !== 'active') {
        throw new AppError(`商品已下架：${product.name}`, 400);
      }

      if (product.stock < item.quantity) {
        throw new AppError(`库存不足：${product.name}`, 400);
      }

      orderItems.push({
        product: product._id,
        productName: product.name,
        productImage: product.coverImage,
        price: product.price,
        quantity: item.quantity,
        sku: product.sku
      });

      totalAmount += product.price * item.quantity;
    }

    // 计算运费（满 99 包邮）
    const shippingAmount = totalAmount >= 99 ? 0 : 10;
    const finalAmount = totalAmount + shippingAmount;

    // 创建订单
    const order = await Order.create({
      orderNo: Order.generateOrderNo(),
      user: req.user!.id,
      items: orderItems,
      totalAmount,
      shippingAmount,
      discountAmount: 0,
      finalAmount,
      shippingAddress: {
        name: address.name,
        phone: address.phone,
        province: address.province,
        city: address.city,
        district: address.district,
        detail: address.detail
      },
      paymentMethod,
      notes: notes || ''
    });

    // 扣减库存
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    // 填充商品信息
    await order.populate('items.product');

    res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// 取消订单
export const cancelOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findOne({
      _id: id,
      user: req.user!.id
    });

    if (!order) {
      throw new AppError('订单不存在', 404);
    }

    if (order.status !== 'pending' && order.status !== 'paid') {
      throw new AppError('该订单无法取消', 400);
    }

    order.status = 'cancelled';
    order.cancelledTime = new Date();
    order.cancelReason = reason || '用户主动取消';
    await order.save();

    // 恢复库存
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    res.json({
      success: true,
      message: '订单已取消',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// 确认收货
export const confirmDelivery = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      user: req.user!.id
    });

    if (!order) {
      throw new AppError('订单不存在', 404);
    }

    if (order.status !== 'shipped') {
      throw new AppError('订单尚未发货', 400);
    }

    order.status = 'completed';
    order.deliveredTime = new Date();
    await order.save();

    // 更新产品销量
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { sales: item.quantity }
      });
    }

    res.json({
      success: true,
      message: '已确认收货',
      data: order
    });
  } catch (error) {
    next(error);
  }
};
