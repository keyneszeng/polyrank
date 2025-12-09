import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

// 这里需要配置 NextAuth
// 暂时使用简化版本
async function getCurrentUser() {
  // TODO: 实现实际的用户认证
  return { id: 'temp-user-id' }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { traderAddress, notifyEmail, notifyPush, notifyWeb } = body

    // 检查用户订阅数量（免费用户限制 3 个）
    const subscriptionCount = await prisma.subscription.count({
      where: { userId: user.id },
    })

    // TODO: 检查用户是否为高级用户
    const isPremium = false

    if (!isPremium && subscriptionCount >= 3) {
      return NextResponse.json(
        { error: '免费用户最多可订阅 3 个交易者' },
        { status: 403 }
      )
    }

    // 查找或创建交易者
    let trader = await prisma.trader.findUnique({
      where: { address: traderAddress },
    })

    if (!trader) {
      trader = await prisma.trader.create({
        data: {
          address: traderAddress,
        },
      })
    }

    // 创建或更新订阅
    const subscription = await prisma.subscription.upsert({
      where: {
        userId_traderId: {
          userId: user.id,
          traderId: trader.id,
        },
      },
      update: {
        notifyEmail,
        notifyPush,
        notifyWeb,
      },
      create: {
        userId: user.id,
        traderId: trader.id,
        notifyEmail,
        notifyPush,
        notifyWeb,
      },
    })

    return NextResponse.json({ subscription })
  } catch (error) {
    console.error('Error creating subscription:', error)
    return NextResponse.json({ error: 'Failed to create subscription' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptions = await prisma.subscription.findMany({
      where: { userId: user.id },
      include: {
        trader: true,
      },
    })

    return NextResponse.json({ subscriptions })
  } catch (error) {
    console.error('Error fetching subscriptions:', error)
    return NextResponse.json({ error: 'Failed to fetch subscriptions' }, { status: 500 })
  }
}

