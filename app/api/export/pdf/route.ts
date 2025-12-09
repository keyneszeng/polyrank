import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const timeframe = searchParams.get('timeframe') || 'monthly'
    const metric = searchParams.get('metric') || 'pnl'

    const traders = await prisma.trader.findMany({
      take: 100,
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

    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('PolyRank 排行榜', 14, 22)

    doc.setFontSize(12)
    const timeframeText =
      timeframe === 'daily' ? '日' : timeframe === 'weekly' ? '周' : timeframe === 'monthly' ? '月' : '全部'
    const metricText = metric === 'pnl' ? '盈利' : '胜率'
    doc.text(`${timeframeText}${metricText}排行`, 14, 30)

    const tableData = traders.map((trader, index) => [
      index + 1,
      trader.username || trader.address.slice(0, 8) + '...',
      Number(trader.dailyPnl).toFixed(2),
      Number(trader.weeklyPnl).toFixed(2),
      Number(trader.monthlyPnl).toFixed(2),
      Number(trader.totalPnl).toFixed(2),
      trader.winRate.toFixed(1) + '%',
      trader.totalTrades,
    ])

    autoTable(doc, {
      head: [['排名', '用户', '日盈利', '周盈利', '月盈利', '总盈利', '胜率', '交易数']],
      body: tableData,
      startY: 35,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [14, 165, 233] },
    })

    const pdfBuffer = Buffer.from(doc.output('arraybuffer'))

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="polyrank-${timeframe}-${metric}-${new Date().toISOString().split('T')[0]}.pdf"`,
      },
    })
  } catch (error) {
    console.error('Error exporting PDF:', error)
    return NextResponse.json({ error: 'Failed to export PDF' }, { status: 500 })
  }
}

