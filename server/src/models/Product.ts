import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  detailedDescription?: string;
  features: string[];
  category: string;
  brand: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sku: string;
  images: string[];
  coverImage: string;
  video?: string;
  specifications: Record<string, string>;
  status: 'active' | 'inactive' | 'out_of_stock';
  sales: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>({
  name: {
    type: String,
    required: [true, '产品名称不能为空'],
    trim: true
  },
  description: {
    type: String,
    required: [true, '产品描述不能为空']
  },
  detailedDescription: {
    type: String,
    default: ''
  },
  features: {
    type: [String],
    default: []
  },
  category: {
    type: String,
    required: [true, '分类不能为空'],
    index: true
  },
  brand: {
    type: String,
    required: [true, '品牌不能为空'],
    index: true
  },
  price: {
    type: Number,
    required: [true, '价格不能为空'],
    min: 0
  },
  originalPrice: {
    type: Number,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  sku: {
    type: String,
    required: [true, 'SKU 不能为空'],
    unique: true
  },
  images: {
    type: [String],
    default: []
  },
  coverImage: {
    type: String,
    default: ''
  },
  video: {
    type: String,
    default: ''
  },
  specifications: {
    type: Map,
    of: String,
    default: {}
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'out_of_stock'],
    default: 'active',
    index: true
  },
  sales: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  tags: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

// 索引优化
productSchema.index({ category: 1, status: 1 });
productSchema.index({ brand: 1, status: 1 });
productSchema.index({ name: 'text', description: 'text' });

// 虚拟属性：折扣率
productSchema.virtual('discount').get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round((1 - this.price / this.originalPrice) * 100);
  }
  return 0;
});

export const Product = mongoose.model<IProduct>('Product', productSchema);
