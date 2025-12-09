'use client'

import { useState } from 'react'
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
} from '@mui/material'
import { Search as SearchIcon, TrendingUp } from '@mui/icons-material'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface SearchResult {
  id: string
  address: string
  username?: string
  totalPnl: number
  winRate: number
  totalTrades: number
}

export function SearchComponent() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    if (!query.trim()) {
      toast.error('请输入搜索关键词')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error('Search failed:', error)
      toast.error('搜索失败，请稍后重试')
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

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            fullWidth
            placeholder="搜索用户名、地址或市场类别..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearch()
              }
            }}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          <Button variant="contained" onClick={handleSearch} disabled={loading}>
            {loading ? <CircularProgress size={24} /> : '搜索'}
          </Button>
        </Box>
      </Paper>

      {results.length > 0 && (
        <Grid container spacing={2}>
          {results.map((result) => (
            <Grid item xs={12} sm={6} md={4} key={result.id}>
              <Link
                href={`/user/${result.address}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <Card sx={{ height: '100%', '&:hover': { boxShadow: 4 } }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {result.username?.[0]?.toUpperCase() || result.address[2]?.toUpperCase()}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {result.username || formatAddress(result.address)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatAddress(result.address)}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Chip
                        label={`盈利: ${formatCurrency(result.totalPnl)}`}
                        size="small"
                        color={result.totalPnl >= 0 ? 'success' : 'error'}
                        icon={<TrendingUp />}
                      />
                      <Chip
                        label={`胜率: ${result.winRate.toFixed(1)}%`}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={`${result.totalTrades} 笔交易`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Link>
            </Grid>
          ))}
        </Grid>
      )}

      {results.length === 0 && !loading && query && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            未找到相关结果
          </Typography>
        </Paper>
      )}
    </Box>
  )
}

