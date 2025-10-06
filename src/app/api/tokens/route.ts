import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number(searchParams.get('limit')) || 10
    const offset = Number(searchParams.get('offset')) || 0

    // Obtener tokens con métricas simuladas
    const tokens = await db.token.findMany({
      take: limit,
      skip: offset,
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Si no hay tokens en la BD, devolver datos de ejemplo
    if (tokens.length === 0) {
      const mockTokens = [
        {
          id: "1",
          address: "0x1234567890abcdef1234567890abcdef12345678",
          symbol: "PEPE",
          name: "Pepe",
          chain: "ethereum",
          decimals: 18,
          createdAt: new Date(),
          updatedAt: new Date(),
          score: 95,
          volume24h: 50000000,
          liquidity: 20000000,
          ownerPercentage: 5.2,
          socialBuzz: 88,
          price: 0.000012,
          priceChange24h: 15.3
        },
        {
          id: "2",
          address: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
          symbol: "WIF",
          name: "dogwifhat",
          chain: "solana",
          decimals: 6,
          createdAt: new Date(),
          updatedAt: new Date(),
          score: 92,
          volume24h: 35000000,
          liquidity: 15000000,
          ownerPercentage: 3.8,
          socialBuzz: 85,
          price: 0.25,
          priceChange24h: 8.7
        }
      ]

      return NextResponse.json({
        success: true,
        data: mockTokens,
        total: mockTokens.length
      })
    }

    return NextResponse.json({
      success: true,
      data: tokens,
      total: tokens.length
    })
  } catch (error) {
    console.error('Error fetching tokens:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { address, symbol, name, chain, decimals } = body

    // Validar datos requeridos
    if (!address || !symbol || !name || !chain) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Crear nuevo token
    const token = await db.token.create({
      data: {
        address,
        symbol,
        name,
        chain,
        decimals: decimals || 18
      }
    })

    return NextResponse.json({
      success: true,
      data: token
    })
  } catch (error) {
    console.error('Error creating token:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}