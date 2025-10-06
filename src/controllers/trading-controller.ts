/**
 * Controlador de Trading para CryptoBot Pro
 * Maneja las peticiones HTTP relacionadas con trading
 */

import { NextRequest, NextResponse } from 'next/server'
import { TradingService, TradeRequest, TradeExecutionOptions } from '@/services/trading-service'
import { withSecurity, SecurityContext } from '@/lib/security-middleware'
import { validateData } from '@/lib/validation-schemas'
import { tradeOperationSchema } from '@/lib/validation-schemas'

// ===========================================
// INSTANCIA DEL SERVICIO
// ===========================================

const tradingService = new TradingService()

// Inicializar servicio al iniciar
tradingService.initialize().catch(console.error)

// ===========================================
// TIPOS
// ===========================================

interface TradeRequestBody {
  tokenAddress: string
  amount: number
  type: 'buy' | 'sell'
  slippage?: number
  priorityFee?: number
  metadata?: {
    strategy?: string
    reason?: string
    notes?: string
  }
}

interface PaginationParams {
  page?: string
  limit?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// ===========================================
// CONTROLADORES
// ===========================================

/**
 * Ejecutar un trade
 */
export const executeTrade = withSecurity({
  requireAuth: true,
  validateSchema: tradeOperationSchema,
  audit: true,
  auditEventType: 'trade_executed' as any,
  auditAction: 'execute_trade'
})(
  async (request: NextRequest, context: SecurityContext) => {
    try {
      const body: TradeRequestBody = await request.json()
      
      // Crear trade request
      const tradeRequest: TradeRequest = {
        tokenAddress: body.tokenAddress,
        amount: body.amount,
        type: body.type,
        slippage: body.slippage,
        priorityFee: body.priorityFee,
        metadata: body.metadata
      }

      // Opciones de ejecución
      const options: TradeExecutionOptions = {
        simulate: body.type === 'buy' // Simular compras por defecto
      }

      // Ejecutar trade
      const result = await tradingService.executeTrade(
        context.userId!,
        tradeRequest,
        options
      )

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error,
            timestamp: new Date().toISOString()
          },
          { status: 400 }
        )
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString()
      })

    } catch (error) {
      console.error('Error in executeTrade controller:', error)
      
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'EXECUTE_TRADE_ERROR',
            message: 'Error al ejecutar trade'
          },
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      )
    }
  }
)

/**
 * Obtener trades del usuario
 */
export const getUserTrades = withSecurity({
  requireAuth: true,
  audit: true,
  auditEventType: 'system_error' as any,
  auditAction: 'get_user_trades'
})(
  async (request: NextRequest, context: SecurityContext) => {
    try {
      const { searchParams } = new URL(request.url)
      const pagination: PaginationParams = {
        page: searchParams.get('page') || '1',
        limit: searchParams.get('limit') || '20',
        sortBy: searchParams.get('sortBy'),
        sortOrder: searchParams.get('sortOrder') as 'asc' | 'desc'
      }

      const result = await tradingService.getUserTrades(
        context.userId!,
        {
          page: parseInt(pagination.page),
          limit: parseInt(pagination.limit),
          sortBy: pagination.sortBy,
          sortOrder: pagination.sortOrder
        }
      )

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error,
            timestamp: new Date().toISOString()
          },
          { status: 400 }
        )
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString()
      })

    } catch (error) {
      console.error('Error in getUserTrades controller:', error)
      
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'GET_TRADES_ERROR',
            message: 'Error al obtener trades'
          },
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      )
    }
  }
)

/**
 * Cancelar un trade
 */
export const cancelTrade = withSecurity({
  requireAuth: true,
  audit: true,
  auditEventType: 'trade_cancelled' as any,
  auditAction: 'cancel_trade'
})(
  async (request: NextRequest, context: SecurityContext) => {
    try {
      const { searchParams } = new URL(request.url)
      const tradeId = searchParams.get('tradeId')

      if (!tradeId) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'MISSING_TRADE_ID',
              message: 'Trade ID es requerido'
            },
            timestamp: new Date().toISOString()
          },
          { status: 400 }
        )
      }

      const result = await tradingService.cancelTrade(
        context.userId!,
        tradeId
      )

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error,
            timestamp: new Date().toISOString()
          },
          { status: 400 }
        )
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString()
      })

    } catch (error) {
      console.error('Error in cancelTrade controller:', error)
      
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'CANCEL_TRADE_ERROR',
            message: 'Error al cancelar trade'
          },
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      )
    }
  }
)

/**
 * Obtener estadísticas del usuario
 */
export const getUserStats = withSecurity({
  requireAuth: true,
  audit: true,
  auditEventType: 'system_error' as any,
  auditAction: 'get_user_stats'
})(
  async (request: NextRequest, context: SecurityContext) => {
    try {
      const result = await tradingService.getUserStats(context.userId!)

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error,
            timestamp: new Date().toISOString()
          },
          { status: 400 }
        )
      }

      return NextResponse.json({
        success: true,
        data: result.data,
        timestamp: new Date().toISOString()
      })

    } catch (error) {
      console.error('Error in getUserStats controller:', error)
      
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'GET_STATS_ERROR',
            message: 'Error al obtener estadísticas'
          },
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      )
    }
  }
)

/**
 * Health check del servicio
 */
export async function healthCheck(request: NextRequest) {
  try {
    const health = await tradingService.healthCheck()
    
    return NextResponse.json({
      success: true,
      data: health,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error in healthCheck controller:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'HEALTH_CHECK_ERROR',
          message: 'Error en verificación de salud'
        },
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

// ===========================================
// EXPORTACIONES
// ===========================================

export {
  executeTrade,
  getUserTrades,
  cancelTrade,
  getUserStats,
  healthCheck
}