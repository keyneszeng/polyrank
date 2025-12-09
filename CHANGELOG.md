# 更新日志

## [1.4.0] - 2024-01-XX

### 新增
- ✅ 集成持仓者 API (`/holders` 端点)
- ✅ 集成用户价值 API (`/value` 端点)
- ✅ 集成已关闭持仓 API (`/closed-positions` 端点)
- ✅ 使用已关闭持仓计算真实的已实现盈亏和胜率
- ✅ 使用 value API 获取用户总价值
- ✅ 用户详情 API 支持获取已关闭持仓和用户价值

### 改进
- 🔄 胜率计算基于已关闭持仓的 `realizedPnl`（更准确）
- 🔄 总盈亏使用 value API 的数据（更准确）
- 🔄 同步脚本获取更全面的用户数据

### 技术细节
- 新增 `getHolders()`, `getUserValue()`, `getClosedPositions()` 函数
- 更新数据同步流程，包含已关闭持仓和用户价值
- 改进胜率计算逻辑，区分已实现和未实现盈亏

## [1.3.0] - 2024-01-XX

### 新增
- ✅ 集成活动数据 API (`/activity` 端点)
- ✅ 优先使用 Activity API 获取用户活动（比 Trades API 更全面）
- ✅ 从活动数据中提取用户信息
- ✅ 支持多种活动类型（trade, position 等）
- ✅ 自动回退机制：Activity API → Trades API → Positions API

### 改进
- 🔄 更新数据同步流程，优先使用 Activity API
- 🔄 改进用户信息提取逻辑，支持从多个数据源提取
- 🔄 优化订单保存逻辑，处理不同数据格式

## [1.2.0] - 2024-01-XX

### 新增
- ✅ 集成交易历史 API (`/trades` 端点)
- ✅ 获取详细的买卖交易记录
- ✅ 优先使用交易数据保存订单（比持仓数据更准确）
- ✅ 支持获取用户作为 taker 的交易
- ✅ 用户详情 API 支持获取最新交易数据
- ✅ 从交易数据中提取用户信息（名称、头像、简介）
- ✅ 数据库模型支持用户详细信息（name, pseudonym, bio, profileImage）

### 改进
- 🔄 更新交易数据类型定义以匹配新的 API 格式
- 🔄 正确处理时间戳（Unix 秒级时间戳）
- 🔄 自动更新交易者的用户名和头像信息

### 改进
- 🔄 同步脚本优先使用交易数据，持仓数据作为备用
- 🔄 订单记录包含更多详细信息（title, slug, eventSlug）
- 🔄 改进订单时间戳的准确性

### 技术细节
- 新增 `getTrades()` 和 `getUserTrades()` 函数
- 更新 `getUserActivity()` 使用新的 Trades API
- 交易数据包含完整的买卖信息（taker, maker, side, amount, price）

## [1.1.0] - 2024-01-XX

### 新增
- ✅ 集成真实的 Polymarket Data API (`/positions` 端点)
- ✅ 使用真实的 PnL 数据（`cashPnl`, `realizedPnl`）
- ✅ 基于已实现盈亏计算胜率
- ✅ 支持详细的持仓数据字段（title, slug, icon 等）
- ✅ 自动同步定时任务端点 (`/api/cron/sync`)

### 改进
- 🔄 更新类型定义以匹配新的 API 响应格式
- 🔄 改进数据同步脚本，使用真实数据而非估算
- 🔄 优化用户统计计算逻辑

### 变更
- ⚠️ API 响应格式变更：从包装对象改为直接数组
- ⚠️ 用户标识字段从 `user` 改为 `proxyWallet`
- ⚠️ 持仓价值字段从 `value` 改为 `currentValue`

### 技术细节
- 新增 `calculateUserStatsFromPositions()` 函数
- 更新 `getPositionsLeaderboard()` 以处理新的响应格式
- 改进订单保存逻辑，包含更多字段（title, category, pnl, result）

## [1.0.0] - 2024-01-XX

### 初始版本
- ✅ 项目基础架构
- ✅ 排行榜模块
- ✅ 用户详情页
- ✅ 订阅功能
- ✅ 搜索功能
- ✅ 数据导出
- ✅ 用户认证

