import { loggingService } from '@/lib/logging-service'

// Servicio de demostración para mostrar el sistema de logging avanzado
export class DemoService {
  
  // Simular un evento de trading
  static simulateTradeEvent() {
    const tradeEvent = {
      id: `trade-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'buy' as const,
      tokenSymbol: 'WIF',
      tokenAddress: 'EKpQZsJuJ8q9C8sL6q2Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
      chain: 'solana',
      amount: 1000000,
      price: 0.1234,
      valueUsd: 123.4,
      isSimulation: true,
      transactionHash: '5x7e8d9c0b1a2f3e4d5c6b7a8f9e0d1c2b3a4f5e6d7c8b9a0f1e2d3c4b5a6',
      status: 'completed' as const,
      message: 'Compra simulada de WIF completada exitosamente',
      details: {
        gasUsed: 0.000005,
        gasPrice: 0.00000001,
        slippage: 0.5,
        fee: 0.01,
        profitLoss: 5.67,
        profitLossPercentage: 4.6,
        duration: 2500,
        strategy: 'DCA',
        confidence: 0.92,
        riskLevel: 'low' as const,
        marketConditions: {
          volume24h: 15000000,
          priceChange24h: 12.5,
          liquidity: 8000000,
          volatility: 8.3
        },
        indicators: {
          rsi: 65.4,
          macd: 0.0234,
          volume: 8500000,
          sentiment: 0.78
        },
        links: {
          transaction: 'https://solscan.io/tx/5x7e8d9c0b1a2f3e4d5c6b7a8f9e0d1c2b3a4f5e6d7c8b9a0f1e2d3c4b5a6',
          token: 'https://solscan.io/token/EKpQZsJuJ8q9C8sL6q2Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
          chart: 'https://dexscreener.com/solana/EKpQZsJuJ8q9C8sL6q2Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
          dex: 'https://raydium.io/'
        }
      }
    }

    loggingService.logTradingEvent(tradeEvent)
    return tradeEvent
  }

  // Simular un evento de wallet tracking
  static simulateWalletEvent() {
    const walletEvent = {
      id: `wallet-${Date.now()}`,
      walletAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      walletName: 'Whale Master',
      timestamp: new Date().toISOString(),
      eventType: 'transaction' as const,
      tokenSymbol: 'BONK',
      tokenAddress: 'DezXAZ8c7P32dF2g9fFZR6gSuusqC3g5v6cBQZ1nBkY',
      amount: 50000000,
      price: 0.00001234,
      valueUsd: 617,
      transactionHash: '3x2e1d4c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3',
      blockNumber: 123456789,
      chain: 'solana',
      confidence: 0.95,
      isSuccessful: true,
      message: 'Wallet Whale Master realizó una gran compra de BONK',
      details: {
        previousBalance: 10000,
        newBalance: 15000,
        tokenPrice: 0.00001234,
        priceChange24h: 15.2,
        volume24h: 50000000,
        liquidity: 1000000,
        marketCap: 500000000,
        holderCount: 50000,
        socialScore: 85,
        riskLevel: 'medium' as const,
        tags: ['whale', 'early_adopter', 'high_volume'],
        relatedTransactions: ['tx1', 'tx2', 'tx3'],
        analysis: {
          sentiment: 'bullish' as const,
          volumeAnomaly: true,
          priceAnomaly: false,
          whaleActivity: true
        }
      }
    }

    loggingService.logWalletEvent(walletEvent)
    return walletEvent
  }

  // Simular un evento de scanner
  static simulateScannerEvent() {
    const scannerEvent = {
      id: `scanner-${Date.now()}`,
      timestamp: new Date().toISOString(),
      scannerType: 'token' as const,
      target: '7xKcXWZ6jZ7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
      chain: 'solana',
      severity: 'warning' as const,
      title: 'Token con alta volatilidad detectado',
      message: 'Se detectó un token con alta volatilidad y posibles señales de pump',
      details: {
        score: 75,
        riskFactors: ['Alta volatilidad', 'Baja liquidez', 'Reciente creación'],
        metrics: {
          liquidity: 50000,
          volume24h: 1000000,
          holders: 150,
          age: 2 // días
        },
        flags: {
          honeypot: false,
          rugpull: false,
          low_liquidity: true,
          high_tax: true,
          suspicious: false
        },
        recommendations: [
          'Monitorear precio y volumen',
          'Verificar liquidez adicional',
          'Investigar equipo del proyecto'
        ],
        links: {
          token: 'https://solscan.io/token/7xKcXWZ6jZ7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
          chart: 'https://dexscreener.com/solana/7xKcXWZ6jZ7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
          liquidity: 'https://raydium.io/pool/...',
          holders: 'https://solscan.io/token/7xKcXWZ6jZ7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2#holders'
        }
      }
    }

    loggingService.logScannerEvent(scannerEvent)
    return scannerEvent
  }

  // Simular eventos del sistema
  static simulateSystemEvents() {
    // Evento de inicio del sistema
    loggingService.info('system', 'Sistema iniciado correctamente', {
      title: 'Inicio del Sistema',
      description: 'El bot de trading se ha iniciado en modo simulación',
      data: {
        mode: 'simulation',
        version: '1.0.0',
        uptime: Date.now()
      },
      links: [
        {
          text: 'Ver Documentación',
          url: 'https://docs.cryptobot.pro',
          type: 'external' as const
        }
      ]
    })

    // Evento de conexión API
    loggingService.success('api', 'Conexión a API establecida', {
      title: 'API Conectada',
      description: 'Conexión exitosa a CoinGecko API',
      data: {
        endpoint: 'https://api.coingecko.com/api/v3',
        responseTime: 234,
        status: 'connected'
      }
    })

    // Evento de advertencia
    loggingService.warning('system', 'Alto uso de CPU detectado', {
      title: 'Alerta de Rendimiento',
      description: 'El uso de CPU ha superado el 80%',
      data: {
        cpuUsage: 85,
        memoryUsage: 65,
        activeConnections: 45
      },
      context: {
        server: 'trading-bot-01',
        environment: 'production'
      }
    })

    // Evento de error
    loggingService.error('api', 'Error al consultar precio de token', {
      title: 'Error de API',
      description: 'No se pudo obtener el precio del token BONK',
      data: {
        token: 'BONK',
        error: 'Timeout exceeded',
        retryCount: 3
      },
      stack: 'Error: Request timeout\n    at API.request (/src/lib/api.ts:45:12)\n    at processTicksAndRejections (node:internal/process/task_queues.js:97:5)'
    })
  }

  // Generar todos los eventos de demostración
  static generateAllDemoEvents() {
    console.log('Generando eventos de demostración...')
    
    this.simulateSystemEvents()
    this.simulateTradeEvent()
    this.simulateWalletEvent()
    this.simulateScannerEvent()
    
    // Generar más eventos aleatorios
    setTimeout(() => this.simulateTradeEvent(), 2000)
    setTimeout(() => this.simulateWalletEvent(), 4000)
    setTimeout(() => this.simulateScannerEvent(), 6000)
    
    console.log('Eventos de demostración generados')
  }
}

// Función para iniciar la demostración
export function startDemo() {
  DemoService.generateAllDemoEvents()
}