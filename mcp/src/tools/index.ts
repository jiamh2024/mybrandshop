/**
 * MCP 工具定义
 * 将所有电商 API 功能包装成 MCP 工具
 */

import { Tool as MCPTool } from '@modelcontextprotocol/sdk/types.js';
import { ApiClient } from '../api/client.js';
import { AuthManager } from '../api/auth.js';

// 扩展工具类型，包含 execute 方法
export interface Tool extends MCPTool {
  execute: (args: any) => Promise<any>;
}

// 认证相关工具
function createAuthTools(authManager: AuthManager): Tool[] {
  return [
    {
      name: 'auth_login',
      description: '用户登录 - 使用邮箱和密码登录账户',
      inputSchema: {
        type: 'object',
        properties: {
          email: { type: 'string', description: '邮箱地址' },
          password: { type: 'string', description: '密码' },
        },
        required: ['email', 'password'],
      },
      execute: async (args: { email: string; password: string }) => {
        const result = await authManager.login(args.email, args.password);
        return {
          success: true,
          message: '登录成功',
          data: { user: result.user },
        };
      },
    },
    {
      name: 'auth_register',
      description: '用户注册 - 创建新账户',
      inputSchema: {
        type: 'object',
        properties: {
          email: { type: 'string', description: '邮箱地址' },
          password: { type: 'string', description: '密码（至少 6 位）' },
          name: { type: 'string', description: '姓名' },
          phone: { type: 'string', description: '手机号（可选）' },
        },
        required: ['email', 'password', 'name'],
      },
      execute: async (args: { email: string; password: string; name: string; phone?: string }) => {
        const result = await authManager.register(
          args.email,
          args.password,
          args.name,
          args.phone
        );
        return {
          success: true,
          message: '注册成功',
          data: { user: result.user },
        };
      },
    },
    {
      name: 'auth_get_profile',
      description: '获取当前登录用户的信息',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const user = authManager.getUser();
        if (!user) {
          throw new Error('请先登录');
        }
        return { success: true, data: user };
      },
    },
    {
      name: 'auth_logout',
      description: '用户登出',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        authManager.logout();
        return { success: true, message: '已登出' };
      },
    },
  ];
}

// 产品相关工具
function createProductTools(apiClient: ApiClient): Tool[] {
  return [
    {
      name: 'product_list',
      description: '获取产品列表 - 支持分页、筛选、排序',
      inputSchema: {
        type: 'object',
        properties: {
          page: { type: 'number', description: '页码，默认 1' },
          limit: { type: 'number', description: '每页数量，默认 10' },
          category: { type: 'string', description: '分类筛选' },
          brand: { type: 'string', description: '品牌筛选' },
          minPrice: { type: 'number', description: '最低价格' },
          maxPrice: { type: 'number', description: '最高价格' },
          sort: { type: 'string', description: '排序：price_asc, price_desc, sales, newest' },
        },
      },
      execute: async (args: any) => {
        const params: any = {};
        if (args.page) params.page = args.page;
        if (args.limit) params.limit = args.limit;
        if (args.category) params.category = args.category;
        if (args.brand) params.brand = args.brand;
        if (args.minPrice) params.minPrice = args.minPrice;
        if (args.maxPrice) params.maxPrice = args.maxPrice;
        if (args.sort) {
          const sortMap: Record<string, string> = {
            price_asc: 'price_asc',
            price_desc: 'price_desc',
            sales: 'sales',
            newest: 'newest',
          };
          params.sort = sortMap[args.sort] || args.sort;
        }
        const response = await apiClient.get('/products', params);
        return response.data;
      },
    },
    {
      name: 'product_get',
      description: '获取产品详情',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '产品 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.get(`/products/${args.id}`);
        return response.data;
      },
    },
    {
      name: 'product_categories',
      description: '获取所有产品分类',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const response = await apiClient.get('/products/categories');
        return response.data;
      },
    },
    {
      name: 'product_brands',
      description: '获取所有品牌',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const response = await apiClient.get('/products/brands');
        return response.data;
      },
    },
    {
      name: 'product_search',
      description: '搜索产品 - 根据关键词搜索',
      inputSchema: {
        type: 'object',
        properties: {
          q: { type: 'string', description: '搜索关键词' },
          page: { type: 'number', description: '页码，默认 1' },
          limit: { type: 'number', description: '每页数量，默认 10' },
        },
        required: ['q'],
      },
      execute: async (args: { q: string; page?: number; limit?: number }) => {
        const response = await apiClient.get('/products/search', {
          q: args.q,
          page: args.page,
          limit: args.limit,
        });
        return response.data;
      },
    },
  ];
}

// 订单相关工具
function createOrderTools(apiClient: ApiClient): Tool[] {
  return [
    {
      name: 'order_list',
      description: '获取订单列表 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {
          page: { type: 'number', description: '页码，默认 1' },
          limit: { type: 'number', description: '每页数量，默认 10' },
          status: { type: 'string', description: '状态筛选：pending, paid, shipped, completed, cancelled' },
        },
      },
      execute: async (args: any) => {
        const params: any = {};
        if (args.page) params.page = args.page;
        if (args.limit) params.limit = args.limit;
        if (args.status) params.status = args.status;
        const response = await apiClient.get('/orders', params);
        return response.data;
      },
    },
    {
      name: 'order_get',
      description: '获取订单详情',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '订单 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.get(`/orders/${args.id}`);
        return response.data;
      },
    },
    {
      name: 'order_create',
      description: '创建订单 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            description: '商品列表',
            items: {
              type: 'object',
              properties: {
                productId: { type: 'string', description: '产品 ID' },
                quantity: { type: 'number', description: '数量' },
              },
              required: ['productId', 'quantity'],
            },
          },
          shippingAddressId: { type: 'string', description: '收货地址 ID' },
          paymentMethod: { type: 'string', description: '支付方式：alipay, wechat, card' },
          notes: { type: 'string', description: '备注（可选）' },
        },
        required: ['items', 'shippingAddressId', 'paymentMethod'],
      },
      execute: async (args: any) => {
        const response = await apiClient.post('/orders', {
          items: args.items,
          shippingAddressId: args.shippingAddressId,
          paymentMethod: args.paymentMethod,
          notes: args.notes,
        });
        return response.data;
      },
    },
    {
      name: 'order_cancel',
      description: '取消订单 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '订单 ID' },
          reason: { type: 'string', description: '取消原因（可选）' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string; reason?: string }) => {
        const response = await apiClient.put(`/orders/${args.id}/cancel`, {
          reason: args.reason,
        });
        return response.data;
      },
    },
    {
      name: 'order_confirm_delivery',
      description: '确认收货 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '订单 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.put(`/orders/${args.id}/confirm`);
        return response.data;
      },
    },
  ];
}

// 售后相关工具
function createReturnTools(apiClient: ApiClient): Tool[] {
  return [
    {
      name: 'return_list',
      description: '获取退货列表 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {
          page: { type: 'number', description: '页码，默认 1' },
          limit: { type: 'number', description: '每页数量，默认 10' },
          status: { type: 'string', description: '状态：pending, approved, rejected, shipped, completed' },
        },
      },
      execute: async (args: any) => {
        const params: any = {};
        if (args.page) params.page = args.page;
        if (args.limit) params.limit = args.limit;
        if (args.status) params.status = args.status;
        const response = await apiClient.get('/returns', params);
        return response.data;
      },
    },
    {
      name: 'return_get',
      description: '获取退货详情',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '退货 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.get(`/returns/${args.id}`);
        return response.data;
      },
    },
    {
      name: 'return_create',
      description: '创建退货申请 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {
          orderId: { type: 'string', description: '订单 ID' },
          items: {
            type: 'array',
            description: '退货商品列表',
            items: {
              type: 'object',
              properties: {
                productId: { type: 'string', description: '产品 ID' },
                quantity: { type: 'number', description: '数量' },
              },
              required: ['productId', 'quantity'],
            },
          },
          reason: { type: 'string', description: '退货原因' },
          reasonType: { type: 'string', description: '原因类型：quality, size, color, wrong, other' },
          description: { type: 'string', description: '详细描述' },
          images: {
            type: 'array',
            description: '凭证图片 URL 列表（可选）',
            items: { type: 'string' },
          },
        },
        required: ['orderId', 'items', 'reason', 'reasonType', 'description'],
      },
      execute: async (args: any) => {
        const response = await apiClient.post('/returns', {
          orderId: args.orderId,
          items: args.items,
          reason: args.reason,
          reasonType: args.reasonType,
          description: args.description,
          images: args.images,
        });
        return response.data;
      },
    },
    {
      name: 'return_cancel',
      description: '取消退货申请',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '退货 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.put(`/returns/${args.id}/cancel`);
        return response.data;
      },
    },
    {
      name: 'return_ship',
      description: '填写退货物流信息',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '退货 ID' },
          trackingNo: { type: 'string', description: '物流单号' },
          courierCompany: { type: 'string', description: '快递公司' },
        },
        required: ['id', 'trackingNo', 'courierCompany'],
      },
      execute: async (args: { id: string; trackingNo: string; courierCompany: string }) => {
        const response = await apiClient.put(`/returns/${args.id}/ship`, {
          trackingNo: args.trackingNo,
          courierCompany: args.courierCompany,
        });
        return response.data;
      },
    },
  ];
}

// 用户地址相关工具
function createUserTools(apiClient: ApiClient): Tool[] {
  return [
    {
      name: 'user_addresses',
      description: '获取用户地址列表 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const response = await apiClient.get('/user/addresses');
        return response.data;
      },
    },
    {
      name: 'user_add_address',
      description: '添加收货地址 - 需要登录',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: '收货人姓名' },
          phone: { type: 'string', description: '手机号' },
          province: { type: 'string', description: '省份' },
          city: { type: 'string', description: '城市' },
          district: { type: 'string', description: '区县' },
          detail: { type: 'string', description: '详细地址' },
          isDefault: { type: 'boolean', description: '是否默认地址' },
        },
        required: ['name', 'phone', 'province', 'city', 'district', 'detail'],
      },
      execute: async (args: any) => {
        const response = await apiClient.post('/user/addresses', {
          name: args.name,
          phone: args.phone,
          province: args.province,
          city: args.city,
          district: args.district,
          detail: args.detail,
          isDefault: args.isDefault,
        });
        return response.data;
      },
    },
    {
      name: 'user_update_address',
      description: '更新收货地址',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '地址 ID' },
          name: { type: 'string', description: '收货人姓名' },
          phone: { type: 'string', description: '手机号' },
          province: { type: 'string', description: '省份' },
          city: { type: 'string', description: '城市' },
          district: { type: 'string', description: '区县' },
          detail: { type: 'string', description: '详细地址' },
          isDefault: { type: 'boolean', description: '是否默认地址' },
        },
        required: ['id'],
      },
      execute: async (args: any) => {
        const updateData: any = {};
        if (args.name) updateData.name = args.name;
        if (args.phone) updateData.phone = args.phone;
        if (args.province) updateData.province = args.province;
        if (args.city) updateData.city = args.city;
        if (args.district) updateData.district = args.district;
        if (args.detail) updateData.detail = args.detail;
        if (args.isDefault !== undefined) updateData.isDefault = args.isDefault;
        
        const response = await apiClient.put(`/user/addresses/${args.id}`, updateData);
        return response.data;
      },
    },
    {
      name: 'user_delete_address',
      description: '删除收货地址',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '地址 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.delete(`/user/addresses/${args.id}`);
        return response.data;
      },
    },
    {
      name: 'user_set_default_address',
      description: '设置默认收货地址',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '地址 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.put(`/user/addresses/${args.id}/default`);
        return response.data;
      },
    },
  ];
}

// 管理员相关工具
function createAdminTools(apiClient: ApiClient): Tool[] {
  return [
    {
      name: 'admin_dashboard',
      description: '获取管理后台仪表盘数据 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const response = await apiClient.get('/admin/dashboard');
        return response.data;
      },
    },
    {
      name: 'admin_products',
      description: '获取产品管理列表 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          page: { type: 'number', description: '页码' },
          limit: { type: 'number', description: '每页数量' },
          category: { type: 'string', description: '分类筛选' },
          brand: { type: 'string', description: '品牌筛选' },
          status: { type: 'string', description: '状态：active, inactive' },
        },
      },
      execute: async (args: any) => {
        const params: any = {};
        if (args.page) params.page = args.page;
        if (args.limit) params.limit = args.limit;
        if (args.category) params.category = args.category;
        if (args.brand) params.brand = args.brand;
        if (args.status) params.status = args.status;
        const response = await apiClient.get('/admin/products', params);
        return response.data;
      },
    },
    {
      name: 'admin_create_product',
      description: '添加产品 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: '产品名称' },
          description: { type: 'string', description: '产品描述' },
          category: { type: 'string', description: '分类' },
          brand: { type: 'string', description: '品牌' },
          price: { type: 'number', description: '价格' },
          originalPrice: { type: 'number', description: '原价' },
          stock: { type: 'number', description: '库存' },
          sku: { type: 'string', description: 'SKU 编码' },
          coverImage: { type: 'string', description: '封面图片 URL' },
          images: { type: 'array', description: '图片 URL 列表', items: { type: 'string' } },
          specifications: { type: 'object', description: '规格参数' },
          tags: { type: 'array', description: '标签', items: { type: 'string' } },
        },
        required: ['name', 'price', 'category', 'brand', 'stock'],
      },
      execute: async (args: any) => {
        const response = await apiClient.post('/admin/products', args);
        return response.data;
      },
    },
    {
      name: 'admin_update_product',
      description: '更新产品 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '产品 ID' },
          name: { type: 'string', description: '产品名称' },
          description: { type: 'string', description: '产品描述' },
          price: { type: 'number', description: '价格' },
          stock: { type: 'number', description: '库存' },
          status: { type: 'string', description: '状态：active, inactive' },
        },
        required: ['id'],
      },
      execute: async (args: any) => {
        const updateData: any = {};
        Object.keys(args).forEach((key) => {
          if (key !== 'id') {
            updateData[key] = args[key];
          }
        });
        const response = await apiClient.put(`/admin/products/${args.id}`, updateData);
        return response.data;
      },
    },
    {
      name: 'admin_delete_product',
      description: '删除产品 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '产品 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.delete(`/admin/products/${args.id}`);
        return response.data;
      },
    },
    {
      name: 'admin_orders',
      description: '获取订单管理列表 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          page: { type: 'number', description: '页码' },
          limit: { type: 'number', description: '每页数量' },
          status: { type: 'string', description: '订单状态' },
        },
      },
      execute: async (args: any) => {
        const params: any = {};
        if (args.page) params.page = args.page;
        if (args.limit) params.limit = args.limit;
        if (args.status) params.status = args.status;
        const response = await apiClient.get('/admin/orders', params);
        return response.data;
      },
    },
    {
      name: 'admin_ship_order',
      description: '订单发货 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '订单 ID' },
          trackingNo: { type: 'string', description: '物流单号' },
          courierCompany: { type: 'string', description: '快递公司' },
        },
        required: ['id', 'trackingNo', 'courierCompany'],
      },
      execute: async (args: { id: string; trackingNo: string; courierCompany: string }) => {
        const response = await apiClient.put(`/admin/orders/${args.id}/ship`, {
          trackingNo: args.trackingNo,
          courierCompany: args.courierCompany,
        });
        return response.data;
      },
    },
    {
      name: 'admin_returns',
      description: '获取退货管理列表 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          page: { type: 'number', description: '页码' },
          limit: { type: 'number', description: '每页数量' },
          status: { type: 'string', description: '退货状态' },
        },
      },
      execute: async (args: any) => {
        const params: any = {};
        if (args.page) params.page = args.page;
        if (args.limit) params.limit = args.limit;
        if (args.status) params.status = args.status;
        const response = await apiClient.get('/admin/returns', params);
        return response.data;
      },
    },
    {
      name: 'admin_review_return',
      description: '审核退货申请 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '退货 ID' },
          approved: { type: 'boolean', description: '是否批准' },
          comment: { type: 'string', description: '审核意见' },
        },
        required: ['id', 'approved'],
      },
      execute: async (args: { id: string; approved: boolean; comment?: string }) => {
        const response = await apiClient.put(`/admin/returns/${args.id}/review`, {
          approved: args.approved,
          comment: args.comment,
        });
        return response.data;
      },
    },
    {
      name: 'admin_confirm_return_receive',
      description: '确认收到退货 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '退货 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.put(`/admin/returns/${args.id}/receive`);
        return response.data;
      },
    },
    {
      name: 'admin_process_return_refund',
      description: '处理退货退款 - 需要管理员权限',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '退货 ID' },
        },
        required: ['id'],
      },
      execute: async (args: { id: string }) => {
        const response = await apiClient.put(`/admin/returns/${args.id}/refund`);
        return response.data;
      },
    },
  ];
}

// 导出所有工具
export function defineTools(apiClient: ApiClient, authManager: AuthManager): Tool[] {
  return [
    ...createAuthTools(authManager),
    ...createProductTools(apiClient),
    ...createOrderTools(apiClient),
    ...createReturnTools(apiClient),
    ...createUserTools(apiClient),
    ...createAdminTools(apiClient),
  ];
}
