# 快速部署指南

## 架构

- **前端**: Vercel (Next.js)
- **后端**: Render (Express API)
- **数据库**: PostgreSQL

## 快速开始

### 1. 后端部署（Render）

1. Fork/Clone 仓库到 GitHub
2. 在 Render 创建新的 Web Service
3. 连接 GitHub 仓库
4. 配置：
   - **Build Command**: `cd server && npm install && npm run build`
   - **Start Command**: `cd server && npm start`
5. 设置环境变量（见下方）
6. 部署

### 2. 前端部署（Vercel）

1. 在 Vercel 导入 GitHub 仓库
2. 配置环境变量（见下方）
3. 部署

## 必需的环境变量

### Render (后端)

```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://...
POLYMARKET_DATA_API_URL=https://data-api.polymarket.com
POLYMARKET_API_KEY=your-public-api-key
CRON_SECRET=your-secret
```

### Vercel (前端)

```env
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your-secret
```

## 获取 API Key

1. 访问 Polymarket 开发者平台
2. 创建 Public API Key
3. 复制到 Render 环境变量

## 数据库迁移

在 Render Shell 中运行：

```bash
cd server
npx prisma migrate deploy
```

## 完成！

访问 Vercel URL 即可使用应用。

