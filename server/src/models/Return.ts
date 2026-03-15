import mongoose, { Document, Schema } from 'mongoose';

export interface IReturn extends Document {
  returnNo: string;
  order: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  items: IReturnItem[];
  reason: string;
  reasonType: 'quality' | 'size' | 'color' | 'description' | 'other';
  description: string;
  images: string[];
  refundAmount: number;
  status: ReturnStatus;
  reviewComment?: string;
  reviewTime?: Date;
  shippedTime?: Date;
  receivedTime?: Date;
  refundedTime?: Date;
  trackingNo?: string;
  courierCompany?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReturnItem {
  product: mongoose.Types.ObjectId;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  sku: string;
}

export type ReturnStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'shipped'
  | 'received'
  | 'refunding'
  | 'refunded'
  | 'cancelled';

// 静态方法接口
interface IReturnModel extends mongoose.Model<IReturn> {
  generateReturnNo(): string;
}

const returnItemSchema = new Schema<IReturnItem>({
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

const returnSchema = new Schema<IReturn>({
  returnNo: {
    type: String,
    required: [true, '退货号不能为空'],
    unique: true
  },
  order: {
    type: Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: {
    type: [returnItemSchema],
    required: true,
    validate: {
      validator: (items: IReturnItem[]) => items.length > 0,
      message: '退货申请至少包含一件商品'
    }
  },
  reason: {
    type: String,
    required: [true, '退货原因不能为空']
  },
  reasonType: {
    type: String,
    enum: ['quality', 'size', 'color', 'description', 'other'],
    required: true
  },
  description: {
    type: String,
    required: [true, '问题描述不能为空']
  },
  images: {
    type: [String],
    default: []
  },
  refundAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'shipped', 'received', 'refunding', 'refunded', 'cancelled'],
    default: 'pending',
    index: true
  },
  reviewComment: {
    type: String,
    default: ''
  },
  reviewTime: {
    type: Date
  },
  shippedTime: {
    type: Date
  },
  receivedTime: {
    type: Date
  },
  refundedTime: {
    type: Date
  },
  trackingNo: {
    type: String
  },
  courierCompany: {
    type: String
  }
}, {
  timestamps: true
});

// 生成退货号
returnSchema.statics.generateReturnNo = function(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `RET${timestamp}${random}`;
};

// 索引优化
returnSchema.index({ user: 1, createdAt: -1 });
returnSchema.index({ order: 1 });
returnSchema.index({ status: 1 });

export const Return = mongoose.model<IReturn, IReturnModel>('Return', returnSchema);
