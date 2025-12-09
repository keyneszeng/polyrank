'use client'

import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

interface OrderData {
  id: string
  timestamp: string
  pnl?: number
}

export function PnlChart({ orders }: { orders: OrderData[] }) {
  const chartData = useMemo(() => {
    // 按时间排序并计算累积 PnL
    const sortedOrders = [...orders]
      .filter((o) => o.pnl !== null && o.pnl !== undefined)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

    let cumulativePnl = 0
    const labels: string[] = []
    const data: number[] = []

    sortedOrders.forEach((order) => {
      cumulativePnl += order.pnl || 0
      labels.push(new Date(order.timestamp).toLocaleDateString('zh-CN'))
      data.push(cumulativePnl)
    })

    return {
      labels,
      datasets: [
        {
          label: '累积盈利 (USDC)',
          data,
          borderColor: 'rgb(14, 165, 233)',
          backgroundColor: 'rgba(14, 165, 233, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
      ],
    }
  }, [orders])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
      y: {
        display: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          callback: function (value: any) {
            if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`
            if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`
            return `$${value}`
          },
        },
      },
    },
  }

  return (
    <div style={{ height: '400px', position: 'relative' }}>
      <Line data={chartData} options={options} />
    </div>
  )
}

