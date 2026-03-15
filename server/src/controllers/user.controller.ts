import { Response, NextFunction } from 'express';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

// 更新用户信息
export const updateProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, phone, avatar } = req.body;

    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError('用户不存在', 404);
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    res.json({
      success: true,
      message: '更新成功',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// 添加地址
export const addAddress = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, phone, province, city, district, detail, isDefault } = req.body;

    if (!name || !phone || !province || !city || !district || !detail) {
      throw new AppError('请填写完整的地址信息', 400);
    }

    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError('用户不存在', 404);
    }

    const newAddress = {
      id: uuidv4(),
      name,
      phone,
      province,
      city,
      district,
      detail,
      isDefault: isDefault || false
    };

    // 如果设置为默认，取消其他默认地址
    if (newAddress.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses.push(newAddress);
    await user.save();

    res.status(201).json({
      success: true,
      message: '地址添加成功',
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
};

// 更新地址
export const updateAddress = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { name, phone, province, city, district, detail, isDefault } = req.body;

    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError('用户不存在', 404);
    }

    const address = user.addresses.find(addr => addr.id === id);
    if (!address) {
      throw new AppError('地址不存在', 404);
    }

    if (name) address.name = name;
    if (phone) address.phone = phone;
    if (province) address.province = province;
    if (city) address.city = city;
    if (district) address.district = district;
    if (detail) address.detail = detail;
    if (isDefault !== undefined) {
      // 如果设置为默认，取消其他默认地址
      if (isDefault) {
        user.addresses.forEach(addr => addr.isDefault = false);
      }
      address.isDefault = isDefault;
    }

    await user.save();

    res.json({
      success: true,
      message: '地址更新成功',
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
};

// 删除地址
export const deleteAddress = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError('用户不存在', 404);
    }

    const addressIndex = user.addresses.findIndex(addr => addr.id === id);
    if (addressIndex === -1) {
      throw new AppError('地址不存在', 404);
    }

    user.addresses.splice(addressIndex, 1);
    await user.save();

    res.json({
      success: true,
      message: '地址删除成功',
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
};

// 设置默认地址
export const setDefaultAddress = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError('用户不存在', 404);
    }

    const address = user.addresses.find(addr => addr.id === id);
    if (!address) {
      throw new AppError('地址不存在', 404);
    }

    // 取消其他默认地址
    user.addresses.forEach(addr => addr.isDefault = false);
    address.isDefault = true;

    await user.save();

    res.json({
      success: true,
      message: '默认地址设置成功',
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
};
