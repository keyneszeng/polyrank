'use client'

import { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Grid,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Tabs,
  Tab,
  Button,
} from '@mui/material'
import {
  TrendingUp,
  TrendingDown,
  EmojiEvents,
  Notifications,
  NotificationsActive,
} from '@mui/icons-material'
import { PnlChart } from './PnlChart'
import { OrderTimeline } from './OrderTimeline'
import { SubscribeDialog } from './SubscribeDialog'
import toast from 'react-hot-toast'

interface TraderData {
  id: string
  address: string
  username?: string
  totalPnl: number
  dailyPnl: number
  weeklyPnl: number
  monthlyPnl: number
  totalVolume: number
  winRate: number
  totalTrades: number
  wins: number
  losses: number
  avgHoldTime?: number
  maxWin?: number
  maxLoss?: number
  orders: OrderData[]
}

interface OrderData {
  id: string
  marketId: string
  marketTitle: string
  marketCategory?: string
  side: string
  outcome: string
  amount: number
  price: number
  timestamp: string
  result?: string
  pnl?: number
}

export function UserProfile({ address }: { address: string }) {
  const [trader, setTrader] = useState<TraderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [tabValue, setTabValue] = useState(0)
  const [subscribeOpen, setSubscribeOpen] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)

  useEffect(() => {
    fetchTrader()
    checkSubscription()
  }, [address])

  const fetchTrader = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/traders/${encodeURIComponent(address)}`)
      const data = await response.json()
      if (data.trader) {
        setTrader(data.trader)
      }
    } catch (error) {
      console.error('Failed to fetch trader:', error)
      toast.error('加载用户数据失败')
    } finally {
      setLoading(false)
    }
  }

  const checkSubscription = async () => {
    try {
      const response = await fetch(`/api/subscriptions/check?trader=${encodeURIComponent(address)}`)
      const data = await response.json()
      setIsSubscribed(data.subscribed || false)
    } catch (error) {
      console.error('Failed to check subscription:', error)
    }
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`
    return `$${value.toFixed(2)}`
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!trader) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          用户未找到
        </Typography>
      </Paper>
    )
  }

  return (
    <Box>
      {/* 用户信息卡片 */}
      <Paper sx={{ p: 4, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', fontSize: 32 }}>
              {trader.username?.[0]?.toUpperCase() || trader.address[2]?.toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                {trader.username || formatAddress(trader.address)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                {trader.address}
              </Typography>
            </Box>
          </Box>
          <Button
            variant={isSubscribed ? 'outlined' : 'contained'}
            startIcon={isSubscribed ? <NotificationsActive /> : <Notifications />}
            onClick={() => setSubscribeOpen(true)}
          >
            {isSubscribed ? '已订阅' : '订阅'}
          </Button>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  总盈利
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight={700}
                  color={trader.totalPnl >= 0 ? 'success.main' : 'error.main'}
                >
                  {formatCurrency(trader.totalPnl)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  胜率
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {trader.winRate.toFixed(1)}%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {trader.wins} 胜 / {trader.losses} 负
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  总交易量
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {formatCurrency(trader.totalVolume)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {trader.totalTrades} 笔交易
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  月盈利
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight={700}
                  color={trader.monthlyPnl >= 0 ? 'success.main' : 'error.main'}
                >
                  {formatCurrency(trader.monthlyPnl)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* 标签页 */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="PnL 曲线" />
          <Tab label="订单轨迹" />
          <Tab label="统计信息" />
        </Tabs>
      </Paper>

      {/* 内容区域 */}
      {tabValue === 0 && trader.orders.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <PnlChart orders={trader.orders} />
        </Paper>
      )}

      {tabValue === 1 && (
        <Paper sx={{ p: 3 }}>
          <OrderTimeline orders={trader.orders} />
        </Paper>
      )}

      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                盈利统计
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">日盈利</Typography>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color={trader.dailyPnl >= 0 ? 'success.main' : 'error.main'}
                  >
                    {formatCurrency(trader.dailyPnl)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">周盈利</Typography>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color={trader.weeklyPnl >= 0 ? 'success.main' : 'error.main'}
                  >
                    {formatCurrency(trader.weeklyPnl)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">月盈利</Typography>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color={trader.monthlyPnl >= 0 ? 'success.main' : 'error.main'}
                  >
                    {formatCurrency(trader.monthlyPnl)}
                  </Typography>
                </Box>
                {trader.maxWin && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">最大单笔盈利</Typography>
                    <Typography variant="body2" fontWeight={600} color="success.main">
                      {formatCurrency(trader.maxWin)}
                    </Typography>
                  </Box>
                )}
                {trader.maxLoss && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">最大单笔亏损</Typography>
                    <Typography variant="body2" fontWeight={600} color="error.main">
                      {formatCurrency(trader.maxLoss)}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                交易统计
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">总交易数</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {trader.totalTrades}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">胜场</Typography>
                  <Typography variant="body2" fontWeight={600} color="success.main">
                    {trader.wins}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">败场</Typography>
                  <Typography variant="body2" fontWeight={600} color="error.main">
                    {trader.losses}
                  </Typography>
                </Box>
                {trader.avgHoldTime && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">平均持仓时间</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {Math.floor(trader.avgHoldTime / 3600)} 小时
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      <SubscribeDialog
        open={subscribeOpen}
        onClose={() => setSubscribeOpen(false)}
        traderAddress={address}
        traderName={trader.username || formatAddress(trader.address)}
        onSubscribe={() => {
          setIsSubscribed(true)
          setSubscribeOpen(false)
        }}
      />
    </Box>
  )
}

