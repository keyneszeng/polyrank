# PolyRank 快速开始指南

## 🚀 5 分钟快速启动

### 步骤 1: 安装依赖

```bash
npm install
```

### 步骤 2: 配置环境变量

创建 `.env.local` 文件（参考 `.env.example`）：

```env
# 必需配置
DATABASE_URL="postgresql://user:password@localhost:5432/polyrank"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# 可选配置
POLYMARKET_API_URL="https://clob.polymarket.com"
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID="your-project-id"
```

**生成 NEXTAUTH_SECRET：**
```bash
openssl rand -base64 32
```

### 步骤 3: 设置数据库

```bash
# 生成 Prisma Client
npx prisma generate

# 创建数据库并运行迁移
npx prisma migrate dev --name init
```

### 步骤 4: 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 🎉

## 📋 功能清单

### ✅ 已实现功能

- [x] 排行榜（盈利/胜率，日/周/月）
- [x] 用户详情页（PnL 图表、订单轨迹）
- [x] 订阅功能（Web/Email/Push 通知）
- [x] 搜索功能
- [x] 数据导出（CSV/PDF）
- [x] 用户认证（Email + Wallet Connect）
- [x] 响应式设计
- [x] 暗黑模式

### ⚠️ 待完善功能

- [ ] Polymarket API 数据集成（需要实际 API）
- [ ] 实时通知推送
- [ ] 数据同步定时任务

## 🔧 开发命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 类型检查
npm run type-check

# 代码检查
npm run lint

# 数据库管理
npx prisma studio          # 打开数据库管理界面
npx prisma migrate dev      # 创建新的迁移
npx prisma migrate deploy   # 应用迁移（生产环境）
```

## 📁 项目结构

```
polyrank/
├── app/              # Next.js 页面和 API 路由
├── components/       # React 组件
├── lib/             # 工具函数和配置
├── prisma/          # 数据库模型
└── public/          # 静态资源
```

## 🐛 常见问题

### 1. 数据库连接失败

确保 PostgreSQL 正在运行，并且 `DATABASE_URL` 配置正确。

### 2. Prisma 错误

运行 `npx prisma generate` 重新生成 Prisma Client。

### 3. 端口被占用

修改 `package.json` 中的 dev 脚本：
```json
"dev": "next dev -p 3001"
```

### 4. 环境变量未生效

确保 `.env.local` 文件在项目根目录，并重启开发服务器。

## 📚 下一步

1. **集成 Polymarket API**
   - 查看 `lib/polymarket.ts`
   - 实现实际的数据获取逻辑
   - 运行 `scripts/sync-traders.ts` 同步数据

2. **配置通知系统**
   - 设置 SMTP（Email 通知）
   - 配置 Web Push（浏览器通知）
   - 实现实时提醒逻辑

3. **部署到生产环境**
   - 参考 `DEPLOYMENT.md`
   - 配置环境变量
   - 设置数据库迁移

## 💡 提示

- 使用 `npx prisma studio` 查看和编辑数据库数据
- 开发时可以使用模拟数据测试 UI
- 查看 `PROJECT_STATUS.md` 了解项目详细状态

## 🆘 需要帮助？

- 查看 `README.md` 了解项目概述
- 查看 `DEPLOYMENT.md` 了解部署步骤
- 查看 `PROJECT_STATUS.md` 了解功能状态

