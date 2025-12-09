# Polymarket API 集成文档

## API 端点

### 1. 活动数据 API

**端点**: `GET https://data-api.polymarket.com/activity`

**用途**: 获取交易活动数据，包含各种类型的活动记录

**参数**:
- `limit` (number): 返回数量限制，默认 100
- `sortBy` (string): 排序字段，可选 `TIMESTAMP`, `SIZE`, `VALUE`
- `sortDirection` (string): 排序方向，`ASC` 或 `DESC`
- `user` (string, 可选): 用户地址（过滤特定用户的活动）
- `market` (string, 可选): 市场 ID
- `conditionId` (string, 可选): 条件 ID
- `cursor` (string, 可选): 分页游标

**示例请求**:
```bash
curl --request GET \
  --url 'https://data-api.polymarket.com/activity?limit=100&sortBy=TIMESTAMP&sortDirection=DESC'
```

**响应格式**:
```json
[
  {
    "proxyWallet": "0x56687bf447db6ffa42ffe2204a05edaa20f55839",
    "timestamp": 1704067200,
    "conditionId": "0xdd22472e552920b8438158ea7238bfadfa4f736aa4cee91a6b86c39ead110917",
    "type": "TRADE",
    "size": 123,
    "usdcSize": 79.95,
    "transactionHash": "0x...",
    "price": 0.65,
    "asset": "0x...",
    "side": "BUY",
    "outcomeIndex": 0,
    "title": "Market Title",
    "slug": "market-slug",
    "icon": "https://...",
    "eventSlug": "event-slug",
    "outcome": "Yes",
    "name": "User Name",
    "pseudonym": "User Pseudonym",
    "bio": "User bio",
    "profileImage": "https://...",
    "profileImageOptimized": "https://..."
  }
]
```

**重要字段说明**:
- `proxyWallet`: 用户钱包地址
- `type`: 活动类型（大写），如 "TRADE", "POSITION" 等
- `size`: 交易数量（代币数量）
- `usdcSize`: USDC 金额（实际交易金额）
- `price`: 交易价格
- `side`: 交易方向，`BUY` 或 `SELL`（大写）
- `timestamp`: Unix 时间戳（秒）
- `transactionHash`: 交易哈希（唯一标识）
- `conditionId`: 条件 ID（市场标识）
- `outcomeIndex`: 结果索引

**使用场景**:
- 获取用户的完整活动历史
- 构建活动时间线
- 跟踪实时交易活动
- 提取用户信息

**注意事项**:
- `timestamp` 是 Unix 时间戳（秒），需要乘以 1000 转换为 Date 对象
- `side` 字段为大写（`BUY`/`SELL`），需要转换为小写存储
- `type` 字段为大写字符串（如 `"TRADE"`），只处理 `type === "TRADE"` 的活动
- `usdcSize` 是 USDC 金额，可用于计算实际交易价值
- `size` 是代币数量，`usdcSize` 是 USDC 金额（size * price）
- 用户信息字段（name, pseudonym, bio, profileImage）可能不是每条活动都包含

### 2. 交易历史 API

**端点**: `GET https://data-api.polymarket.com/trades`

**用途**: 获取交易历史数据，包含详细的买卖记录

**参数**:
- `limit` (number): 返回数量限制，默认 100
- `takerOnly` (boolean): 只返回作为 taker 的交易
- `makerOnly` (boolean): 只返回作为 maker 的交易
- `user` (string): 用户地址（过滤特定用户的交易）
- `market` (string): 市场 ID
- `conditionId` (string): 条件 ID
- `cursor` (string, 可选): 分页游标

**示例请求**:
```bash
curl --request GET \
  --url 'https://data-api.polymarket.com/trades?limit=100&takerOnly=true'
```

**响应格式**:
```json
[
  {
    "proxyWallet": "0x56687bf447db6ffa42ffe2204a05edaa20f55839",
    "side": "BUY",
    "asset": "0x...",
    "conditionId": "0xdd22472e552920b8438158ea7238bfadfa4f736aa4cee91a6b86c39ead110917",
    "size": 123,
    "price": 0.65,
    "timestamp": 1704067200,
    "title": "Market Title",
    "slug": "market-slug",
    "icon": "https://...",
    "eventSlug": "event-slug",
    "outcome": "Yes",
    "outcomeIndex": 0,
    "name": "User Name",
    "pseudonym": "User Pseudonym",
    "bio": "User bio",
    "profileImage": "https://...",
    "profileImageOptimized": "https://...",
    "transactionHash": "0x..."
  }
]
```

**重要字段说明**:
- `proxyWallet`: 用户钱包地址
- `side`: 交易方向，`BUY` 或 `SELL`
- `size`: 交易数量
- `price`: 交易价格
- `timestamp`: Unix 时间戳（秒）
- `transactionHash`: 交易哈希（用于唯一标识）
- `name`, `pseudonym`, `bio`, `profileImage`: 用户信息（如果可用）

**使用场景**:
- 获取用户的完整交易历史
- 构建订单时间线
- 计算准确的交易统计
- 跟踪实时交易活动
- 提取用户信息（名称、头像等）

**注意事项**:
- `timestamp` 是 Unix 时间戳（秒），需要转换为 Date 对象时乘以 1000
- `side` 字段值为 `BUY` 或 `SELL`（大写），需要转换为小写存储
- 用户信息（name, pseudonym, bio, profileImage）可能不是每条交易都包含，需要从交易数据中提取

### 2. 持仓者 API

**端点**: `GET https://data-api.polymarket.com/holders`

**用途**: 获取特定代币的持仓者列表

**参数**:
- `limit` (number): 返回数量限制，默认 100
- `minBalance` (number): 最小持仓余额，默认 1
- `token` (string, 可选): 代币地址

**示例请求**:
```bash
curl --request GET \
  --url 'https://data-api.polymarket.com/holders?limit=100&minBalance=1'
```

**响应格式**:
```json
[
  {
    "token": "0x...",
    "holders": [
      {
        "proxyWallet": "0x56687bf447db6ffa42ffe2204a05edaa20f55839",
        "bio": "User bio",
        "asset": "0x...",
        "pseudonym": "User Pseudonym",
        "amount": 123,
        "displayUsernamePublic": true,
        "outcomeIndex": 0,
        "name": "User Name",
        "profileImage": "https://...",
        "profileImageOptimized": "https://..."
      }
    ]
  }
]
```

### 3. 用户价值 API

**端点**: `GET https://data-api.polymarket.com/value`

**用途**: 获取用户的总价值

**参数**:
- `user` (string, 可选): 用户地址（过滤特定用户）

**示例请求**:
```bash
curl --request GET \
  --url 'https://data-api.polymarket.com/value?user=0x...'
```

**响应格式**:
```json
[
  {
    "user": "0x56687bf447db6ffa42ffe2204a05edaa20f55839",
    "value": 12345.67
  }
]
```

### 4. 已关闭持仓 API

**端点**: `GET https://data-api.polymarket.com/closed-positions`

**用途**: 获取已关闭的持仓数据，按已实现盈亏排序

**参数**:
- `limit` (number): 返回数量限制，默认 10
- `sortBy` (string): 排序字段，可选 `REALIZEDPNL`, `TIMESTAMP`, `TOTALBOUGHT`
- `sortDirection` (string): 排序方向，`ASC` 或 `DESC`
- `user` (string, 可选): 用户地址（过滤特定用户）
- `cursor` (string, 可选): 分页游标

**示例请求**:
```bash
curl --request GET \
  --url 'https://data-api.polymarket.com/closed-positions?limit=10&sortBy=REALIZEDPNL&sortDirection=DESC'
```

**响应格式**:
```json
[
  {
    "proxyWallet": "0x56687bf447db6ffa42ffe2204a05edaa20f55839",
    "asset": "0x...",
    "conditionId": "0xdd22472e552920b8438158ea7238bfadfa4f736aa4cee91a6b86c39ead110917",
    "avgPrice": 0.65,
    "totalBought": 100,
    "realizedPnl": 20,
    "curPrice": 0.70,
    "timestamp": 1704067200,
    "title": "Market Title",
    "slug": "market-slug",
    "icon": "https://...",
    "eventSlug": "event-slug",
    "outcome": "Yes",
    "outcomeIndex": 0,
    "oppositeOutcome": "No",
    "oppositeAsset": "0x...",
    "endDate": "2024-12-31T23:59:59Z"
  }
]
```

**重要字段说明**:
- `realizedPnl`: 已实现盈亏（用于计算胜率）
- `totalBought`: 总买入金额
- `timestamp`: Unix 时间戳（秒）
- `endDate`: 持仓结束日期

**使用场景**:
- 计算真实的已实现盈亏
- 计算准确的胜率（基于已关闭持仓）
- 分析历史交易表现

### 5. 持仓排行 API

**端点**: `GET https://data-api.polymarket.com/positions`

**用途**: 获取持仓排行数据，用于构建交易者排行榜

**参数**:
- `sizeThreshold` (number): 最小持仓阈值，默认 1
- `limit` (number): 返回数量限制，默认 100
- `sortBy` (string): 排序字段，可选 `TOKENS` 或 `VALUE`
- `sortDirection` (string): 排序方向，`ASC` 或 `DESC`
- `cursor` (string, 可选): 分页游标

**示例请求**:
```bash
curl --request GET \
  --url 'https://data-api.polymarket.com/positions?sizeThreshold=1&limit=100&sortBy=TOKENS&sortDirection=DESC'
```

**响应格式**:
```json
[
  {
    "proxyWallet": "0x56687bf447db6ffa42ffe2204a05edaa20f55839",
    "asset": "0x...",
    "conditionId": "0xdd22472e552920b8438158ea7238bfadfa4f736aa4cee91a6b86c39ead110917",
    "size": 123,
    "avgPrice": 0.65,
    "initialValue": 100,
    "currentValue": 120,
    "cashPnl": 20,
    "percentPnl": 20.0,
    "totalBought": 150,
    "realizedPnl": 15,
    "percentRealizedPnl": 15.0,
    "curPrice": 0.70,
    "redeemable": true,
    "mergeable": true,
    "title": "Market Title",
    "slug": "market-slug",
    "icon": "https://...",
    "eventSlug": "event-slug",
    "outcome": "Yes",
    "outcomeIndex": 0,
    "oppositeOutcome": "No",
    "oppositeAsset": "0x...",
    "endDate": "2024-12-31T23:59:59Z",
    "negativeRisk": false
  }
]
```

**重要字段说明**:
- `proxyWallet`: 用户钱包地址（用于标识交易者）
- `cashPnl`: 现金盈亏（已实现 + 未实现）
- `realizedPnl`: 已实现盈亏
- `currentValue`: 当前持仓价值
- `totalBought`: 总买入金额
- `winRate`: 通过 `realizedPnl > 0` 判断获胜

## 实现说明

### 数据同步流程

1. **获取持仓数据**: 使用 `getPositionsLeaderboard()` 获取排行数据
2. **聚合用户数据**: 按用户地址聚合持仓信息
3. **获取活动数据**: 优先使用 `getUserActivityData()` 获取用户活动记录
4. **获取交易历史**: 如果没有活动数据，使用 `getUserTrades()` 获取交易记录
5. **获取已关闭持仓**: 使用 `getUserClosedPositions()` 获取已关闭持仓（用于计算真实胜率）
6. **获取用户价值**: 使用 `getUserValue()` 获取用户总价值
7. **提取用户信息**: 从活动或交易数据中提取用户信息（名称、头像等）
8. **计算统计数据**: 
   - 总交易量（totalVolume）
   - 持仓价值（currentValue）
   - 持仓数量（size）
   - 真实盈亏（使用 value API 或 cashPnl）
   - 已实现盈亏（realizedPnl，来自已关闭持仓）
   - 胜率（基于已关闭持仓的 realizedPnl）
9. **保存订单**: 优先保存活动数据，其次交易数据，最后使用持仓数据
10. **更新数据库**: 将数据保存到 PostgreSQL，包括用户信息和准确的胜率统计

### 当前实现

✅ **已实现**: 使用真实的 API 数据计算：
- **PnL 计算**: 使用 `cashPnl` 字段（包含已实现和未实现盈亏）
- **已实现盈亏**: 使用 `realizedPnl` 字段
- **胜率计算**: 基于 `realizedPnl > 0` 判断获胜
- **交易量**: 使用 `totalBought` 字段
- **持仓价值**: 使用 `currentValue` 字段

⚠️ **注意事项**:
- 时间范围过滤基于 `endDate` 字段
- 如果持仓没有 `endDate`，会包含在所有时间范围内
- 需要进一步优化时间范围判断逻辑

### 改进方向

1. **获取订单历史**
   - 需要找到获取用户订单历史的 API
   - 或使用 The Graph 查询区块链事件

2. **计算真实 PnL**
   - 跟踪每个订单的买入价格
   - 计算卖出或结算时的盈亏
   - 区分已实现和未实现盈亏

3. **胜率计算**
   - 需要获取已结算市场的订单
   - 判断订单结果（赢/输）
   - 计算胜率统计

## 定时同步

### 使用 Cron Job

设置定时任务每 5 分钟调用同步端点：

```bash
# 使用 cron
*/5 * * * * curl -X GET "https://your-domain.com/api/cron/sync" -H "Authorization: Bearer YOUR_CRON_SECRET"
```

### 使用 Vercel Cron Jobs

在 `vercel.json` 中配置：

```json
{
  "crons": [{
    "path": "/api/cron/sync",
    "schedule": "*/5 * * * *"
  }]
}
```

### 手动触发

```bash
# 使用脚本
npx tsx scripts/sync-traders.ts

# 或调用 API
curl -X GET "http://localhost:3000/api/cron/sync" \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## 环境变量

```env
POLYMARKET_DATA_API_URL="https://data-api.polymarket.com"
CRON_SECRET="your-secret-key"
```

## 错误处理

API 调用失败时会：
1. 记录错误日志
2. 返回空数据而不是抛出异常
3. 继续处理其他交易者

## 性能优化

1. **批量处理**: 使用批量插入优化数据库操作
2. **缓存**: 使用 Redis 缓存频繁查询的数据
3. **分页**: 处理大量数据时使用 cursor 分页
4. **并发控制**: 限制并发 API 请求数量

## 相关文件

- `lib/polymarket.ts` - API 客户端实现
- `app/api/cron/sync/route.ts` - 同步端点
- `scripts/sync-traders.ts` - 同步脚本

