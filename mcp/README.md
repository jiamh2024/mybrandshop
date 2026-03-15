# 品牌电商 MCP 服务器

为 AI 助手提供品牌电商网站 API 调用能力的 MCP (Model Context Protocol) 服务器。

## 功能特性

### 🔐 认证工具
- `auth_login` - 用户登录
- `auth_register` - 用户注册
- `auth_get_profile` - 获取用户信息
- `auth_logout` - 用户登出

### 📦 产品工具
- `product_list` - 获取产品列表（支持筛选、排序）
- `product_get` - 获取产品详情
- `product_categories` - 获取分类列表
- `product_brands` - 获取品牌列表
- `product_search` - 搜索产品

### 📋 订单工具
- `order_list` - 获取订单列表
- `order_get` - 获取订单详情
- `order_create` - 创建订单
- `order_cancel` - 取消订单
- `order_confirm_delivery` - 确认收货

### 🔄 售后工具
- `return_list` - 获取退货列表
- `return_get` - 获取退货详情
- `return_create` - 创建退货申请
- `return_cancel` - 取消退货
- `return_ship` - 填写退货物流

### 👤 用户工具
- `user_addresses` - 获取地址列表
- `user_add_address` - 添加地址
- `user_update_address` - 更新地址
- `user_delete_address` - 删除地址
- `user_set_default_address` - 设置默认地址

### 🔧 管理员工具
- `admin_dashboard` - 仪表盘数据
- `admin_products` - 产品管理
- `admin_create_product` - 添加产品
- `admin_update_product` - 更新产品
- `admin_delete_product` - 删除产品
- `admin_orders` - 订单管理
- `admin_ship_order` - 订单发货
- `admin_returns` - 退货管理
- `admin_review_return` - 审核退货
- `admin_confirm_return_receive` - 确认收货
- `admin_process_return_refund` - 处理退款

## 安装

```bash
# 安装依赖
npm install

# 构建
npm run build
```

## 配置

复制环境变量配置文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
# MCP 服务器配置
PORT=5001
NODE_ENV=development

# 电商 API 地址
API_URL=http://localhost:5000/api

# 默认认证信息（可选，用于自动登录）
DEFAULT_EMAIL=
DEFAULT_PASSWORD=
```

## 使用

### 作为独立进程运行

```bash
# 开发模式
npm run dev

# 生产模式
npm run build
npm start
```

### 在 Claude Desktop 中配置

编辑 Claude Desktop 配置文件：

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "brand-ecommerce": {
      "command": "node",
      "args": ["D:\\working\\qwcoder\\mcp\\dist\\index.js"],
      "env": {
        "API_URL": "http://localhost:5000/api"
      }
    }
  }
}
```

### 使用 npx 运行

```json
{
  "mcpServers": {
    "brand-ecommerce": {
      "command": "npx",
      "args": ["-y", "tsx", "/path/to/qwcoder/mcp/src/index.ts"],
      "env": {
        "API_URL": "http://localhost:5000/api"
      }
    }
  }
}
```

## 工具调用示例

### 登录

```json
{
  "name": "auth_login",
  "arguments": {
    "email": "user@example.com",
    "password": "password123"
  }
}
```

### 获取产品列表

```json
{
  "name": "product_list",
  "arguments": {
    "page": 1,
    "limit": 10,
    "category": "电子产品",
    "sort": "sales"
  }
}
```

### 创建订单

```json
{
  "name": "order_create",
  "arguments": {
    "items": [
      { "productId": "123", "quantity": 2 }
    ],
    "shippingAddressId": "addr_456",
    "paymentMethod": "alipay",
    "notes": "请尽快发货"
  }
}
```

## 资源

MCP 服务器还提供以下资源：

- `ecommerce://products` - 产品列表
- `ecommerce://categories` - 分类列表
- `ecommerce://brands` - 品牌列表
- `ecommerce://user/profile` - 用户信息（需登录）
- `ecommerce://user/orders` - 用户订单（需登录）

## 开发

```bash
# 安装依赖
npm install

# 开发模式（热重载）
npm run dev

# 构建
npm run build

# 代码检查
npm run lint
```

## 项目结构

```
mcp/
├── src/
│   ├── index.ts          # MCP 服务器入口
│   ├── api/
│   │   ├── client.ts     # API 客户端
│   │   └── auth.ts       # 认证管理
│   └── tools/
│       └── index.ts      # 工具定义
├── package.json
├── tsconfig.json
└── .env.example
```

## License

MIT
