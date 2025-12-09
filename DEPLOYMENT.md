# 部署指南

## 架构说明

- **前端**: Next.js 应用，部署到 Vercel
- **后端**: Express API 服务，部署到 Render Web Service
- **数据库**: PostgreSQL（可以使用 Render PostgreSQL 或外部数据库）

## 部署步骤

### 1. 后端部署（Render）

1. **创建 Render 账户**
   - 访问 [render.com](https://render.com)
   - 注册/登录账户

2. **创建 Web Service**
   - 点击 "New +" → "Web Service"
   - 连接 GitHub 仓库
   - 选择仓库和分支

3. **配置服务**
   - **Name**: `polyrank-backend`
   - **Environment**: `Node`
   - **Build Command**: `cd server && npm install && npm run build`
   - **Start Command**: `cd server && npm start`
   - **Plan**: Starter (或更高)

4. **设置环境变量**
   ```
   NODE_ENV=production
   PORT=3001
   DATABASE_URL=postgresql://user:password@host:5432/dbname
   POLYMARKET_DATA_API_URL=https://data-api.polymarket.com
   POLYMARKET_API_KEY=your-public-api-key-here
   CRON_SECRET=your-secret-key-here
   ```

5. **部署**
   - 点击 "Create Web Service"
   - Render 会自动构建和部署
   - 等待部署完成，获取服务 URL（如：`https://polyrank-backend.onrender.com`）

### 2. 前端部署（Vercel）

1. **创建 Vercel 账户**
   - 访问 [vercel.com](https://vercel.com)
   - 使用 GitHub 登录

2. **导入项目**
   - 点击 "Add New..." → "Project"
   - 选择 GitHub 仓库
   - 选择仓库和分支

3. **配置项目**
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (根目录)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

4. **设置环境变量**
   ```
   NEXT_PUBLIC_API_URL=https://polyrank-backend.onrender.com
   NEXTAUTH_URL=https://your-vercel-app.vercel.app
   NEXTAUTH_SECRET=your-secret-key-here
   NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your-walletconnect-project-id
   ```

5. **部署**
   - 点击 "Deploy"
   - Vercel 会自动构建和部署
   - 部署完成后会获得 URL（如：`https://polyrank.vercel.app`）

### 3. 数据库设置

#### 选项 1: Render PostgreSQL（推荐）

1. 在 Render 创建 PostgreSQL 数据库
2. 获取连接字符串
3. 在 Web Service 环境变量中设置 `DATABASE_URL`

#### 选项 2: 外部 PostgreSQL

1. 使用其他 PostgreSQL 服务（如 Supabase, Neon）
2. 获取连接字符串
3. 在 Render Web Service 环境变量中设置 `DATABASE_URL`

### 4. 数据库迁移

在 Render Web Service 的 Shell 中运行：

```bash
cd server
npx prisma migrate deploy
npx prisma generate
```

或使用 Render 的构建命令自动运行迁移。

### 5. 配置定时任务

#### 使用 Render Cron Jobs

1. 在 Render 创建 Cron Job
2. **Schedule**: `*/5 * * * *` (每 5 分钟)
3. **Command**: 
   ```bash
   curl -X GET "https://your-backend.onrender.com/api/cron/sync" -H "Authorization: Bearer YOUR_CRON_SECRET"
   ```

#### 或使用外部 Cron 服务

- [cron-job.org](https://cron-job.org)
- [EasyCron](https://www.easycron.com)

## 环境变量说明

### 后端（Render）

| 变量名 | 说明 | 必需 |
|--------|------|------|
| `NODE_ENV` | 环境模式 | 是 |
| `PORT` | 服务端口 | 是 |
| `DATABASE_URL` | PostgreSQL 连接字符串 | 是 |
| `POLYMARKET_DATA_API_URL` | Polymarket API 地址 | 是 |
| `POLYMARKET_API_KEY` | Polymarket Public API Key | 是 |
| `CRON_SECRET` | Cron 任务密钥 | 是 |

### 前端（Vercel）

| 变量名 | 说明 | 必需 |
|--------|------|------|
| `NEXT_PUBLIC_API_URL` | 后端 API URL | 是 |
| `NEXTAUTH_URL` | 应用 URL | 是 |
| `NEXTAUTH_SECRET` | NextAuth 密钥 | 是 |
| `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` | WalletConnect 项目 ID | 否 |

## 获取 Polymarket API Key

1. 访问 Polymarket 开发者平台
2. 注册/登录账户
3. 创建 API Key（选择 Public Key）
4. 复制 API Key 到 Render 环境变量

## 验证部署

1. **检查后端健康状态**
   ```bash
   curl https://your-backend.onrender.com/health
   ```

2. **检查前端**
   - 访问 Vercel 部署的 URL
   - 检查是否能正常加载

3. **测试 API**
   ```bash
   curl https://your-backend.onrender.com/api/traders?limit=10
   ```

## 故障排除

### 后端无法启动

- 检查环境变量是否正确设置
- 检查数据库连接是否正常
- 查看 Render 日志

### 前端无法连接后端

- 检查 `NEXT_PUBLIC_API_URL` 是否正确
- 检查后端 CORS 配置
- 检查后端是否正常运行

### 数据库连接失败

- 检查 `DATABASE_URL` 格式
- 检查数据库是否允许外部连接
- 检查防火墙设置

## 更新部署

### 后端更新

1. 推送代码到 GitHub
2. Render 会自动检测并重新部署

### 前端更新

1. 推送代码到 GitHub
2. Vercel 会自动检测并重新部署

## 监控

- **Render**: 查看服务日志和指标
- **Vercel**: 查看部署日志和分析
- **数据库**: 监控连接数和查询性能

## 成本估算

- **Render Web Service (Starter)**: $7/月
- **Render PostgreSQL (Starter)**: $7/月
- **Vercel (Hobby)**: 免费（有限制）
- **总计**: ~$14/月（使用免费 Vercel）

## 安全建议

1. 使用强密码和密钥
2. 定期轮换 API Key
3. 启用 HTTPS（Render 和 Vercel 自动提供）
4. 限制 API 访问频率
5. 监控异常请求
