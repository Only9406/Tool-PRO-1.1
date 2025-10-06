import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number(searchParams.get('limit')) || 50
    const offset = Number(searchParams.get('offset')) || 0
    const userId = searchParams.get('userId')

    const where = userId ? { userId } : {}

    const trades = await db.trade.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        token: true,
        wallet: true
      }
    })

    return NextResponse.json({
      success: true,
      data: trades,
      total: trades.length
    })
  } catch (error) {
    console.error('Error fetching trades:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, walletId, tokenId, type, amount, price, isReal } = body

    // Validar datos requeridos
    if (!userId || !walletId || !tokenId || !type || !amount || !price) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Crear nuevo trade
    const trade = await db.trade.create({
      data: {
        userId,
        walletId,
        tokenId,
        type,
        amount: parseFloat(amount),
        price: parseFloat(price),
        status: 'pending',
        isReal: isReal || false
      },
      include: {
        token: true,
        wallet: true
      }
    })

    return NextResponse.json({
      success: true,
      data: trade
    })
  } catch (error) {
    console.error('Error creating trade:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}