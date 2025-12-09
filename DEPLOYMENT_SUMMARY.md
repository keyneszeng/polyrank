# 部署架构总结

## ✅ 已完成的重构

### 1. 后端服务（Render）
- ✅ 创建独立的 Express 服务器 (`server/index.ts`)
- ✅ 所有 Polymarket API 调用使用 `apiClient`（带 API Key）
- ✅ 提供 RESTful API 端点
- ✅ CORS 配置支持前端跨域请求

### 2. 前端（Vercel）
- ✅ Next.js 应用保持不变
- ✅ 前端通过 `NEXT_PUBLIC_API_URL` 调用后端
- ✅ 创建 API 客户端工具 (`lib/api-client.ts`)
- ✅ 更新组件使用后端 API

### 3. API Key 管理
- ✅ 后端使用 `POLYMARKET_API_KEY` 环境变量
- ✅ 所有 API 请求自动添加认证头
- ✅ API Key 不会暴露给前端

### 4. 部署配置
- ✅ `render.yaml` - Render 部署配置
- ✅ `vercel.json` - Vercel 部署配置
- ✅ 详细部署文档

## 📁 项目结构

```
polyrank/
├── server/              # 后端服务（Render）
│   ├── index.ts        # Express 服务器
│   ├── lib/            # 后端专用库
│   │   ├── db.ts       # Prisma 客户端
│   │   └── polymarket.ts # 重新导出
│   ├── package.json    # 后端依赖
│   └── tsconfig.json   # TypeScript 配置
├── app/                # Next.js 前端（Vercel）
├── components/         # React 组件
├── lib/                # 共享库
│   ├── polymarket.ts   # Polymarket API 客户端（使用 API Key）
│   └── api-client.ts   # 前端 API 客户端
├── render.yaml         # Render 配置
└── vercel.json         # Vercel 配置
```

## 🔑 环境变量

### Render (后端)
```env
POLYMARKET_API_KEY=your-public-api-key  # 只需这一个！
DATABASE_URL=postgresql://...
PORT=3001
```

### Vercel (前端)
```env
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
```

## 🚀 部署流程

1. **后端部署到 Render**
   - 连接 GitHub
   - 设置环境变量（包括 `POLYMARKET_API_KEY`）
   - 部署

2. **前端部署到 Vercel**
   - 连接 GitHub
   - 设置 `NEXT_PUBLIC_API_URL` 为后端 URL
   - 部署

3. **完成！**
   - 前端自动调用后端
   - 后端使用 API Key 调用 Polymarket
   - API Key 安全保存在后端

## ✨ 优势

1. **安全性**: API Key 只存在于后端，不会暴露
2. **简单性**: 只需配置一个 API Key
3. **可扩展性**: 后端可以添加缓存、限流等功能
4. **分离关注点**: 前后端独立部署和扩展

