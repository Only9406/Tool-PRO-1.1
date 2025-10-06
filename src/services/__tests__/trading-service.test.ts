/**
 * Pruebas unitarias para TradingService
 */

import { TradingService, TradeRequest, TradeExecutionOptions } from '../trading-service'
import { AuditService } from '@/lib/audit-service'

// Mock de dependencias
jest.mock('@/lib/audit-service')

const MockAuditService = AuditService as jest.MockedClass<typeof AuditService>

describe('TradingService', () => {
  let tradingService: TradingService
  let mockAuditService: jest.Mocked<AuditService>

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Crear instancia de mock
    mockAuditService = new MockAuditService() as any
    
    // Crear instancia del servicio
    tradingService = new TradingService()
    
    // Reemplazar el servicio de auditoría interno
    (tradingService as any).auditService = mockAuditService
  })

  describe('initialize', () => {
    it('debe inicializar el servicio correctamente', async () => {
      await tradingService.initialize()
      
      const health = await tradingService.healthCheck()
      expect(health.healthy).toBe(true)
      expect(health.details?.initialized).toBe(true)
    })

    it('no debe inicializar dos veces', async () => {
      await tradingService.initialize()
      await tradingService.initialize()
      
      // No debería lanzar error ni inicializar nuevamente
      const health = await tradingService.healthCheck()
      expect(health.healthy).toBe(true)
    })
  })

  describe('executeTrade', () => {
    beforeEach(async () => {
      await tradingService.initialize()
    })

    it('debe ejecutar un trade exitosamente', async () => {
      const tradeRequest: TradeRequest = {
        tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 100,
        type: 'buy'
      }

      const userId = 'user123'
      const options: TradeExecutionOptions = {
        simulate: true
      }

      const result = await tradingService.executeTrade(userId, tradeRequest, options)

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data?.userId).toBe(userId)
      expect(result.data?.tokenAddress).toBe(tradeRequest.tokenAddress)
      expect(result.data?.amount).toBe(tradeRequest.amount)
      expect(result.data?.type).toBe(tradeRequest.type)
      expect(result.data?.status).toBe('executed') // Por simulación
    })

    it('debe rechazar trades con datos inválidos', async () => {
      const invalidRequest: TradeRequest = {
        tokenAddress: 'invalid-address', // Dirección muy corta
        amount: -100, // Monto negativo
        type: 'buy'
      }

      const userId = 'user123'
      const options: TradeExecutionOptions = {
        simulate: true
      }

      await expect(tradingService.executeTrade(userId, invalidRequest, options))
        .rejects.toThrow()
    })

    it('debe registrar evento de auditoría al ejecutar trade', async () => {
      const tradeRequest: TradeRequest = {
        tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 100,
        type: 'buy'
      }

      const userId = 'user123'
      const options: TradeExecutionOptions = {
        simulate: true
      }

      await tradingService.executeTrade(userId, tradeRequest, options)

      expect(mockAuditService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: expect.any(String),
          severity: expect.any(String),
          userId,
          action: 'trade_created',
          details: expect.objectContaining({
            tradeId: expect.any(String),
            tokenAddress: tradeRequest.tokenAddress,
            amount: tradeRequest.amount,
            type: tradeRequest.type,
            simulate: true
          })
        })
      )
    })

    it('debe manejar rate limiting', async () => {
      // Exceder límite de peticiones
      const tradeRequest: TradeRequest = {
        tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 100,
        type: 'buy'
      }

      const userId = 'user123'
      const options: TradeExecutionOptions = {
        simulate: true
      }

      // Hacer muchas peticiones para exceder el límite
      const promises = Array(100).fill(0).map(() => 
        tradingService.executeTrade(userId, tradeRequest, options)
      )

      const results = await Promise.allSettled(promises)
      
      // Algunas peticiones deberían fallar por rate limiting
      const failedResults = results.filter(r => 
        r.status === 'rejected' || 
        (r.status === 'fulfilled' && !r.value.success)
      )
      
      expect(failedResults.length).toBeGreaterThan(0)
    })
  })

  describe('getUserTrades', () => {
    beforeEach(async () => {
      await tradingService.initialize()
      
      // Crear algunos trades de prueba
      await tradingService.executeTrade('user123', {
        tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 100,
        type: 'buy'
      }, { simulate: true })
      
      await tradingService.executeTrade('user123', {
        tokenAddress: '0x8765432109fedcba8765432109fedcba87654321',
        amount: 200,
        type: 'sell'
      }, { simulate: true })
    })

    it('debe obtener trades del usuario', async () => {
      const result = await tradingService.getUserTrades('user123', {
        page: 1,
        limit: 10
      })

      expect(result.success).toBe(true)
      expect(result.data?.data).toHaveLength(2)
      expect(result.data?.pagination.total).toBe(2)
      expect(result.data?.pagination.page).toBe(1)
      expect(result.data?.pagination.limit).toBe(10)
    })

    it('debe retornar vacío para usuario sin trades', async () => {
      const result = await tradingService.getUserTrades('nonexistent', {
        page: 1,
        limit: 10
      })

      expect(result.success).toBe(true)
      expect(result.data?.data).toHaveLength(0)
      expect(result.data?.pagination.total).toBe(0)
    })

    it('debe manejar paginación correctamente', async () => {
      const result1 = await tradingService.getUserTrades('user123', {
        page: 1,
        limit: 1
      })

      const result2 = await tradingService.getUserTrades('user123', {
        page: 2,
        limit: 1
      })

      expect(result1.success).toBe(true)
      expect(result1.data?.data).toHaveLength(1)
      expect(result2.success).toBe(true)
      expect(result2.data?.data).toHaveLength(1)
      
      // Los trades deberían ser diferentes
      expect(result1.data?.data[0].id).not.toBe(result2.data?.data[0].id)
    })
  })

  describe('cancelTrade', () => {
    let tradeId: string

    beforeEach(async () => {
      await tradingService.initialize()
      
      // Crear un trade para cancelar
      const result = await tradingService.executeTrade('user123', {
        tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 100,
        type: 'buy'
      }, { simulate: false }) // No simular para mantenerlo pendiente
      
      if (result.success && result.data) {
        tradeId = result.data.id
      }
    })

    it('debe cancelar un trade pendiente', async () => {
      const result = await tradingService.cancelTrade('user123', tradeId)

      expect(result.success).toBe(true)
      expect(result.data?.status).toBe('cancelled')
    })

    it('debe rechazar cancelar trade de otro usuario', async () => {
      const result = await tradingService.cancelTrade('otheruser', tradeId)

      expect(result.success).toBe(false)
      expect(result.error?.code).toBe('UNAUTHORIZED')
    })

    it('debe rechazar cancelar trade ya ejecutado', async () => {
      // Primero ejecutar el trade
      await (tradingService as any).simulateTradeExecution((tradingService as any).trades.get(tradeId))
      
      const result = await tradingService.cancelTrade('user123', tradeId)

      expect(result.success).toBe(false)
      expect(result.error?.code).toBe('TRADE_NOT_PENDING')
    })

    it('debe registrar evento de auditoría al cancelar', async () => {
      await tradingService.cancelTrade('user123', tradeId)

      expect(mockAuditService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: expect.any(String),
          action: 'trade_cancelled',
          details: expect.objectContaining({
            tradeId,
            tokenAddress: expect.any(String),
            amount: expect.any(Number)
          })
        })
      )
    })
  })

  describe('getUserStats', () => {
    beforeEach(async () => {
      await tradingService.initialize()
      
      // Crear trades de prueba
      await tradingService.executeTrade('user123', {
        tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
        amount: 100,
        type: 'buy'
      }, { simulate: true })
      
      await tradingService.executeTrade('user123', {
        tokenAddress: '0x8765432109fedcba8765432109fedcba87654321',
        amount: 200,
        type: 'sell'
      }, { simulate: true })
    })

    it('debe calcular estadísticas correctamente', async () => {
      const result = await tradingService.getUserStats('user123')

      expect(result.success).toBe(true)
      expect(result.data?.totalTrades).toBe(2)
      expect(result.data?.successfulTrades).toBe(2)
      expect(result.data?.totalVolume).toBeGreaterThan(0)
      expect(result.data?.winRate).toBe(100)
      expect(result.data?.bestTrade).not.toBeNull()
      expect(result.data?.worstTrade).not.toBeNull()
    })

    it('debe retornar estadísticas vacías para usuario sin trades', async () => {
      const result = await tradingService.getUserStats('nonexistent')

      expect(result.success).toBe(true)
      expect(result.data?.totalTrades).toBe(0)
      expect(result.data?.totalVolume).toBe(0)
      expect(result.data?.averageProfit).toBe(0)
    })
  })

  describe('healthCheck', () => {
    it('debe retornar estado saludable cuando está inicializado', async () => {
      await tradingService.initialize()
      
      const health = await tradingService.healthCheck()

      expect(health.healthy).toBe(true)
      expect(health.details?.initialized).toBe(true)
      expect(health.details?.totalTrades).toBe(0)
      expect(health.details?.pendingTrades).toBe(0)
    })

    it('debe retornar estado no saludable cuando no está inicializado', async () => {
      const health = await tradingService.healthCheck()

      expect(health.healthy).toBe(false)
    })
  })

  describe('shutdown', () => {
    it('debe detener el servicio correctamente', async () => {
      await tradingService.initialize()
      await tradingService.shutdown()
      
      // No debería lanzar error
      await expect(tradingService.shutdown()).resolves.not.toThrow()
    })
  })
})