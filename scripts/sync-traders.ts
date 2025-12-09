/**
 * 数据同步脚本
 * 从 Polymarket API 同步交易者数据到数据库
 * 运行: npx tsx scripts/sync-traders.ts
 */

import { prisma } from '../lib/db'
import {
  getPositionsLeaderboard,
  getUserPositions,
  getUserTrades,
  getUserActivityData,
  getUserClosedPositions,
  getUserValue,
  calculateUserStatsFromPositions,
  extractUserInfoFromTrades,
  extractUserInfoFromActivity,
} from '../lib/polymarket'

async function syncTraders() {
  console.log('开始同步交易者数据...')

  try {
    // 获取持仓排行数据
    console.log('获取持仓排行数据...')
    const positionsData = await getPositionsLeaderboard({
      sizeThreshold: 1,
      limit: 1000,
      sortBy: 'TOKENS',
      sortDirection: 'DESC',
    })

    console.log(`获取到 ${positionsData.data.length} 条持仓数据`)

    // 按用户聚合数据
    const userMap = new Map<string, {
      address: string
      positions: typeof positionsData.data
    }>()

    for (const position of positionsData.data) {
      const user = position.proxyWallet.toLowerCase()
      if (!userMap.has(user)) {
        userMap.set(user, {
          address: user,
          positions: [],
        })
      }

      const userData = userMap.get(user)!
      userData.positions.push(position)
    }

    console.log(`发现 ${userMap.size} 个唯一交易者`)

    // 更新数据库
    let updated = 0
    let created = 0

    for (const [address, userData] of userMap) {
      try {
        // 获取用户的详细持仓数据
        const userPositions = await getUserPositions(address)
        
        // 获取用户的已关闭持仓（用于计算真实的已实现盈亏和胜率）
        const closedPositions = await getUserClosedPositions(address, { limit: 1000 })
        
        // 计算已实现盈亏和胜率（基于已关闭持仓）
        const realizedPnl = closedPositions.reduce((sum, p) => sum + p.realizedPnl, 0)
        const wins = closedPositions.filter((p) => p.realizedPnl > 0).length
        const losses = closedPositions.filter((p) => p.realizedPnl < 0).length
        const totalClosed = closedPositions.length
        const winRate = totalClosed > 0 ? (wins / totalClosed) * 100 : 0
        
        // 获取用户总价值
        const userValue = await getUserValue(address)
        
        // 使用真实数据计算统计信息
        const stats = calculateUserStatsFromPositions(userPositions)
        
        // 使用已关闭持仓的数据更新胜率统计（更准确）
        const finalStats = {
          ...stats,
          realizedPnl: realizedPnl,
          winRate: winRate,
          wins: wins,
          losses: losses,
          totalTrades: Math.max(stats.totalTrades, totalClosed),
        }

        // 计算时间范围内的数据（基于持仓的 endDate 或创建时间）
        const now = new Date()
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

        // 按时间范围过滤持仓（使用 endDate 或根据其他逻辑）
        const dailyPositions = userPositions.filter((p) => {
          // 如果持仓有 endDate，使用它；否则使用其他逻辑
          if (p.endDate) {
            return new Date(p.endDate) >= oneDayAgo
          }
          // 可以根据其他字段判断，这里简化处理
          return true
        })
        const weeklyPositions = userPositions.filter((p) => {
          if (p.endDate) {
            return new Date(p.endDate) >= oneWeekAgo
          }
          return true
        })
        const monthlyPositions = userPositions.filter((p) => {
          if (p.endDate) {
            return new Date(p.endDate) >= oneMonthAgo
          }
          return true
        })

        const dailyStats = calculateUserStatsFromPositions(dailyPositions)
        const weeklyStats = calculateUserStatsFromPositions(weeklyPositions)
        const monthlyStats = calculateUserStatsFromPositions(monthlyPositions)

        // 查找现有交易者
        const existing = await prisma.trader.findUnique({
          where: { address },
        })

        const trader = await prisma.trader.upsert({
          where: { address },
          update: {
            totalVolume: stats.totalVolume,
            dailyPnl: dailyStats.totalPnl,
            weeklyPnl: weeklyStats.totalPnl,
            monthlyPnl: monthlyStats.totalPnl,
            totalPnl: userValue?.value || stats.totalPnl, // 使用 value API 的数据
            totalTrades: finalStats.totalTrades,
            winRate: finalStats.winRate, // 使用已关闭持仓计算的胜率
            wins: finalStats.wins,
            losses: finalStats.losses,
            lastUpdated: new Date(),
          },
          create: {
            address,
            totalVolume: stats.totalVolume,
            dailyPnl: dailyStats.totalPnl,
            weeklyPnl: weeklyStats.totalPnl,
            monthlyPnl: monthlyStats.totalPnl,
            totalPnl: userValue?.value || stats.totalPnl,
            totalTrades: finalStats.totalTrades,
            winRate: finalStats.winRate,
            wins: finalStats.wins,
            losses: finalStats.losses,
          },
        })

        if (existing) {
          updated++
        } else {
          created++
        }

        // 获取用户的活动数据（优先使用 Activity API）
        console.log(`  获取交易活动...`)
        const userActivities = await getUserActivityData(address, { limit: 500 })
        
        // 从活动数据中提取用户信息
        let userInfo = extractUserInfoFromActivity(userActivities)
        
        // 如果没有从活动数据中获取到用户信息，尝试从交易数据获取
        let userTrades: any[] = []
        if (Object.keys(userInfo).length === 0) {
          console.log(`  获取交易历史...`)
          userTrades = await getUserTrades(address, { limit: 500 })
          const tradeUserInfo = extractUserInfoFromTrades(userTrades)
          userInfo = { ...userInfo, ...tradeUserInfo }
        }
        
        // 保存活动/交易数据作为订单记录
        let ordersSaved = 0
        
        // 优先保存活动数据
        for (const activity of userActivities) {
          // 只处理交易类型的活动
          if (activity.type !== 'TRADE' || !activity.side) continue
          
          try {
            const txHash = activity.transactionHash
            if (!txHash) continue
            
            await prisma.order.upsert({
              where: { txHash },
              update: {
                amount: activity.size,
                price: activity.price,
                timestamp: new Date(activity.timestamp * 1000), // timestamp 是秒级时间戳
                marketTitle: activity.title || activity.slug || activity.conditionId,
                marketCategory: activity.eventSlug,
                side: activity.side.toLowerCase(), // BUY/SELL -> buy/sell
                outcome: activity.outcome,
              },
              create: {
                trader: { connect: { address } },
                marketId: activity.conditionId,
                marketTitle: activity.title || activity.slug || activity.conditionId,
                marketCategory: activity.eventSlug,
                side: activity.side.toLowerCase(),
                outcome: activity.outcome,
                amount: activity.size,
                price: activity.price,
                timestamp: new Date(activity.timestamp * 1000),
                txHash,
              },
            })
            ordersSaved++
          } catch (error) {
            // 忽略重复键错误
            if (!(error as any).code?.includes('P2002')) {
              console.error(`Failed to save activity for ${address}:`, error)
            }
          }
        }
        
        // 如果没有活动数据，使用交易数据
        if (ordersSaved === 0 && userTrades.length > 0) {
          for (const trade of userTrades) {
            try {
              await prisma.order.upsert({
                where: { txHash: trade.transactionHash },
                update: {
                  amount: trade.size,
                  price: trade.price,
                  timestamp: new Date(trade.timestamp * 1000),
                  marketTitle: trade.title || trade.slug || trade.conditionId,
                  marketCategory: trade.eventSlug,
                },
                create: {
                  trader: { connect: { address } },
                  marketId: trade.conditionId,
                  marketTitle: trade.title || trade.slug || trade.conditionId,
                  marketCategory: trade.eventSlug,
                  side: trade.side.toLowerCase(),
                  outcome: trade.outcome,
                  amount: trade.size,
                  price: trade.price,
                  timestamp: new Date(trade.timestamp * 1000),
                  txHash: trade.transactionHash,
                },
              })
              ordersSaved++
            } catch (error) {
              if (!(error as any).code?.includes('P2002')) {
                console.error(`Failed to save trade for ${address}:`, error)
              }
            }
          }
        }
        
        // 更新交易者的用户信息（如果有）
        if (userInfo.username || userInfo.name) {
          await prisma.trader.update({
            where: { address },
            data: {
              username: userInfo.username || userInfo.name,
            },
          })
        }

        // 如果没有交易数据，使用持仓数据作为备用
        if (ordersSaved === 0 && userPositions.length > 0) {
          console.log(`  使用持仓数据作为订单记录...`)
          for (const position of userPositions.slice(0, 100)) {
            try {
              const txHash = `${position.conditionId}-${position.proxyWallet}-${position.outcomeIndex}`
              await prisma.order.upsert({
                where: { txHash },
                update: {
                  amount: position.size,
                  price: position.avgPrice,
                  timestamp: position.endDate ? new Date(position.endDate) : new Date(),
                  pnl: position.cashPnl,
                  result: position.realizedPnl > 0 ? 'win' : position.realizedPnl < 0 ? 'loss' : null,
                },
                create: {
                  trader: { connect: { address } },
                  marketId: position.conditionId,
                  marketTitle: position.title || position.slug || position.conditionId,
                  marketCategory: position.eventSlug,
                  side: 'buy', // 持仓默认为买入
                  outcome: position.outcome,
                  amount: position.size,
                  price: position.avgPrice,
                  timestamp: position.endDate ? new Date(position.endDate) : new Date(),
                  txHash,
                  pnl: position.cashPnl,
                  result: position.realizedPnl > 0 ? 'win' : position.realizedPnl < 0 ? 'loss' : null,
                  isResolved: !!position.endDate && new Date(position.endDate) < new Date(),
                },
              })
            } catch (error) {
              if (!(error as any).code?.includes('P2002')) {
                console.error(`Failed to save position for ${address}:`, error)
              }
            }
          }
        }

        console.log(`  ✓ ${address}: PnL=${(userValue?.value || finalStats.totalPnl).toFixed(2)}, 胜率=${finalStats.winRate.toFixed(1)}%, 交易=${finalStats.totalTrades}, 已关闭=${totalClosed}, 订单=${ordersSaved}`)
      } catch (error) {
        console.error(`  ✗ 错误处理 ${address}:`, error)
      }
    }

    console.log(`\n同步完成！`)
    console.log(`  创建: ${created} 个交易者`)
    console.log(`  更新: ${updated} 个交易者`)
    console.log(`  总持仓: ${positionsData.data.length} 条`)
  } catch (error) {
    console.error('同步失败:', error)
    throw error
  }
}

// 运行脚本
syncTraders()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

