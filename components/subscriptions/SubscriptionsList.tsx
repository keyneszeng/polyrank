'use client'

import { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Chip,
  Alert,
} from '@mui/material'
import { Delete as DeleteIcon, TrendingUp } from '@mui/icons-material'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Subscription {
  id: string
  trader: {
    id: string
    address: string
    username?: string
    totalPnl: number
    winRate: number
    totalTrades: number
  }
  notifyEmail: boolean
  notifyPush: boolean
  notifyWeb: boolean
}

export function SubscriptionsList() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/subscriptions')
      const data = await response.json()
      setSubscriptions(data.subscriptions || [])
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error)
      toast.error('加载订阅列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleUnsubscribe = async (subscriptionId: string) => {
    try {
      const response = await fetch(`/api/subscriptions/${subscriptionId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('取消订阅成功')
        fetchSubscriptions()
      } else {
        toast.error('取消订阅失败')
      }
    } catch (error) {
      console.error('Failed to unsubscribe:', error)
      toast.error('取消订阅失败')
    }
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`
    return `$${value.toFixed(2)}`
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (subscriptions.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          暂无订阅
        </Typography>
        <Typography variant="body2" color="text.secondary">
          在交易者详情页点击"订阅"按钮开始跟踪
        </Typography>
      </Paper>
    )
  }

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 3 }}>
        您已订阅 {subscriptions.length} 个交易者。免费用户最多可订阅 3 个。
      </Alert>

      <Grid container spacing={2}>
        {subscriptions.map((subscription) => (
          <Grid item xs={12} sm={6} md={4} key={subscription.id}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Link
                    href={`/user/${subscription.trader.address}`}
                    style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {subscription.trader.username?.[0]?.toUpperCase() ||
                          subscription.trader.address[2]?.toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {subscription.trader.username || formatAddress(subscription.trader.address)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatAddress(subscription.trader.address)}
                        </Typography>
                      </Box>
                    </Box>
                  </Link>
                  <IconButton
                    size="small"
                    onClick={() => handleUnsubscribe(subscription.id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                  <Chip
                    label={`盈利: ${formatCurrency(subscription.trader.totalPnl)}`}
                    size="small"
                    color={subscription.trader.totalPnl >= 0 ? 'success' : 'error'}
                    icon={<TrendingUp />}
                  />
                  <Chip
                    label={`胜率: ${subscription.trader.winRate.toFixed(1)}%`}
                    size="small"
                    variant="outlined"
                  />
                </Box>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {subscription.notifyWeb && (
                    <Chip label="Web" size="small" variant="outlined" />
                  )}
                  {subscription.notifyEmail && (
                    <Chip label="Email" size="small" variant="outlined" />
                  )}
                  {subscription.notifyPush && (
                    <Chip label="Push" size="small" variant="outlined" />
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

