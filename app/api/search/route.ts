import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q') || ''

    if (!query.trim()) {
      return NextResponse.json({ results: [] })
    }

    // 搜索交易者（按用户名或地址）
    const traders = await prisma.trader.findMany({
      where: {
        OR: [
          { username: { contains: query, mode: 'insensitive' } },
          { address: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
    })

    const results = traders.map((trader) => ({
      id: trader.id,
      address: trader.address,
      username: trader.username,
      totalPnl: Number(trader.totalPnl),
      winRate: trader.winRate,
      totalTrades: trader.totalTrades,
    }))

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Error searching:', error)
    return NextResponse.json({ error: 'Failed to search' }, { status: 500 })
  }
}

