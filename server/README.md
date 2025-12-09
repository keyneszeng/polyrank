# PolyRank Backend Server

独立的后端 API 服务，部署到 Render。

## 本地开发

```bash
# 安装依赖
npm install

# 开发模式（自动重启）
npm run dev

# 构建
npm run build

# 启动生产服务器
npm start
```

## 环境变量

创建 `.env` 文件：

```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/polyrank
POLYMARKET_DATA_API_URL=https://data-api.polymarket.com
POLYMARKET_API_KEY=your-public-api-key-here
CRON_SECRET=your-cron-secret
```

## 部署到 Render

1. 连接 GitHub 仓库
2. 设置环境变量
3. Build Command: `cd server && npm install && npm run build`
4. Start Command: `cd server && npm start`

## API 端点

- `GET /health` - 健康检查
- `GET /api/traders` - 获取交易者列表
- `GET /api/traders/:address` - 获取交易者详情
- `GET /api/search` - 搜索交易者
- `GET /api/subscriptions` - 获取订阅列表
- `POST /api/subscriptions` - 创建订阅
- `GET /api/export/csv` - 导出 CSV
- `GET /api/cron/sync` - 同步数据（需要认证）

