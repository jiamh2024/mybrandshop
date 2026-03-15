# 品牌电商网站

一个现代化的品牌电商网站，提供产品展示、在线购物、订单管理、售后退货等完整电商功能。

## 📌 更新日志

### 2026-03-15: MCP 服务器
- 新增 MCP (Model Context Protocol) 服务器，支持 AI 助手调用电商 API
- 详见 [MCP 服务器文档](./mcp/README.md)

## 技术栈

### 前端
- **Next.js 14** - React 全栈框架 (App Router)
- **TypeScript** - 类型安全
- **Tailwind CSS** - 原子化 CSS
- **shadcn/ui** - 高质量 UI 组件库
- **Zustand** - 状态管理
- **SWR** - 数据请求
- **React Hook Form + Zod** - 表单处理

### 后端
- **Node.js + Express.js** - Web 框架
- **TypeScript** - 类型安全
- **MongoDB + Mongoose** - 数据库
- **JWT** - 身份认证
- **bcryptjs** - 密码加密

### 🤖 MCP 服务器
- **@modelcontextprotocol/sdk** - MCP 协议支持
- **axios** - HTTP 客户端

## 功能模块

### 用户端
- 🏠 首页 - 轮播图、产品分类、热门产品
- 📦 产品 - 列表、筛选、搜索、详情
- 🛒 购物车 - 添加、编辑、结算
- 👤 用户 - 注册、登录、个人中心
- 📋 订单 - 下单、支付、发货跟踪、确认收货
- 🔄 售后 - 退货申请、物流填写、退款状态

### 管理后台
- 📊 仪表盘 - 数据统计、快捷操作
- 📦 产品管理 - CRUD、上下架、库存管理
- 📋 订单管理 - 订单列表、发货处理
- 🔄 售后管理 - 退货审核、收货、退款

## 快速开始

### 环境要求
- Node.js >= 18
- MongoDB >= 6

### 1. 安装依赖

```bash
# 安装根目录依赖
npm install

# 安装所有依赖（包括前后端）
npm run install:all
```

### 2. 配置环境变量

**后端配置** (`server/.env`):
```bash
# 复制示例配置
cp server/.env.example server/.env

# 编辑 server/.env 文件
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/brand-ecommerce
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

**前端配置** (`client/.env.local`):
```bash
API_URL=http://localhost:5000/api
```

### 3. 启动开发服务器

```bash
# 同时启动前后端
npm run dev

# 或者分别启动
# 后端
cd server && npm run dev

# 前端
cd client && npm run dev
```

### 4. 访问应用

- 前端：http://localhost:3000
- 后端 API: http://localhost:5000/api
- API 健康检查：http://localhost:5000/api/health

## 项目结构

```
qwcoder/
├── client/                 # Next.js 前端
│   ├── src/
│   │   ├── app/           # 页面路由
│   │   │   ├── admin/     # 管理后台
│   │   │   ├── products/  # 产品页面
│   │   │   ├── orders/    # 订单页面
│   │   │   ├── returns/   # 售后页面
│   │   │   └── ...
│   │   ├── components/    # 组件
│   │   │   ├── ui/        # UI 基础组件
│   │   │   ├── layout/    # 布局组件
│   │   │   ├── admin/     # 后台组件
│   │   │   └── ...
│   │   ├── lib/           # 工具库
│   │   ├── store/         # 状态管理
│   │   └── hooks/         # 自定义 Hooks
│   └── package.json
│
├── server/                # Express 后端
│   ├── src/
│   │   ├── config/        # 配置文件
│   │   ├── models/        # 数据模型
│   │   ├── controllers/   # 控制器
│   │   ├── routes/        # 路由
│   │   ├── middleware/    # 中间件
│   │   └── index.ts       # 入口文件
│   └── package.json
│
├── mcp/                   # MCP 服务器（AI 助手 API 集成）
│   ├── src/
│   │   ├── index.ts       # MCP 服务器入口
│   │   ├── api/           # API 客户端和认证
│   │   └── tools/         # MCP 工具定义
│   ├── package.json
│   └── README.md          # MCP 使用说明
│
└── package.json           # 根目录配置
```

## API 接口

### 认证
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/profile` - 获取用户信息
- `PUT /api/auth/profile` - 更新用户信息

### 产品
- `GET /api/products` - 产品列表
- `GET /api/products/:id` - 产品详情
- `GET /api/products/categories` - 分类列表
- `GET /api/products/brands` - 品牌列表
- `GET /api/products/search` - 搜索产品

### 订单
- `GET /api/orders` - 订单列表
- `GET /api/orders/:id` - 订单详情
- `POST /api/orders` - 创建订单
- `PUT /api/orders/:id/cancel` - 取消订单
- `PUT /api/orders/:id/confirm` - 确认收货

### 售后
- `GET /api/returns` - 退货列表
- `GET /api/returns/:id` - 退货详情
- `POST /api/returns` - 创建退货申请
- `PUT /api/returns/:id/cancel` - 取消退货
- `PUT /api/returns/:id/ship` - 填写退货物流

### 管理后台
- `GET /api/admin/dashboard` - 仪表盘数据
- `GET /api/admin/products` - 产品管理
- `POST /api/admin/products` - 添加产品
- `PUT /api/admin/products/:id` - 更新产品
- `DELETE /api/admin/products/:id` - 删除产品
- `GET /api/admin/orders` - 订单管理
- `PUT /api/admin/orders/:id/ship` - 订单发货
- `GET /api/admin/returns` - 退货管理
- `PUT /api/admin/returns/:id/review` - 审核退货
- `PUT /api/admin/returns/:id/receive` - 确认收货
- `PUT /api/admin/returns/:id/refund` - 处理退款

## 数据库模型

### User (用户)
- email, password, name, phone, avatar, role
- addresses (地址列表)

### Product (产品)
- name, description, category, brand
- price, originalPrice, stock, sku
- images, coverImage, specifications
- status, sales, rating, tags

### Order (订单)
- orderNo, user, items, shippingAddress
- totalAmount, shippingAmount, finalAmount
- paymentMethod, paymentStatus
- status, trackingNo, courierCompany

### Return (退货)
- returnNo, order, user, items
- reason, reasonType, description, images
- refundAmount, status
- trackingNo, courierCompany

## 创建管理员账户

1. 先注册一个普通账户
2. 在 MongoDB 中手动修改用户 role 字段为 "admin"

```javascript
// 使用 MongoDB Compass 或 mongosh
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## 生产部署

### 构建

```bash
# 构建前后端
npm run build
```

### 环境变量

生产环境请修改以下配置：
- `NODE_ENV=production`
- 更新 `MONGODB_URI` 为生产数据库
- 更新 `JWT_SECRET` 为强随机字符串
- 配置正确的 `CLIENT_URL` 和 `API_URL`

## 开发说明

### 添加新产品分类
1. 在后端 `server/src/models/Product.ts` 中无需修改（分类是动态的）
2. 在前端 `client/src/components/home/CategorySection.tsx` 添加分类图标映射
3. 在前端筛选页面添加分类选项

### 添加新的支付方式
1. 在后端 `server/src/models/Order.ts` 的 `paymentMethod` 枚举中添加
2. 在前端结算页面添加支付选项

## 常见问题

### MongoDB 连接失败
确保 MongoDB 服务已启动：
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Windows
net start MongoDB

# Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 端口被占用
修改 `server/.env` 中的 `PORT` 或 `client/next.config.js` 中的端口配置。

## License

MIT
