import { Response, NextFunction } from 'express';
import { Return } from '../models/Return';
import { Order } from '../models/Order';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

// 创建退货申请
export const createReturn = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { orderId, items, reason, reasonType, description, images } = req.body;

    if (!orderId) {
      throw new AppError('请选择订单', 400);
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new AppError('请选择退货商品', 400);
    }

    if (!reason || !reasonType) {
      throw new AppError('请填写退货原因', 400);
    }

    if (!description) {
      throw new AppError('请填写问题描述', 400);
    }

    // 验证订单
    const order = await Order.findOne({
      _id: orderId,
      user: req.user!.id
    });

    if (!order) {
      throw new AppError('订单不存在', 404);
    }

    if (order.status === 'cancelled' || order.status === 'refunded') {
      throw new AppError('该订单无法申请退货', 400);
    }

    // 验证退货商品
    const returnItems = [];
    let refundAmount = 0;

    for (const item of items) {
      const orderItem = order.items.find(
        oi => oi.product.toString() === item.productId
      );

      if (!orderItem) {
        throw new AppError(`订单中不存在该商品：${item.productId}`, 400);
      }

      if (item.quantity > orderItem.quantity) {
        throw new AppError(`退货数量超出购买数量：${orderItem.productName}`, 400);
      }

      returnItems.push({
        product: orderItem.product,
        productName: orderItem.productName,
        productImage: orderItem.productImage,
        price: orderItem.price,
        quantity: item.quantity,
        sku: orderItem.sku
      });

      refundAmount += orderItem.price * item.quantity;
    }

    // 创建退货申请
    const returnRequest = await Return.create({
      returnNo: Return.generateReturnNo(),
      order: order._id,
      user: req.user!.id,
      items: returnItems,
      reason,
      reasonType,
      description,
      images: images || [],
      refundAmount
    });

    // 更新订单状态
    order.status = 'refunding';
    await order.save();

    res.status(201).json({
      success: true,
      message: '退货申请已提交',
      data: returnRequest
    });
  } catch (error) {
    next(error);
  }
};

// 获取退货列表
export const getReturns = async (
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

    const [returns, total] = await Promise.all([
      Return.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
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
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const returnRequest = await Return.findOne({
      _id: id,
      user: req.user!.id
    });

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

// 取消退货申请
export const cancelReturn = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const returnRequest = await Return.findOne({
      _id: id,
      user: req.user!.id
    });

    if (!returnRequest) {
      throw new AppError('退货申请不存在', 404);
    }

    if (returnRequest.status !== 'pending') {
      throw new AppError('该退货申请无法取消', 400);
    }

    returnRequest.status = 'cancelled';
    await returnRequest.save();

    // 更新订单状态
    await Order.findByIdAndUpdate(returnRequest.order, {
      status: 'delivered'
    });

    res.json({
      success: true,
      message: '退货申请已取消',
      data: returnRequest
    });
  } catch (error) {
    next(error);
  }
};

// 填写退货物流
export const shipReturn = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { trackingNo, courierCompany } = req.body;

    if (!trackingNo || !courierCompany) {
      throw new AppError('请填写物流信息', 400);
    }

    const returnRequest = await Return.findOne({
      _id: id,
      user: req.user!.id
    });

    if (!returnRequest) {
      throw new AppError('退货申请不存在', 404);
    }

    if (returnRequest.status !== 'approved') {
      throw new AppError('退货申请尚未审核通过', 400);
    }

    returnRequest.trackingNo = trackingNo;
    returnRequest.courierCompany = courierCompany;
    returnRequest.shippedTime = new Date();
    returnRequest.status = 'shipped';
    await returnRequest.save();

    res.json({
      success: true,
      message: '物流信息已提交',
      data: returnRequest
    });
  } catch (error) {
    next(error);
  }
};
