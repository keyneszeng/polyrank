import { MainLayout } from '@/components/layout/MainLayout'
import { LeaderboardTable } from '@/components/leaderboard/LeaderboardTable'
import { LeaderboardFilters } from '@/components/leaderboard/LeaderboardFilters'
import { Box, Container, Typography, Tabs, Tab, Paper } from '@mui/material'
import { Suspense } from 'react'

type Timeframe = 'daily' | 'weekly' | 'monthly' | 'all'
type Metric = 'pnl' | 'winrate'

export default function LeaderboardPage({
  searchParams,
}: {
  searchParams: { timeframe?: string; metric?: string }
}) {
  const timeframe = (searchParams.timeframe as Timeframe) || 'monthly'
  const metric = (searchParams.metric as Metric) || 'pnl'

  return (
    <MainLayout>
      <Container maxWidth="xl">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
            排行榜
          </Typography>
          <Typography variant="body2" color="text.secondary">
            查看 Polymarket 交易者的盈利和胜率排行
          </Typography>
        </Box>

        <Paper sx={{ p: 3, mb: 3 }}>
          <LeaderboardFilters defaultTimeframe={timeframe} defaultMetric={metric} />
        </Paper>

        <Suspense fallback={<div>加载中...</div>}>
          <LeaderboardTable timeframe={timeframe} metric={metric} />
        </Suspense>
      </Container>
    </MainLayout>
  )
}

