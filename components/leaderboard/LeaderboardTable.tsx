'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Typography,
  Chip,
  Box,
  CircularProgress,
  TablePagination,
} from '@mui/material'
import { TrendingUp, TrendingDown, EmojiEvents } from '@mui/icons-material'

type Timeframe = 'daily' | 'weekly' | 'monthly' | 'all'
type Metric = 'pnl' | 'winrate'

interface TraderData {
  id: string
  address: string
  username?: string
  dailyPnl: number
  weeklyPnl: number
  monthlyPnl: number
  totalPnl: number
  totalVolume: number
  winRate: number
  totalTrades: number
  wins: number
  losses: number
}

export function LeaderboardTable({ timeframe, metric }: { timeframe: Timeframe; metric: Metric }) {
  const [traders, setTraders] = useState<TraderData[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(25)

  useEffect(() => {
    fetchTraders()
  }, [timeframe, metric])

  const fetchTraders = async () => {
    setLoading(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await fetch(`${apiUrl}/api/traders?timeframe=${timeframe}&metric=${metric}`)
      const data = await response.json()
      setTraders(data.traders || [])
    } catch (error) {
      console.error('Failed to fetch traders:', error)
    } finally {
      setLoading(false)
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

  const getPnlValue = (trader: TraderData) => {
    switch (timeframe) {
      case 'daily':
        return trader.dailyPnl
      case 'weekly':
        return trader.weeklyPnl
      case 'monthly':
        return trader.monthlyPnl
      default:
        return trader.totalPnl
    }
  }

  const sortedTraders = [...traders].sort((a, b) => {
    if (metric === 'pnl') {
      return getPnlValue(b) - getPnlValue(a)
    } else {
      return b.winRate - a.winRate
    }
  })

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <TableContainer component={Paper} sx={{ bgcolor: 'background.paper' }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>排名</TableCell>
            <TableCell>用户</TableCell>
            {metric === 'pnl' ? (
              <>
                <TableCell align="right">日盈利</TableCell>
                <TableCell align="right">周盈利</TableCell>
                <TableCell align="right">月盈利</TableCell>
                <TableCell align="right">总盈利</TableCell>
                <TableCell align="right">总交易量</TableCell>
              </>
            ) : (
              <>
                <TableCell align="right">胜率</TableCell>
                <TableCell align="right">胜场</TableCell>
                <TableCell align="right">败场</TableCell>
                <TableCell align="right">总交易</TableCell>
                <TableCell align="right">总盈利</TableCell>
              </>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedTraders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((trader, index) => {
            const rank = page * rowsPerPage + index + 1
            const pnlValue = getPnlValue(trader)
            const isPositive = pnlValue >= 0

            return (
              <TableRow key={trader.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {rank <= 3 && <EmojiEvents sx={{ color: rank === 1 ? 'gold' : rank === 2 ? 'silver' : '#cd7f32' }} />}
                    <Typography variant="body2" fontWeight={600}>
                      {rank}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Link
                    href={`/user/${trader.address}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                        {trader.username?.[0]?.toUpperCase() || trader.address[2]?.toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {trader.username || formatAddress(trader.address)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatAddress(trader.address)}
                        </Typography>
                      </Box>
                    </Box>
                  </Link>
                </TableCell>
                {metric === 'pnl' ? (
                  <>
                    <TableCell align="right">
                      <Chip
                        label={formatCurrency(trader.dailyPnl)}
                        size="small"
                        color={trader.dailyPnl >= 0 ? 'success' : 'error'}
                        icon={trader.dailyPnl >= 0 ? <TrendingUp /> : <TrendingDown />}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        label={formatCurrency(trader.weeklyPnl)}
                        size="small"
                        color={trader.weeklyPnl >= 0 ? 'success' : 'error'}
                        icon={trader.weeklyPnl >= 0 ? <TrendingUp /> : <TrendingDown />}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        label={formatCurrency(trader.monthlyPnl)}
                        size="small"
                        color={trader.monthlyPnl >= 0 ? 'success' : 'error'}
                        icon={trader.monthlyPnl >= 0 ? <TrendingUp /> : <TrendingDown />}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color={trader.totalPnl >= 0 ? 'success.main' : 'error.main'}
                      >
                        {formatCurrency(trader.totalPnl)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">{formatCurrency(trader.totalVolume)}</Typography>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell align="right">
                      <Chip
                        label={`${trader.winRate.toFixed(1)}%`}
                        size="small"
                        color={trader.winRate >= 50 ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="success.main">
                        {trader.wins}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error.main">
                        {trader.losses}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">{trader.totalTrades}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color={trader.totalPnl >= 0 ? 'success.main' : 'error.main'}
                      >
                        {formatCurrency(trader.totalPnl)}
                      </Typography>
                    </TableCell>
                  </>
                )}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <TablePagination
        component="div"
        count={sortedTraders.length}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10))
          setPage(0)
        }}
        rowsPerPageOptions={[10, 25, 50, 100]}
        labelRowsPerPage="每页行数:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count}`}
      />
    </TableContainer>
  )
}

