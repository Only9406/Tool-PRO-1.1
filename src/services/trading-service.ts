/**
 * Servicio de Trading para CryptoBot Pro
 * Implementa la lógica de negocio para operaciones de trading
 */

import { 
  IService, 
  IExternalService, 
  ServiceResult, 
  PaginationOptions,
  PaginatedResult 
} from './interfaces'
import { AuditService, AuditEventType, AuditSeverity } from '@/lib/audit-service'
import { validateDataOrThrow } from '@/lib/validation-schemas'
import { tradeOperationSchema } from '@/lib/validation-schemas'
import secureConfig from '@/lib/secure-config'

// ===========================================
// TIPOS
// ===========================================

export interface Trade {
  id: string
  userId: string
  tokenAddress: string
  tokenSymbol: string
  chain: string
  type: 'buy' | 'sell'
  amount: number
  price: number
  value: number
  status: 'pending' | 'executed' | 'failed' | 'cancelled'
  txHash?: string
  gasUsed?: number
  slippage: number
  priorityFee: number
  createdAt: string
  executedAt?: string
  metadata?: {
    strategy?: string
    reason?: string
    notes?: string
  }
}

export interface TradeRequest {
  tokenAddress: string
  amount: number
  type: 'buy' | 'sell'
  slippage?: number
  priorityFee?: number
  metadata?: Trade['metadata']
}

export interface TradeExecutionOptions {
  simulate?: boolean
  skipValidation?: boolean
  forceExecution?: boolean
}

export interface TradingStats {
  totalTrades: number
  successfulTrades: number
  failedTrades: number
  totalVolume: number
  totalProfit: number
  averageProfit: number
  winRate: number
  bestTrade: {
    profit: number
    token: string
  } | null
  worstTrade: {
    loss: number
    token: string
  } | null
}

// ===========================================
// SERVICIO DE TRADING
// ===========================================

export class TradingService implements IService, IExternalService {
  private auditService: AuditService
  private isInitialized = false
  private trades: Map<string, Trade> = new Map()
  private rateLimit = {
    requests: 0,
    resetTime: Date.now() + 60000 // 1 minuto
  }

  constructor() {
    this.auditService = AuditService.getInstance()
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return
    }

    console.log('Initializing TradingService...')
    
    // Cargar trades existentes (en producción, desde base de datos)
    await this.loadExistingTrades()
    
    this.isInitialized = true
    console.log('TradingService initialized successfully')
  }

  async shutdown(): Promise<void> {
    console.log('Shutting down TradingService...')
    
    // Guardar trades pendientes
    await this.savePendingTrades()
    
    this.isInitialized = false
    console.log('TradingService shutdown completed')
  }

  async healthCheck(): Promise<{
    healthy: boolean
    details?: Record<string, any>
  }> {
    const details: Record<string, any> = {
      initialized: this.isInitialized,
      totalTrades: this.trades.size,
      pendingTrades: Array.from(this.trades.values()).filter(t => t.status === 'pending').length,
      rateLimit: this.getRemainingRateLimit()
    }

    return {
      healthy: this.isInitialized,
      details
    }
  }

  // ===========================================
  // MÉTODOS PRINCIPALES
  // ===========================================

  /**
   * Ejecuta una operación de trading
   */
  async executeTrade(
    userId: string,
    request: TradeRequest,
    options: TradeExecutionOptions = {}
  ): Promise<ServiceResult<Trade>> {
    try {
      // Validar request
      const validatedRequest = validateDataOrThrow(tradeOperationSchema, {
        tokenAddress: request.tokenAddress,
        amount: request.amount,
        slippage: request.slippage || 3,
        priorityFee: request.priorityFee || 0.001
      })

      // Verificar rate limiting
      if (!this.canMakeRequest()) {
        return {
          success: false,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Límite de peticiones excedido'
          }
        }
      }

      // Crear trade
      const trade: Trade = {
        id: this.generateTradeId(),
        userId,
        tokenAddress: validatedRequest.tokenAddress,
        tokenSymbol: await this.getTokenSymbol(validatedRequest.tokenAddress),
        chain: await this.getTokenChain(validatedRequest.tokenAddress),
        type: request.type,
        amount: validatedRequest.amount,
        price: await this.getCurrentPrice(validatedRequest.tokenAddress),
        value: 0, // Se calculará después
        status: 'pending',
        slippage: validatedRequest.slippage,
        priorityFee: validatedRequest.priorityFee,
        createdAt: new Date().toISOString(),
        metadata: request.metadata
      }

      trade.value = trade.amount * trade.price

      // Almacenar trade
      this.trades.set(trade.id, trade)

      // Registrar auditoría
      await this.auditService.logEvent({
        eventType: AuditEventType.TRADE_EXECUTED,
        severity: AuditSeverity.INFO,
        userId,
        ipAddress: '127.0.0.1', // En producción, obtener IP real
        userAgent: 'TradingService',
        action: 'trade_created',
        details: {
          tradeId: trade.id,
          tokenAddress: trade.tokenAddress,
          amount: trade.amount,
          type: trade.type,
          simulate: options.simulate
        }
      })

      // Ejecutar trade
      if (options.simulate) {
        await this.simulateTradeExecution(trade)
      } else {
        await this.executeRealTrade(trade, options)
      }

      return {
        success: true,
        data: trade,
        metadata: {
          timestamp: new Date().toISOString(),
          requestId: trade.id,
          duration: Date.now() - new Date(trade.createdAt).getTime()
        }
      }

    } catch (error) {
      console.error('Error executing trade:', error)
      
      await this.auditService.logEvent({
        eventType: AuditEventType.TRADE_FAILED,
        severity: AuditSeverity.ERROR,
        userId,
        ipAddress: '127.0.0.1',
        userAgent: 'TradingService',
        action: 'trade_execution_failed',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          request
        }
      })

      return {
        success: false,
        error: {
          code: 'TRADE_EXECUTION_ERROR',
          message: error instanceof Error ? error.message : 'Error en ejecución de trade'
        }
      }
    }
  }

  /**
   * Obtiene trades de un usuario
   */
  async getUserTrades(
    userId: string,
    options: PaginationOptions
  ): Promise<ServiceResult<PaginatedResult<Trade>>> {
    try {
      const userTrades = Array.from(this.trades.values())
        .filter(trade => trade.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      const startIndex = (options.page - 1) * options.limit
      const endIndex = startIndex + options.limit
      const paginatedTrades = userTrades.slice(startIndex, endIndex)

      return {
        success: true,
        data: {
          data: paginatedTrades,
          pagination: {
            page: options.page,
            limit: options.limit,
            total: userTrades.length,
            totalPages: Math.ceil(userTrades.length / options.limit),
            hasNext: endIndex < userTrades.length,
            hasPrev: options.page > 1
          }
        }
      }

    } catch (error) {
      return {
        success: false,
        error: {
          code: 'GET_TRADES_ERROR',
          message: 'Error al obtener trades'
        }
      }
    }
  }

  /**
   * Cancela un trade pendiente
   */
  async cancelTrade(
    userId: string,
    tradeId: string
  ): Promise<ServiceResult<Trade>> {
    try {
      const trade = this.trades.get(tradeId)
      
      if (!trade) {
        return {
          success: false,
          error: {
            code: 'TRADE_NOT_FOUND',
            message: 'Trade no encontrado'
          }
        }
      }

      if (trade.userId !== userId) {
        return {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'No autorizado para cancelar este trade'
          }
        }
      }

      if (trade.status !== 'pending') {
        return {
          success: false,
          error: {
            code: 'TRADE_NOT_PENDING',
            message: 'Solo se pueden cancelar trades pendientes'
          }
        }
      }

      trade.status = 'cancelled'
      this.trades.set(tradeId, trade)

      await this.auditService.logEvent({
        eventType: AuditEventType.TRADE_CANCELLED,
        severity: AuditSeverity.INFO,
        userId,
        ipAddress: '127.0.0.1',
        userAgent: 'TradingService',
        action: 'trade_cancelled',
        details: {
          tradeId: trade.id,
          tokenAddress: trade.tokenAddress,
          amount: trade.amount
        }
      })

      return {
        success: true,
        data: trade
      }

    } catch (error) {
      return {
        success: false,
        error: {
          code: 'CANCEL_TRADE_ERROR',
          message: 'Error al cancelar trade'
        }
      }
    }
  }

  /**
   * Obtiene estadísticas de trading de un usuario
   */
  async getUserStats(userId: string): Promise<ServiceResult<TradingStats>> {
    try {
      const userTrades = Array.from(this.trades.values())
        .filter(trade => trade.userId === userId && trade.status === 'executed')

      const stats: TradingStats = {
        totalTrades: userTrades.length,
        successfulTrades: userTrades.length,
        failedTrades: 0,
        totalVolume: userTrades.reduce((sum, trade) => sum + trade.value, 0),
        totalProfit: 0,
        averageProfit: 0,
        winRate: 100,
        bestTrade: null,
        worstTrade: null
      }

      // Calcular profit/loss (simulado)
      const profits = userTrades.map(trade => ({
        token: trade.tokenSymbol,
        profit: (Math.random() - 0.5) * trade.value * 0.2 // -10% a +10%
      }))

      stats.totalProfit = profits.reduce((sum, p) => sum + p.profit, 0)
      stats.averageProfit = stats.totalProfit / stats.totalTrades

      const bestProfit = profits.reduce((max, p) => p.profit > max.profit ? p : max, profits[0])
      const worstLoss = profits.reduce((min, p) => p.profit < min.profit ? p : min, profits[0])

      stats.bestTrade = {
        profit: bestProfit.profit,
        token: bestProfit.token
      }

      stats.worstTrade = {
        loss: Math.abs(worstLoss.profit),
        token: worstLoss.token
      }

      return {
        success: true,
        data: stats
      }

    } catch (error) {
      return {
        success: false,
        error: {
          code: 'GET_STATS_ERROR',
          message: 'Error al obtener estadísticas'
        }
      }
    }
  }

  // ===========================================
  // MÉTODOS DE IEXTERNALSERVICE
  // ===========================================

  async testConnection(): Promise<{
    connected: boolean
    latency?: number
    error?: string
  }> {
    try {
      const startTime = Date.now()
      
      // Simular conexión con exchanges
      await new Promise(resolve => setTimeout(resolve, 100))
      
      const latency = Date.now() - startTime
      
      return {
        connected: true,
        latency
      }
    } catch (error) {
      return {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  getRateLimits() {
    return {
      requestsPerMinute: 60,
      requestsPerHour: 3600,
      requestsPerDay: 86400
    }
  }

  canMakeRequest(): boolean {
    if (Date.now() > this.rateLimit.resetTime) {
      this.rateLimit.requests = 0
      this.rateLimit.resetTime = Date.now() + 60000
    }
    
    return this.rateLimit.requests < this.getRateLimits().requestsPerMinute
  }

  // ===========================================
  // MÉTODOS PRIVADOS
  // ===========================================

  private async loadExistingTrades(): Promise<void> {
    // En producción, cargar desde base de datos
    console.log('Loading existing trades...')
  }

  private async savePendingTrades(): Promise<void> {
    // En producción, guardar trades pendientes en base de datos
    console.log('Saving pending trades...')
  }

  private generateTradeId(): string {
    return `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private async getTokenSymbol(tokenAddress: string): Promise<string> {
    // Simular obtención de símbolo
    const symbols = ['PEPE', 'WIF', 'BONK', 'SHIB', 'DOGE']
    return symbols[Math.floor(Math.random() * symbols.length)]
  }

  private async getTokenChain(tokenAddress: string): Promise<string> {
    // Simular obtención de chain
    return Math.random() > 0.5 ? 'Solana' : 'Ethereum'
  }

  private async getCurrentPrice(tokenAddress: string): Promise<number> {
    // Simular obtención de precio
    return Math.random() * 0.001 + 0.0001 // $0.0001 a $0.0011
  }

  private async simulateTradeExecution(trade: Trade): Promise<void> {
    // Simular ejecución con retraso aleatorio
    await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 1000))
    
    trade.status = 'executed'
    trade.executedAt = new Date().toISOString()
    
    // Simular hash de transacción
    trade.txHash = `0x${Math.random().toString(16).substr(2, 64)}`
    
    this.trades.set(trade.id, trade)
    
    console.log(`Trade ${trade.id} simulated successfully`)
  }

  private async executeRealTrade(trade: Trade, options: TradeExecutionOptions): Promise<void> {
    // En producción, aquí iría la lógica real de ejecución
    console.log(`Executing real trade ${trade.id}...`)
    
    // Verificar si es modo de prueba
    if (!options.forceExecution && process.env.NODE_ENV === 'production') {
      throw new Error('Real trading not implemented in production')
    }
    
    // Simular ejecución real
    await this.simulateTradeExecution(trade)
  }

  private getRemainingRateLimit(): number {
    if (Date.now() > this.rateLimit.resetTime) {
      return this.getRateLimits().requestsPerMinute
    }
    
    return this.getRateLimits().requestsPerMinute - this.rateLimit.requests
  }
}

// ===========================================
// EXPORTACIONES
// ===========================================

export { TradingService }
export type { Trade, TradeRequest, TradeExecutionOptions, TradingStats }
export default TradingService