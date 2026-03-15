import { Request, Response, NextFunction } from 'express';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';

// 获取产品列表
export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      brand,
      minPrice,
      maxPrice,
      sort = '-createdAt',
      status = 'active'
    } = req.query;

    // 构建查询条件
    const query: Record<string, unknown> = { status };

    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) (query.price as any).$gte = Number(minPrice);
      if (maxPrice) (query.price as any).$lte = Number(maxPrice);
    }

    // 分页
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // 排序
    const sortStr = typeof sort === 'string' ? sort : '-createdAt';
    const sortOption = sortStr.startsWith('-') ? { [sortStr.substring(1)]: -1 } : { [sortStr]: 1 };

    // 查询
    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sortOption as any)
        .skip(skip)
        .limit(limitNum),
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

// 获取所有分类
export const getCategories = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await Product.distinct('category', { status: 'active' });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// 获取所有品牌
export const getBrands = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const brands = await Product.distinct('brand', { status: 'active' });
    
    res.json({
      success: true,
      data: brands
    });
  } catch (error) {
    next(error);
  }
};

// 搜索产品
export const searchProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { q, page = 1, limit = 12 } = req.query;

    if (!q) {
      throw new AppError('请输入搜索关键词', 400);
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const searchQuery = String(q);

    // 文本搜索
    const [products, total] = await Promise.all([
      Product.find(
        { 
          $text: { $search: searchQuery },
          status: 'active'
        } as any
      )
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments({
        $text: { $search: searchQuery },
        status: 'active'
      } as any)
    ]);

    res.json({
      success: true,
      data: {
        products,
        keyword: q,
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
