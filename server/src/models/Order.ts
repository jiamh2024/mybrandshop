import mongoose, { Document, Schema } from 'mongoose';

export interface IOrder extends Document {
  orderNo: string;
  user: mongoose.Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  shippingAmount: number;
  discountAmount: number;
  finalAmount: number;
  shippingAddress: IShippingAddress;
  paymentMethod: 'alipay' | 'wechat' | 'card';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentTime?: Date;
  transactionId?: string;
  status: OrderStatus;
  trackingNo?: string;
  courierCompany?: string;
  shippedTime?: Date;
  deliveredTime?: Date;
  cancelledTime?: Date;
  cancelReason?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  sku: string;
}

export interface IShippingAddress {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
}

export type OrderStatus = 
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'refunding'
  | 'refunded';

// 静态方法接口
interface IOrderModel extends mongoose.Model<IOrder> {
  generateOrderNo(): string;
}

const orderItemSchema = new Schema<IOrderItem>({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  productImage: {
    type: String,
    default: ''
  },
  price: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  sku: {
    type: String,
    required: true
  }
}, { _id: false });

const shippingAddressSchema = new Schema<IShippingAddress>({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  province: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String, required: true },
  detail: { type: String, required: true }
}, { _id: false });

const orderSchema = new Schema<IOrder>({
  orderNo: {
    type: String,
    required: [true, '订单号不能为空'],
    unique: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: {
    type: [orderItemSchema],
    required: true,
    validate: {
      validator: (items: IOrderItem[]) => items.length > 0,
      message: '订单至少包含一件商品'
    }
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  shippingAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  finalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  shippingAddress: {
    type: shippingAddressSchema,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['alipay', 'wechat', 'card'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentTime: {
    type: Date
  },
  transactionId: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunding', 'refunded'],
    default: 'pending',
    index: true
  },
  trackingNo: {
    type: String
  },
  courierCompany: {
    type: String
  },
  shippedTime: {
    type: Date
  },
  deliveredTime: {
    type: Date
  },
  cancelledTime: {
    type: Date
  },
  cancelReason: {
    type: String
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// 生成订单号
orderSchema.statics.generateOrderNo = function(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD${timestamp}${random}`;
};

// 索引优化
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderNo: 1 });
orderSchema.index({ status: 1 });

export const Order = mongoose.model<IOrder, IOrderModel>('Order', orderSchema);
