/**
 * Pruebas de integración para TradingController
 */

import { executeTrade, getUserTrades, cancelTrade, getUserStats } from '../trading-controller'
import { NextRequest } from 'next/server'

// Mock de dependencias
jest.mock('@/services/trading-service')
jest.mock('@/lib/security-middleware')

describe('TradingController', () => {
  let mockTradingService: any
  let mockSecurityMiddleware: any

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Crear mocks
    mockTradingService = {
      executeTrade: jest.fn(),
      getUserTrades: jest.fn(),
      cancelTrade: jest.fn(),
      getUserStats: jest.fn(),
      healthCheck: jest.fn()
    }
    
    mockSecurityMiddleware = {
      withSecurity: jest.fn((options) => {
        return (handler: any) => {
          return async (request: NextRequest) => {
            // Simular contexto de seguridad
            const context = {
              isAuthenticated: true,
              userId: 'test-user-id',
              userRole: 'user',
              clientIP: '127.0.0.1',
              userAgent: 'test-agent',
              requestPath: '/api/trading',
              requestMethod: 'POST',
              timestamp: new Date().toISOString()
            }
            
            return handler(request, context)
          }
        }
      })
    }
  })

  describe('executeTrade', () => {
    it('debe ejecutar trade exitosamente', async () => {
      const mockTrade = {
        id: 'trade-123',
        userId: 'test-user-id',
        tokenAddress: '0x123',
        amount: 100,
        type: 'buy',
        status: 'executed'
      }

      mockTradingService.executeTrade.mockResolvedValue({
        success: true,
        data: mockTrade
      })

      const request = new NextRequest('http://localhost:3000/api/trading/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({
          tokenAddress: '0x123',
          amount: 100,
          type: 'buy'
        })
      })

      const response = await executeTrade(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.success).toBe(true)
      expect(data.data).toEqual(mockTrade)
    })

    it('debe manejar error en ejecución de trade', async () => {
      mockTradingService.executeTrade.mockResolvedValue({
        success: false,
        error: {
          code: 'EXECUTION_ERROR',
          message: 'Error al ejecutar trade'
        }
      })

      const request = new NextRequest('http://localhost:3000/api/trading/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({
          tokenAddress: '0x123',
          amount: 100,
          type: 'buy'
        })
      })

      const response = await executeTrade(request)

      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('EXECUTION_ERROR')
    })

    it('debe validar datos de entrada', async () => {
      const request = new NextRequest('http://localhost:3000/api/trading/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({
          tokenAddress: 'invalid', // Dirección inválida
          amount: -100, // Monto inválido
          type: 'buy'
        })
      })

      const response = await executeTrade(request)

      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.success).toBe(false)
    })
  })

  describe('getUserTrades', () => {
    it('debe obtener trades del usuario', async () => {
      const mockTrades = {
        data: [
          {
            id: 'trade-1',
            userId: 'test-user-id',
            tokenAddress: '0x123',
            amount: 100,
            type: 'buy'
          },
          {
            id: 'trade-2',
            userId: 'test-user-id',
            tokenAddress: '0x456',
            amount: 200,
            type: 'sell'
          }
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 2,
          totalPages: 1,
          hasNext: false,
          hasPrev: false
        }
      }

      mockTradingService.getUserTrades.mockResolvedValue({
        success: true,
        data: mockTrades
      })

      const request = new NextRequest('http://localhost:3000/api/trading/user?page=1&limit=20', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer test-token'
        }
      })

      const response = await getUserTrades(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.success).toBe(true)
      expect(data.data).toEqual(mockTrades)
    })

    it('debe manejar parámetros de paginación', async () => {
      const request = new NextRequest('http://localhost:3000/api/trading/user?page=2&limit=10&sortBy=createdAt&sortOrder=desc', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer test-token'
        }
      })

      await getUserTrades(request)

      expect(mockTradingService.getUserTrades).toHaveBeenCalledWith(
        'test-user-id',
        expect.objectContaining({
          page: 2,
          limit: 10,
          sortBy: 'createdAt',
          sortOrder: 'desc'
        })
      )
    })
  })

  describe('cancelTrade', () => {
    it('debe cancelar trade exitosamente', async () => {
      const mockCancelledTrade = {
        id: 'trade-123',
        userId: 'test-user-id',
        tokenAddress: '0x123',
        amount: 100,
        type: 'buy',
        status: 'cancelled'
      }

      mockTradingService.cancelTrade.mockResolvedValue({
        success: true,
        data: mockCancelledTrade
      })

      const request = new NextRequest('http://localhost:3000/api/trading/cancel?tradeId=trade-123', {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer test-token'
        }
      })

      const response = await cancelTrade(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.success).toBe(true)
      expect(data.data).toEqual(mockCancelledTrade)
    })

    it('debe requerir tradeId', async () => {
      const request = new NextRequest('http://localhost:3000/api/trading/cancel', {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer test-token'
        }
      })

      const response = await cancelTrade(request)

      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('MISSING_TRADE_ID')
    })
  })

  describe('getUserStats', () => {
    it('debe obtener estadísticas del usuario', async () => {
      const mockStats = {
        totalTrades: 10,
        successfulTrades: 8,
        failedTrades: 2,
        totalVolume: 5000,
        totalProfit: 500,
        averageProfit: 50,
        winRate: 80,
        bestTrade: {
          profit: 200,
          token: 'PEPE'
        },
        worstTrade: {
          loss: 100,
          token: 'WIF'
        }
      }

      mockTradingService.getUserStats.mockResolvedValue({
        success: true,
        data: mockStats
      })

      const request = new NextRequest('http://localhost:3000/api/trading/stats', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer test-token'
        }
      })

      const response = await getUserStats(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.success).toBe(true)
      expect(data.data).toEqual(mockStats)
    })
  })

  describe('manejo de errores', () => {
    it('debe manejar errores internos del servidor', async () => {
      mockTradingService.executeTrade.mockRejectedValue(new Error('Database connection failed'))

      const request = new NextRequest('http://localhost:3000/api/trading/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({
          tokenAddress: '0x123',
          amount: 100,
          type: 'buy'
        })
      })

      const response = await executeTrade(request)

      expect(response.status).toBe(500)
      const data = await response.json()
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('EXECUTE_TRADE_ERROR')
    })

    it('debe incluir timestamp en todas las respuestas', async () => {
      mockTradingService.executeTrade.mockResolvedValue({
        success: true,
        data: { id: 'trade-123' }
      })

      const request = new NextRequest('http://localhost:3000/api/trading/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({
          tokenAddress: '0x123',
          amount: 100,
          type: 'buy'
        })
      })

      const response = await executeTrade(request)
      const data = await response.json()

      expect(data.timestamp).toBeDefined()
      expect(new Date(data.timestamp)).toBeInstanceOf(Date)
    })
  })
})