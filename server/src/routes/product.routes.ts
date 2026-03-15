import { Router } from 'express';
import { 
  getProducts, 
  getProduct, 
  getCategories, 
  getBrands,
  searchProducts 
} from '../controllers/product.controller';
import { optionalAuth } from '../middleware/auth';

export const productRouter = Router();

// 获取产品列表（支持筛选、分页、排序）
productRouter.get('/', optionalAuth, getProducts);

// 搜索产品
productRouter.get('/search', optionalAuth, searchProducts);

// 获取所有分类
productRouter.get('/categories', getCategories);

// 获取所有品牌
productRouter.get('/brands', getBrands);

// 获取产品详情
productRouter.get('/:id', optionalAuth, getProduct);
