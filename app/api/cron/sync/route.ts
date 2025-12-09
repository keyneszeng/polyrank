import { NextRequest, NextResponse } from 'next/server'
import { getPositionsLeaderboard, calculateUserStatsFromPositions } from '@/lib/polymarket'
import { prisma } from '@/lib/db'

/**
 * 定时任务：同步交易者数据
 * 这个端点应该由 Cron Job 每 5 分钟调用一次
 * 
 * 安全：可以添加 API Key 验证
 */
export async function GET(request: NextRequest) {
  try {
    // 验证请求（可选：添加 API Key）
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('开始同步交易者数据...')

    // 获取持仓排行数据
    const positionsData = await getPositionsLeaderboard({
      sizeThreshold: 1,
      limit: 1000,
      sortBy: 'TOKENS',
      sortDirection: 'DESC',
    })

    // 按用户聚合数据
    const userMap = new Map<string, typeof positionsData.data>()

    for (const position of positionsData.data) {
      const user = position.proxyWallet.toLowerCase()
      if (!userMap.has(user)) {
        userMap.set(user, [])
      }
      userMap.get(user)!.push(position)
    }

    // 更新数据库
    let updated = 0
    for (const [address, positions] of userMap) {
      try {
        // 使用真实数据计算统计信息
        const stats = calculateUserStatsFromPositions(positions)

        // 计算时间范围内的数据
        const now = new Date()
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

        const dailyPositions = positions.filter((p) => {
          if (p.endDate) {
            return new Date(p.endDate) >= oneDayAgo
          }
          return true
        })
        const weeklyPositions = positions.filter((p) => {
          if (p.endDate) {
            return new Date(p.endDate) >= oneWeekAgo
          }
          return true
        })
        const monthlyPositions = positions.filter((p) => {
          if (p.endDate) {
            return new Date(p.endDate) >= oneMonthAgo
          }
          return true
        })

        const dailyStats = calculateUserStatsFromPositions(dailyPositions)
        const weeklyStats = calculateUserStatsFromPositions(weeklyPositions)
        const monthlyStats = calculateUserStatsFromPositions(monthlyPositions)

        await prisma.trader.upsert({
          where: { address },
          update: {
            totalVolume: stats.totalVolume,
            dailyPnl: dailyStats.totalPnl,
            weeklyPnl: weeklyStats.totalPnl,
            monthlyPnl: monthlyStats.totalPnl,
            totalPnl: stats.totalPnl,
            totalTrades: stats.totalTrades,
            winRate: stats.winRate,
            wins: stats.wins,
            losses: stats.losses,
            lastUpdated: new Date(),
          },
          create: {
            address,
            totalVolume: stats.totalVolume,
            dailyPnl: dailyStats.totalPnl,
            weeklyPnl: weeklyStats.totalPnl,
            monthlyPnl: monthlyStats.totalPnl,
            totalPnl: stats.totalPnl,
            totalTrades: stats.totalTrades,
            winRate: stats.winRate,
            wins: stats.wins,
            losses: stats.losses,
          },
        })

        updated++
      } catch (error) {
        console.error(`Failed to update trader ${address}:`, error)
      }
    }

    return NextResponse.json({
      success: true,
      message: `同步完成，更新了 ${updated} 个交易者`,
      tradersProcessed: updated,
      positionsProcessed: positionsData.data.length,
    })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json(
      { error: 'Failed to sync traders', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

