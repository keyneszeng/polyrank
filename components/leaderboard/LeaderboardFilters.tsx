'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Box, Tabs, Tab, FormControl, InputLabel, Select, MenuItem, Chip } from '@mui/material'
import { TrendingUp, EmojiEvents } from '@mui/icons-material'
import { ExportButton } from './ExportButton'

type Timeframe = 'daily' | 'weekly' | 'monthly' | 'all'
type Metric = 'pnl' | 'winrate'

export function LeaderboardFilters({
  defaultTimeframe,
  defaultMetric,
}: {
  defaultTimeframe: Timeframe
  defaultMetric: Metric
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [timeframe, setTimeframe] = useState<Timeframe>(defaultTimeframe)
  const [metric, setMetric] = useState<Metric>(defaultMetric)

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('timeframe', timeframe)
    params.set('metric', metric)
    router.push(`/leaderboard?${params.toString()}`, { scroll: false })
  }, [timeframe, metric, router, searchParams])

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, alignItems: { md: 'center' } }}>
      <Tabs
        value={metric}
        onChange={(_, newValue) => setMetric(newValue)}
        sx={{ minWidth: { md: 300 } }}
      >
        <Tab
          icon={<TrendingUp />}
          iconPosition="start"
          label="盈利排行"
          value="pnl"
          sx={{ textTransform: 'none' }}
        />
        <Tab
          icon={<EmojiEvents />}
          iconPosition="start"
          label="胜率排行"
          value="winrate"
          sx={{ textTransform: 'none' }}
        />
      </Tabs>

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', ml: 'auto', alignItems: 'center' }}>
        {(['daily', 'weekly', 'monthly', 'all'] as Timeframe[]).map((tf) => (
          <Chip
            key={tf}
            label={
              tf === 'daily' ? '日' : tf === 'weekly' ? '周' : tf === 'monthly' ? '月' : '全部'
            }
            onClick={() => setTimeframe(tf)}
            color={timeframe === tf ? 'primary' : 'default'}
            variant={timeframe === tf ? 'filled' : 'outlined'}
            sx={{ cursor: 'pointer' }}
          />
        ))}
        <ExportButton timeframe={timeframe} metric={metric} />
      </Box>
    </Box>
  )
}

