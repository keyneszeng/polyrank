# 快速部署指南

## 前提条件

1. GitHub 账户
2. Render 账户（免费试用）
3. Vercel 账户（免费）
4. Polymarket Public API Key

## 5 分钟部署

### 步骤 1: 准备代码

```bash
# 克隆仓库
git clone <your-repo>
cd polyrank

# 确保所有文件已提交
git add .
git commit -m "Ready for deployment"
git push
```

### 步骤 2: 部署后端（Render）

1. 访问 [render.com](https://render.com) 并登录
2. 点击 "New +" → "Web Service"
3. 连接 GitHub 仓库
4. 配置：
   - **Name**: `polyrank-backend`
   - **Environment**: `Node`
   - **Region**: 选择最近的区域
   - **Branch**: `main` (或你的主分支)
   - **Root Directory**: `server`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. 点击 "Advanced" → 添加环境变量：
   ```
   NODE_ENV=production
   PORT=3001
   DATABASE_URL=<你的数据库URL>
   POLYMARKET_DATA_API_URL=https://data-api.polymarket.com
   POLYMARKET_API_KEY=<你的API密钥>
   CRON_SECRET=<生成一个随机字符串>
   ```
6. 点击 "Create Web Service"
7. 等待部署完成，复制服务 URL（如：`https://polyrank-backend.onrender.com`）

### 步骤 3: 设置数据库

#### 选项 A: Render PostgreSQL（推荐）

1. 在 Render 创建 PostgreSQL 数据库
2. 复制连接字符串
3. 在 Web Service 环境变量中更新 `DATABASE_URL`

#### 选项 B: 外部数据库

使用 Supabase、Neon 或其他 PostgreSQL 服务。

### 步骤 4: 运行数据库迁移

在 Render Web Service 的 Shell 中：

```bash
cd server
npx prisma migrate deploy
npx prisma generate
```

### 步骤 5: 部署前端（Vercel）

1. 访问 [vercel.com](https://vercel.com) 并登录
2. 点击 "Add New..." → "Project"
3. 导入 GitHub 仓库
4. 配置：
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
5. 添加环境变量：
   ```
   NEXT_PUBLIC_API_URL=https://polyrank-backend.onrender.com
   NEXTAUTH_URL=https://your-app.vercel.app
   NEXTAUTH_SECRET=<生成一个随机字符串>
   NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=<可选>
   ```
6. 点击 "Deploy"
7. 等待部署完成

### 步骤 6: 更新后端 CORS（如果需要）

如果前端和后端域名不同，确保后端允许跨域请求（已配置）。

### 步骤 7: 测试

1. 访问 Vercel URL
2. 检查是否能正常加载
3. 测试 API 调用

## 获取 Polymarket API Key

1. 访问 Polymarket 开发者平台
2. 注册/登录
3. 创建 API Key（选择 Public Key）
4. 复制到 Render 环境变量

## 故障排除

### 后端无法启动
- 检查环境变量
- 查看 Render 日志
- 确认数据库连接

### 前端无法连接后端
- 检查 `NEXT_PUBLIC_API_URL`
- 确认后端 URL 正确
- 检查 CORS 设置

### 数据库错误
- 确认 `DATABASE_URL` 格式正确
- 运行 `npx prisma migrate deploy`
- 检查数据库是否可访问

## 完成！

现在你的应用已经部署完成：
- 前端: `https://your-app.vercel.app`
- 后端: `https://your-backend.onrender.com`

享受使用 PolyRank！🎉

