import express from 'express'
import cors from 'cors'
import { prisma } from './lib/db'
import {
  getPositionsLeaderboard,
  getUserPositions,
  getUserTrades,
  getUserActivityData,
  getUserClosedPositions,
  getUserValue,
  getHolders,
  getAllUserValues,
  getClosedPositions,
  calculateUserStatsFromPositions,
  extractUserInfoFromTrades,
  extractUserInfoFromActivity,
} from '../lib/polymarket'

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json())

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 获取交易者列表
app.get('/api/traders', async (req, res) => {
  try {
    const timeframe = (req.query.timeframe as string) || 'monthly'
    const metric = (req.query.metric as string) || 'pnl'
    const limit = parseInt((req.query.limit as string) || '100')

    const traders = await prisma.trader.findMany({
      take: limit,
      orderBy:
        metric === 'pnl'
          ? timeframe === 'daily'
            ? { dailyPnl: 'desc' }
            : timeframe === 'weekly'
            ? { weeklyPnl: 'desc' }
            : timeframe === 'monthly'
            ? { monthlyPnl: 'desc' }
            : { totalPnl: 'desc' }
          : { winRate: 'desc' },
      include: {
        _count: {
          select: { orders: true },
        },
      },
    })

    const formattedTraders = traders.map((trader) => ({
      id: trader.id,
      address: trader.address,
      username: trader.username,
      dailyPnl: Number(trader.dailyPnl),
      weeklyPnl: Number(trader.weeklyPnl),
      monthlyPnl: Number(trader.monthlyPnl),
      totalPnl: Number(trader.totalPnl),
      totalVolume: Number(trader.totalVolume),
      winRate: trader.winRate,
      totalTrades: trader.totalTrades,
      wins: trader.wins,
      losses: trader.losses,
    }))

    res.json({ traders: formattedTraders })
  } catch (error) {
    console.error('Error fetching traders:', error)
    res.status(500).json({ error: 'Failed to fetch traders' })
  }
})

// 获取单个交易者详情
app.get('/api/traders/:address', async (req, res) => {
  try {
    const address = decodeURIComponent(req.params.address)
    const includeRecentTrades = req.query.includeRecentTrades === 'true'
    const includeClosedPositions = req.query.includeClosedPositions === 'true'
    const includeValue = req.query.includeValue === 'true'

    const trader = await prisma.trader.findUnique({
      where: { address },
      include: {
        orders: {
          orderBy: { timestamp: 'desc' },
          take: 100,
        },
      },
    })

    if (!trader) {
      return res.status(404).json({ error: 'Trader not found' })
    }

    let recentActivities = []
    let recentTrades = []
    let closedPositions = []
    let userValue = null
    let userInfo = {}

    if (includeRecentTrades || includeClosedPositions || includeValue) {
      try {
        if (includeRecentTrades) {
          recentActivities = await getUserActivityData(address, { limit: 50 })
          userInfo = extractUserInfoFromActivity(recentActivities)

          if (recentActivities.length === 0) {
            recentTrades = await getUserTrades(address, { limit: 50 })
            userInfo = extractUserInfoFromTrades(recentTrades)
          }
        }

        if (includeClosedPositions) {
          closedPositions = await getUserClosedPositions(address, { limit: 100 })
        }

        if (includeValue) {
          userValue = await getUserValue(address)
        }
      } catch (error) {
        console.error('Failed to fetch additional data:', error)
      }
    }

    res.json({
      trader: {
        ...trader,
        dailyPnl: Number(trader.dailyPnl),
        weeklyPnl: Number(trader.weeklyPnl),
        monthlyPnl: Number(trader.monthlyPnl),
        totalPnl: Number(trader.totalPnl),
        totalVolume: Number(trader.totalVolume),
        orders: trader.orders.map((order) => ({
          ...order,
          amount: Number(order.amount),
          price: Number(order.price),
          pnl: order.pnl ? Number(order.pnl) : null,
        })),
        recentActivities: includeRecentTrades ? recentActivities : undefined,
        recentTrades: includeRecentTrades && recentActivities.length === 0 ? recentTrades : undefined,
        closedPositions: includeClosedPositions ? closedPositions : undefined,
        userValue: includeValue && userValue ? userValue.value : undefined,
        userInfo: (includeRecentTrades || includeClosedPositions) && Object.keys(userInfo).length > 0 ? userInfo : undefined,
      },
    })
  } catch (error) {
    console.error('Error fetching trader:', error)
    res.status(500).json({ error: 'Failed to fetch trader' })
  }
})

// 搜索交易者
app.get('/api/search', async (req, res) => {
  try {
    const query = (req.query.q as string) || ''

    if (!query.trim()) {
      return res.json({ results: [] })
    }

    const traders = await prisma.trader.findMany({
      where: {
        OR: [
          { username: { contains: query, mode: 'insensitive' } },
          { address: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
    })

    const results = traders.map((trader) => ({
      id: trader.id,
      address: trader.address,
      username: trader.username,
      totalPnl: Number(trader.totalPnl),
      winRate: trader.winRate,
      totalTrades: trader.totalTrades,
    }))

    res.json({ results })
  } catch (error) {
    console.error('Error searching:', error)
    res.status(500).json({ error: 'Failed to search' })
  }
})

// 订阅相关 API（简化版，实际需要认证）
app.get('/api/subscriptions', async (req, res) => {
  try {
    // TODO: 实现用户认证
    const userId = 'temp-user-id'
    const subscriptions = await prisma.subscription.findMany({
      where: { userId },
      include: {
        trader: true,
      },
    })

    res.json({ subscriptions })
  } catch (error) {
    console.error('Error fetching subscriptions:', error)
    res.status(500).json({ error: 'Failed to fetch subscriptions' })
  }
})

app.post('/api/subscriptions', async (req, res) => {
  try {
    const userId = 'temp-user-id'
    const { traderAddress, notifyEmail, notifyPush, notifyWeb } = req.body

    const subscriptionCount = await prisma.subscription.count({
      where: { userId },
    })

    if (subscriptionCount >= 3) {
      return res.status(403).json({ error: '免费用户最多可订阅 3 个交易者' })
    }

    let trader = await prisma.trader.findUnique({
      where: { address: traderAddress },
    })

    if (!trader) {
      trader = await prisma.trader.create({
        data: {
          address: traderAddress,
        },
      })
    }

    const subscription = await prisma.subscription.upsert({
      where: {
        userId_traderId: {
          userId,
          traderId: trader.id,
        },
      },
      update: {
        notifyEmail,
        notifyPush,
        notifyWeb,
      },
      create: {
        userId,
        traderId: trader.id,
        notifyEmail,
        notifyPush,
        notifyWeb,
      },
    })

    res.json({ subscription })
  } catch (error) {
    console.error('Error creating subscription:', error)
    res.status(500).json({ error: 'Failed to create subscription' })
  }
})

app.get('/api/subscriptions/check', async (req, res) => {
  try {
    const userId = 'temp-user-id'
    const traderAddress = req.query.trader as string

    if (!traderAddress) {
      return res.json({ subscribed: false })
    }

    const trader = await prisma.trader.findUnique({
      where: { address: traderAddress },
    })

    if (!trader) {
      return res.json({ subscribed: false })
    }

    const subscription = await prisma.subscription.findUnique({
      where: {
        userId_traderId: {
          userId,
          traderId: trader.id,
        },
      },
    })

    res.json({ subscribed: !!subscription })
  } catch (error) {
    console.error('Error checking subscription:', error)
    res.json({ subscribed: false })
  }
})

app.delete('/api/subscriptions/:id', async (req, res) => {
  try {
    const userId = 'temp-user-id'
    const subscription = await prisma.subscription.findUnique({
      where: { id: req.params.id },
    })

    if (!subscription || subscription.userId !== userId) {
      return res.status(404).json({ error: 'Subscription not found' })
    }

    await prisma.subscription.delete({
      where: { id: req.params.id },
    })

    res.json({ success: true })
  } catch (error) {
    console.error('Error deleting subscription:', error)
    res.status(500).json({ error: 'Failed to delete subscription' })
  }
})

// 数据导出
app.get('/api/export/csv', async (req, res) => {
  try {
    const timeframe = (req.query.timeframe as string) || 'monthly'
    const metric = (req.query.metric as string) || 'pnl'

    const traders = await prisma.trader.findMany({
      take: 1000,
      orderBy:
        metric === 'pnl'
          ? timeframe === 'daily'
            ? { dailyPnl: 'desc' }
            : timeframe === 'weekly'
            ? { weeklyPnl: 'desc' }
            : timeframe === 'monthly'
            ? { monthlyPnl: 'desc' }
            : { totalPnl: 'desc' }
          : { winRate: 'desc' },
    })

    const headers = [
      '排名',
      '地址',
      '用户名',
      '日盈利',
      '周盈利',
      '月盈利',
      '总盈利',
      '总交易量',
      '胜率',
      '胜场',
      '败场',
      '总交易数',
    ]

    const rows = traders.map((trader, index) => [
      index + 1,
      trader.address,
      trader.username || '',
      Number(trader.dailyPnl).toFixed(2),
      Number(trader.weeklyPnl).toFixed(2),
      Number(trader.monthlyPnl).toFixed(2),
      Number(trader.totalPnl).toFixed(2),
      Number(trader.totalVolume).toFixed(2),
      trader.winRate.toFixed(2),
      trader.wins,
      trader.losses,
      trader.totalTrades,
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n')

    const BOM = '\uFEFF'
    const csvWithBOM = BOM + csvContent

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="polyrank-${timeframe}-${metric}-${new Date().toISOString().split('T')[0]}.csv"`
    )
    res.send(csvWithBOM)
  } catch (error) {
    console.error('Error exporting CSV:', error)
    res.status(500).json({ error: 'Failed to export CSV' })
  }
})

// 定时同步任务
app.get('/api/cron/sync', async (req, res) => {
  try {
    const authHeader = req.headers.authorization
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    // 这里可以调用同步脚本的逻辑
    // 为了简化，这里只返回成功
    res.json({
      success: true,
      message: 'Sync endpoint - implement sync logic here',
    })
  } catch (error) {
    console.error('Sync error:', error)
    res.status(500).json({ error: 'Failed to sync' })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`)
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`)
})

