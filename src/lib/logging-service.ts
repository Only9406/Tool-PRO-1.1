import { useState, useEffect, useCallback } from 'react'
import { LogEntry, LogDetails, LogLink, LogAction, TradingEvent, WalletTrackingEvent, ScannerEvent } from '@/types/logging'

class LoggingService {
  private logs: LogEntry[] = []
  private maxLogs = 1000
  private listeners: Set<(log: LogEntry) => void> = new Set()

  // Niveles de log con colores y prioridades
  private levels = {
    debug: { priority: 0, color: '#6B7280' },
    info: { priority: 1, color: '#3B82F6' },
    success: { priority: 2, color: '#10B981' },
    warning: { priority: 3, color: '#F59E0B' },
    error: { priority: 4, color: '#EF4444' }
  }

  // Categorías de log
  private categories = {
    system: 'Sistema',
    trading: 'Trading',
    wallet: 'Wallet',
    api: 'API',
    scanner: 'Scanner',
    simulation: 'Simulación'
  }

  // Agregar un listener para logs en tiempo real
  addListener(listener: (log: LogEntry) => void) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  // Generar ID único para cada log
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // Crear enlaces a exploradores blockchain
  private createBlockchainLinks(
    type: 'transaction' | 'wallet' | 'token',
    address: string,
    chain: string = 'solana'
  ): LogLink[] {
    const links: LogLink[] = []
    
    const explorers = {
      solana: {
        transaction: `https://solscan.io/tx/${address}`,
        wallet: `https://solscan.io/account/${address}`,
        token: `https://solscan.io/token/${address}`
      },
      ethereum: {
        transaction: `https://etherscan.io/tx/${address}`,
        wallet: `https://etherscan.io/address/${address}`,
        token: `https://etherscan.io/token/${address}`
      },
      bsc: {
        transaction: `https://bscscan.com/tx/${address}`,
        wallet: `https://bscscan.com/address/${address}`,
        token: `https://bscscan.com/token/${address}`
      },
      polygon: {
        transaction: `https://polygonscan.com/tx/${address}`,
        wallet: `https://polygonscan.com/address/${address}`,
        token: `https://polygonscan.com/token/${address}`
      }
    }

    const explorer = explorers[chain as keyof typeof explorers] || explorers.solana
    
    if (explorer[type]) {
      links.push({
        text: this.getLinkText(type, chain),
        url: explorer[type],
        type,
        chain: chain as any
      })
    }

    return links
  }

  private getLinkText(type: string, chain: string): string {
    const texts = {
      transaction: `Ver Transacción (${chain})`,
      wallet: `Ver Wallet (${chain})`,
      token: `Ver Token (${chain})`
    }
    return texts[type as keyof typeof texts] || 'Ver En Explorer'
  }

  // Método principal de logging
  log(
    level: LogEntry['level'],
    category: LogEntry['category'],
    message: string,
    details?: LogDetails,
    metadata?: Record<string, any>
  ): LogEntry {
    const logEntry: LogEntry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      details,
      metadata
    }

    this.logs.unshift(logEntry)
    
    // Mantener límite de logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs)
    }

    // Notificar a listeners
    this.listeners.forEach(listener => listener(logEntry))

    // También guardar en localStorage para persistencia
    this.saveToLocalStorage()

    return logEntry
  }

  // Métodos de conveniencia por nivel
  debug(category: LogEntry['category'], message: string, details?: LogDetails, metadata?: Record<string, any>) {
    return this.log('debug', category, message, details, metadata)
  }

  info(category: LogEntry['category'], message: string, details?: LogDetails, metadata?: Record<string, any>) {
    return this.log('info', category, message, details, metadata)
  }

  success(category: LogEntry['category'], message: string, details?: LogDetails, metadata?: Record<string, any>) {
    return this.log('success', category, message, details, metadata)
  }

  warning(category: LogEntry['category'], message: string, details?: LogDetails, metadata?: Record<string, any>) {
    return this.log('warning', category, message, details, metadata)
  }

  error(category: LogEntry['category'], message: string, details?: LogDetails, metadata?: Record<string, any>) {
    return this.log('error', category, message, details, metadata)
  }

  // Métodos específicos para trading
  logTradingEvent(event: TradingEvent) {
    const details: LogDetails = {
      title: `${event.type.toUpperCase()}: ${event.tokenSymbol}`,
      description: `${event.type} de ${event.amount} ${event.tokenSymbol} a $${event.price}`,
      data: event,
      links: []
    }

    // Agregar enlaces a exploradores
    if (event.transactionHash) {
      details.links?.push(...this.createBlockchainLinks('transaction', event.transactionHash, event.chain))
    }

    if (event.tokenAddress) {
      details.links?.push(...this.createBlockchainLinks('token', event.tokenAddress, event.chain))
    }

    // Agregar enlace a gráfico
    details.links?.push({
      text: 'Ver Gráfico',
      url: `https://dexscreener.com/${event.chain}/${event.tokenAddress}`,
      type: 'external'
    })

    const level = event.status === 'completed' ? 'success' : 
                 event.status === 'failed' ? 'error' : 'info'

    return this.log(level, 'trading', event.message, details, { eventId: event.id })
  }

  // Métodos específicos para wallet tracking
  logWalletEvent(event: WalletTrackingEvent) {
    const details: LogDetails = {
      title: `Wallet Event: ${event.walletName || event.walletAddress}`,
      description: `${event.eventType} - ${event.tokenSymbol || 'Unknown'}`,
      data: event,
      links: []
    }

    // Agregar enlaces a exploradores
    if (event.transactionHash) {
      details.links?.push(...this.createBlockchainLinks('transaction', event.transactionHash, event.chain))
    }

    details.links?.push(...this.createBlockchainLinks('wallet', event.walletAddress, event.chain))

    if (event.tokenAddress) {
      details.links?.push(...this.createBlockchainLinks('token', event.tokenAddress, event.chain))
    }

    const level = event.isSuccessful ? 'success' : 'warning'

    return this.log(level, 'wallet', event.message, details, { eventId: event.id })
  }

  // Métodos específicos para scanner
  logScannerEvent(event: ScannerEvent) {
    const details: LogDetails = {
      title: event.title,
      description: event.message,
      data: event,
      links: []
    }

    // Agregar enlaces según el tipo de scanner
    if (event.details.links.token) {
      details.links?.push(...this.createBlockchainLinks('token', event.target, event.chain))
    }

    // Agregar enlace a DexScreener
    details.links?.push({
      text: 'Ver en DexScreener',
      url: `https://dexscreener.com/${event.chain}/${event.target}`,
      type: 'external'
    })

    const level = event.severity === 'danger' ? 'error' : event.severity

    return this.log(level, 'scanner', event.message, details, { eventId: event.id })
  }

  // Obtener logs con filtros
  getLogs(filters?: {
    level?: LogEntry['level'][]
    category?: LogEntry['category'][]
    startDate?: string
    endDate?: string
    search?: string
    limit?: number
  }): LogEntry[] {
    let filteredLogs = [...this.logs]

    if (filters) {
      if (filters.level && filters.level.length > 0) {
        filteredLogs = filteredLogs.filter(log => filters.level!.includes(log.level))
      }

      if (filters.category && filters.category.length > 0) {
        filteredLogs = filteredLogs.filter(log => filters.category!.includes(log.category))
      }

      if (filters.startDate) {
        filteredLogs = filteredLogs.filter(log => log.timestamp >= filters.startDate!)
      }

      if (filters.endDate) {
        filteredLogs = filteredLogs.filter(log => log.timestamp <= filters.endDate!)
      }

      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        filteredLogs = filteredLogs.filter(log => 
          log.message.toLowerCase().includes(searchLower) ||
          (log.details?.title?.toLowerCase().includes(searchLower)) ||
          (log.details?.description?.toLowerCase().includes(searchLower))
        )
      }

      if (filters.limit) {
        filteredLogs = filteredLogs.slice(0, filters.limit)
      }
    }

    return filteredLogs
  }

  // Obtener estadísticas de logs
  getLogStats() {
    const stats = {
      total: this.logs.length,
      byLevel: {} as Record<string, number>,
      byCategory: {} as Record<string, number>,
      recent: this.logs.slice(0, 10),
      errors: this.logs.filter(log => log.level === 'error'),
      warnings: this.logs.filter(log => log.level === 'warning')
    }

    this.logs.forEach(log => {
      stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1
      stats.byCategory[log.category] = (stats.byCategory[log.category] || 0) + 1
    })

    return stats
  }

  // Limpiar logs
  clearLogs() {
    this.logs = []
    this.saveToLocalStorage()
  }

  // Exportar logs
  exportLogs(format: 'json' | 'csv' = 'json'): string {
    if (format === 'json') {
      return JSON.stringify(this.logs, null, 2)
    } else {
      // CSV format
      const headers = ['ID', 'Timestamp', 'Level', 'Category', 'Message', 'Details']
      const rows = this.logs.map(log => [
        log.id,
        log.timestamp,
        log.level,
        log.category,
        log.message,
        JSON.stringify(log.details || {})
      ])
      
      return [headers, ...rows].map(row => row.join(',')).join('\n')
    }
  }

  // Guardar en localStorage
  private saveToLocalStorage() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('trading_bot_logs', JSON.stringify(this.logs))
      } catch (error) {
        console.error('Error saving logs to localStorage:', error)
      }
    }
  }

  // Cargar desde localStorage
  loadFromLocalStorage() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('trading_bot_logs')
        if (saved) {
          this.logs = JSON.parse(saved)
        }
      } catch (error) {
        console.error('Error loading logs from localStorage:', error)
      }
    }
  }
}

// Exportar instancia singleton
export const loggingService = new LoggingService()

// Hook para React
export function useLogging() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [stats, setStats] = useState(() => loggingService.getLogStats())

  useEffect(() => {
    // Cargar logs desde localStorage
    loggingService.loadFromLocalStorage()
    
    // Escuchar nuevos logs
    const unsubscribe = loggingService.addListener((log) => {
      setLogs(prev => {
        const newLogs = [log, ...prev]
        // Actualizar stats cuando cambian los logs
        setStats(loggingService.getLogStats())
        return newLogs
      })
    })

    // Establecer logs iniciales
    const initialLogs = loggingService.getLogs()
    setLogs(initialLogs)
    setStats(loggingService.getLogStats())

    return () => {
      unsubscribe()
    }
  }, [])

  // Memoizar getLogs para evitar recreaciones innecesarias
  const getLogsMemo = useCallback((filters?: any) => {
    return loggingService.getLogs(filters)
  }, [])

  return {
    logs,
    stats,
    addLog: (
      level: LogEntry['level'],
      category: LogEntry['category'],
      message: string,
      details?: LogDetails,
      metadata?: Record<string, any>
    ) => {
      const newLog = loggingService.log(level, category, message, details, metadata)
      setStats(loggingService.getLogStats())
      return newLog
    },
    getLogs: getLogsMemo,
    clearLogs: () => {
      loggingService.clearLogs()
      setLogs([])
      setStats(loggingService.getLogStats())
    },
    exportLogs: (format: 'json' | 'csv') => loggingService.exportLogs(format)
  }
}