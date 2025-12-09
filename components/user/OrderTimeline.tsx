'use client'

import { Box, Typography, Chip, Paper, Divider } from '@mui/material'
import { TrendingUp, TrendingDown } from '@mui/icons-material'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'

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

export function OrderTimeline({ orders }: { orders: OrderData[] }) {
  const formatCurrency = (value: number) => {
    if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`
    return `$${value.toFixed(2)}`
  }

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'yyyy-MM-dd HH:mm', { locale: zhCN })
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        订单轨迹 ({orders.length})
      </Typography>
      <Box sx={{ mt: 2 }}>
        {orders.map((order, index) => (
          <Box key={order.id}>
            <Paper
              sx={{
                p: 2,
                mb: 2,
                borderLeft: `4px solid ${order.pnl && order.pnl >= 0 ? '#10b981' : '#ef4444'}`,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {order.marketTitle}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(order.timestamp)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {order.marketCategory && (
                    <Chip label={order.marketCategory} size="small" variant="outlined" />
                  )}
                  <Chip
                    label={order.side === 'buy' ? '买入' : '卖出'}
                    size="small"
                    color={order.side === 'buy' ? 'primary' : 'secondary'}
                  />
                  <Chip
                    label={order.outcome === 'yes' ? 'Yes' : 'No'}
                    size="small"
                    variant="outlined"
                  />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Typography variant="body2">
                  金额: <strong>{formatCurrency(order.amount)}</strong>
                </Typography>
                <Typography variant="body2">
                  价格: <strong>{(order.price * 100).toFixed(2)}%</strong>
                </Typography>
                {order.pnl !== null && order.pnl !== undefined && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {order.pnl >= 0 ? (
                      <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
                    ) : (
                      <TrendingDown sx={{ fontSize: 16, color: 'error.main' }} />
                    )}
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color={order.pnl >= 0 ? 'success.main' : 'error.main'}
                    >
                      {formatCurrency(order.pnl)}
                    </Typography>
                  </Box>
                )}
                {order.result && (
                  <Chip
                    label={order.result === 'win' ? '获胜' : '失败'}
                    size="small"
                    color={order.result === 'win' ? 'success' : 'error'}
                  />
                )}
              </Box>
            </Paper>
            {index < orders.length - 1 && <Divider sx={{ mb: 2 }} />}
          </Box>
        ))}
      </Box>
    </Box>
  )
}

