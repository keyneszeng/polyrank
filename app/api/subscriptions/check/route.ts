import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

async function getCurrentUser() {
  // TODO: 实现实际的用户认证
  return { id: 'temp-user-id' }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ subscribed: false })
    }

    const searchParams = request.nextUrl.searchParams
    const traderAddress = searchParams.get('trader')

    if (!traderAddress) {
      return NextResponse.json({ subscribed: false })
    }

    const trader = await prisma.trader.findUnique({
      where: { address: traderAddress },
    })

    if (!trader) {
      return NextResponse.json({ subscribed: false })
    }

    const subscription = await prisma.subscription.findUnique({
      where: {
        userId_traderId: {
          userId: user.id,
          traderId: trader.id,
        },
      },
    })

    return NextResponse.json({ subscribed: !!subscription })
  } catch (error) {
    console.error('Error checking subscription:', error)
    return NextResponse.json({ subscribed: false })
  }
}

