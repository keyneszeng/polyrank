import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const timeframe = searchParams.get('timeframe') || 'monthly'
    const metric = searchParams.get('metric') || 'pnl'

    const traders = await prisma.trader.findMany({
      take: 1000,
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
    })

    // 生成 CSV
    const headers = [
      '排名',
      '地址',
      '用户名',
      '日盈利',
      '周盈利',
      '月盈利',
      '总盈利',
      '总交易量',
      '胜率',
      '胜场',
      '败场',
      '总交易数',
    ]

    const rows = traders.map((trader, index) => [
      index + 1,
      trader.address,
      trader.username || '',
      Number(trader.dailyPnl).toFixed(2),
      Number(trader.weeklyPnl).toFixed(2),
      Number(trader.monthlyPnl).toFixed(2),
      Number(trader.totalPnl).toFixed(2),
      Number(trader.totalVolume).toFixed(2),
      trader.winRate.toFixed(2),
      trader.wins,
      trader.losses,
      trader.totalTrades,
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n')

    // 添加 BOM 以支持中文
    const BOM = '\uFEFF'
    const csvWithBOM = BOM + csvContent

    return new NextResponse(csvWithBOM, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="polyrank-${timeframe}-${metric}-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('Error exporting CSV:', error)
    return NextResponse.json({ error: 'Failed to export CSV' }, { status: 500 })
  }
}

