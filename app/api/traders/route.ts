import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const timeframe = searchParams.get('timeframe') || 'monthly'
    const metric = searchParams.get('metric') || 'pnl'
    const limit = parseInt(searchParams.get('limit') || '100')

    // 获取交易者数据
    const traders = await prisma.trader.findMany({
      take: limit,
      orderBy:
        metric === 'pnl'
          ? timeframe === 'daily'
            ? { dailyPnl: 'desc' }
            : timeframe === 'weekly'
            ? { weeklyPnl: 'desc' }
            : timeframe === 'monthly'
            ? { monthlyPnl: 'desc' }
            : { totalPnl: 'desc' }
          : { winRate: 'desc' },
      include: {
        _count: {
          select: { orders: true },
        },
      },
    })

    // 转换为前端需要的格式
    const formattedTraders = traders.map((trader) => ({
      id: trader.id,
      address: trader.address,
      username: trader.username,
      dailyPnl: Number(trader.dailyPnl),
      weeklyPnl: Number(trader.weeklyPnl),
      monthlyPnl: Number(trader.monthlyPnl),
      totalPnl: Number(trader.totalPnl),
      totalVolume: Number(trader.totalVolume),
      winRate: trader.winRate,
      totalTrades: trader.totalTrades,
      wins: trader.wins,
      losses: trader.losses,
    }))

    return NextResponse.json({ traders: formattedTraders })
  } catch (error) {
    console.error('Error fetching traders:', error)
    return NextResponse.json({ error: 'Failed to fetch traders' }, { status: 500 })
  }
}

