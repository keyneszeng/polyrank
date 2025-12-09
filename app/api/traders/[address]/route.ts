import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import {
  getUserTrades,
  getUserActivityData,
  getUserClosedPositions,
  getUserValue,
  extractUserInfoFromTrades,
  extractUserInfoFromActivity,
} from '@/lib/polymarket'

export async function GET(
  request: NextRequest,
  { params }: { params: { address: string } }
) {
  try {
    const address = decodeURIComponent(params.address)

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
      return NextResponse.json({ error: 'Trader not found' }, { status: 404 })
    }

    // 可选：获取额外的数据以补充订单信息
    const searchParams = request.nextUrl.searchParams
    const includeRecentTrades = searchParams.get('includeRecentTrades') === 'true'
    const includeClosedPositions = searchParams.get('includeClosedPositions') === 'true'
    const includeValue = searchParams.get('includeValue') === 'true'

    let recentActivities = []
    let recentTrades = []
    let closedPositions = []
    let userValue = null
    let userInfo = {}
    
    if (includeRecentTrades || includeClosedPositions || includeValue) {
      try {
        // 获取活动数据
        if (includeRecentTrades) {
          recentActivities = await getUserActivityData(address, { limit: 50 })
          userInfo = extractUserInfoFromActivity(recentActivities)
          
          if (recentActivities.length === 0) {
            recentTrades = await getUserTrades(address, { limit: 50 })
            userInfo = extractUserInfoFromTrades(recentTrades)
          }
        }
        
        // 获取已关闭持仓
        if (includeClosedPositions) {
          closedPositions = await getUserClosedPositions(address, { limit: 100 })
        }
        
        // 获取用户价值
        if (includeValue) {
          userValue = await getUserValue(address)
        }
      } catch (error) {
        console.error('Failed to fetch additional data:', error)
      }
    }

    return NextResponse.json({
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
    return NextResponse.json({ error: 'Failed to fetch trader' }, { status: 500 })
  }
}

