# PolyRank - Polymarket 用户排行与跟踪 WebApp

PolyRank 是一个基于 Polymarket 预测市场的 WebApp，旨在增强用户排行榜数据，提供更细粒度的盈利和胜率统计分析。同时，支持用户订阅特定交易者的订单轨迹，实现实时跟踪和信息提醒。

## 功能特性

- 📊 **排行榜模块**：日/周/月盈利排行和胜率统计
- 👤 **用户详情页**：个人仪表板、订单轨迹、PnL 曲线图
- 🔔 **订阅与提醒**：实时跟踪交易者订单，多渠道通知
- 🔍 **搜索与过滤**：按用户名、地址、市场类别搜索
- 🔐 **用户认证**：支持 Email 和 Wallet Connect
- 📥 **数据导出**：CSV/PDF 格式下载

## 技术栈

- **前端**：Next.js 14 + React + TypeScript
- **UI 框架**：Material UI + Tailwind CSS
- **数据库**：PostgreSQL + Prisma ORM
- **认证**：NextAuth.js + RainbowKit (Wallet Connect)
- **图表**：Chart.js
- **通知**：Web Push + Email

## 快速开始

### 环境要求

- Node.js 18+
- PostgreSQL 14+
- Redis (可选，用于缓存)

### 安装依赖

```bash
npm install
```

### 环境变量配置

创建 `.env.local` 文件：

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/polyrank"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Email (可选)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-password"

# Polymarket API
POLYMARKET_API_URL="https://clob.polymarket.com"

# Redis (可选)
REDIS_URL="redis://localhost:6379"
```

### 数据库初始化

```bash
# 生成 Prisma Client
npx prisma generate

# 运行迁移
npx prisma migrate dev
```

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

## 项目结构

```
polyrank/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   ├── (auth)/            # 认证相关页面
│   ├── leaderboard/       # 排行榜页面
│   ├── user/              # 用户详情页
│   └── layout.tsx         # 根布局
├── components/            # React 组件
│   ├── leaderboard/      # 排行榜组件
│   ├── user/             # 用户相关组件
│   └── common/           # 通用组件
├── lib/                   # 工具函数
│   ├── db.ts             # 数据库连接
│   ├── polymarket.ts     # Polymarket API 客户端
│   └── utils.ts          # 工具函数
├── prisma/                # Prisma 配置
│   └── schema.prisma     # 数据库模型
└── public/                # 静态资源
```

## 开发计划

- [x] 项目初始化
- [ ] UI 框架设置
- [ ] 排行榜模块
- [ ] 用户详情页
- [ ] 订阅与提醒
- [ ] 用户认证
- [ ] 搜索与过滤
- [ ] 数据导出
- [ ] PWA 支持

## 许可证

MIT

