/**
 * Sistema de Auditoría y Registro Seguro para CryptoBot Pro
 * Implementa logging estructurado, auditoría de eventos y monitoreo de seguridad
 */

import { NextRequest } from 'next/server'

// ===========================================
// TIPOS DE AUDITORÍA
// ===========================================

export enum AuditEventType {
  // Autenticación
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILED = 'login_failed',
  LOGOUT = 'logout',
  PASSWORD_CHANGE = 'password_change',
  
  // Configuración
  CONFIG_UPDATE = 'config_update',
  API_KEY_UPDATE = 'api_key_update',
  WALLET_CONFIG_UPDATE = 'wallet_config_update',
  
  // Trading
  TRADE_EXECUTED = 'trade_executed',
  TRADE_FAILED = 'trade_failed',
  TRADE_CANCELLED = 'trade_cancelled',
  
  // Seguridad
  SECURITY_ALERT = 'security_alert',
  UNAUTHORIZED_ACCESS = 'unauthorized_access',
  RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
  
  // Sistema
  SYSTEM_ERROR = 'system_error',
  API_ERROR = 'api_error',
  DATABASE_ERROR = 'database_error',
  
  // Administración
  USER_CREATED = 'user_created',
  USER_UPDATED = 'user_updated',
  USER_DELETED = 'user_deleted',
  ROLE_CHANGED = 'role_changed'
}

export enum AuditSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

export interface AuditEvent {
  id: string
  timestamp: string
  eventType: AuditEventType
  severity: AuditSeverity
  userId?: string
  sessionId?: string
  ipAddress: string
  userAgent: string
  action: string
  resource?: string
  details: Record<string, any>
  metadata?: Record<string, any>
  tags?: string[]
}

export interface AuditFilter {
  eventType?: AuditEventType[]
  severity?: AuditSeverity[]
  userId?: string[]
  startDate?: string
  endDate?: string
  action?: string
  tags?: string[]
  limit?: number
  offset?: number
}

// ===========================================
// SERVICIO DE AUDITORÍA
// ===========================================

export class AuditService {
  private static instance: AuditService
  private logs: AuditEvent[] = []
  private isDevelopment: boolean

  private constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development'
  }

  /**
   * Obtener instancia singleton
   */
  public static getInstance(): AuditService {
    if (!AuditService.instance) {
      AuditService.instance = new AuditService()
    }
    return AuditService.instance
  }

  /**
   * Registrar evento de auditoría
   */
  async logEvent(event: Omit<AuditEvent, 'id' | 'timestamp'>): Promise<AuditEvent> {
    const auditEvent: AuditEvent = {
      id: this.generateEventId(),
      timestamp: new Date().toISOString(),
      ...event
    }

    // Sanitizar datos sensibles
    auditEvent.details = this.sanitizeSensitiveData(auditEvent.details)
    if (auditEvent.metadata) {
      auditEvent.metadata = this.sanitizeSensitiveData(auditEvent.metadata)
    }

    // Almacenar en memoria (en producción, iría a base de datos)
    this.logs.push(auditEvent)

    // Mantener solo los últimos 10,000 logs en memoria
    if (this.logs.length > 10000) {
      this.logs = this.logs.slice(-10000)
    }

    // En desarrollo, imprimir en consola
    if (this.isDevelopment) {
      this.printToConsole(auditEvent)
    }

    // En producción, enviar a servicio de logging externo
    if (process.env.NODE_ENV === 'production') {
      await this.sendToExternalService(auditEvent)
    }

    return auditEvent
  }

  /**
   * Consultar eventos de auditoría
   */
  async queryEvents(filter: AuditFilter = {}): Promise<{
    events: AuditEvent[]
    total: number
    hasMore: boolean
  }> {
    let filteredEvents = [...this.logs]

    // Aplicar filtros
    if (filter.eventType && filter.eventType.length > 0) {
      filteredEvents = filteredEvents.filter(event => 
        filter.eventType!.includes(event.eventType)
      )
    }

    if (filter.severity && filter.severity.length > 0) {
      filteredEvents = filteredEvents.filter(event => 
        filter.severity!.includes(event.severity)
      )
    }

    if (filter.userId && filter.userId.length > 0) {
      filteredEvents = filteredEvents.filter(event => 
        event.userId && filter.userId!.includes(event.userId)
      )
    }

    if (filter.startDate) {
      const startDate = new Date(filter.startDate)
      filteredEvents = filteredEvents.filter(event => 
        new Date(event.timestamp) >= startDate
      )
    }

    if (filter.endDate) {
      const endDate = new Date(filter.endDate)
      filteredEvents = filteredEvents.filter(event => 
        new Date(event.timestamp) <= endDate
      )
    }

    if (filter.action) {
      filteredEvents = filteredEvents.filter(event => 
        event.action.toLowerCase().includes(filter.action!.toLowerCase())
      )
    }

    if (filter.tags && filter.tags.length > 0) {
      filteredEvents = filteredEvents.filter(event => 
        event.tags && event.tags.some(tag => filter.tags!.includes(tag))
      )
    }

    // Ordenar por timestamp (más reciente primero)
    filteredEvents.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )

    const total = filteredEvents.length
    const offset = filter.offset || 0
    const limit = Math.min(filter.limit || 50, 100) // Máximo 100 por consulta
    
    const events = filteredEvents.slice(offset, offset + limit)
    const hasMore = offset + limit < total

    return { events, total, hasMore }
  }

  /**
   * Obtener estadísticas de auditoría
   */
  async getStats(startDate?: string, endDate?: string): Promise<{
    totalEvents: number
    eventsByType: Record<AuditEventType, number>
    eventsBySeverity: Record<AuditSeverity, number>
    topUsers: Array<{ userId: string; count: number }>
    recentAlerts: AuditEvent[]
  }> {
    const filter: AuditFilter = { startDate, endDate }
    const { events } = await this.queryEvents(filter)

    const eventsByType: Record<AuditEventType, number> = {} as any
    const eventsBySeverity: Record<AuditSeverity, number> = {} as any
    const userCounts: Record<string, number> = {}

    events.forEach(event => {
      // Contar por tipo
      eventsByType[event.eventType] = (eventsByType[event.eventType] || 0) + 1
      
      // Contar por severidad
      eventsBySeverity[event.severity] = (eventsBySeverity[event.severity] || 0) + 1
      
      // Contar por usuario
      if (event.userId) {
        userCounts[event.userId] = (userCounts[event.userId] || 0) + 1
      }
    })

    // Top usuarios
    const topUsers = Object.entries(userCounts)
      .map(([userId, count]) => ({ userId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    // Alertas recientes
    const recentAlerts = events
      .filter(event => 
        event.severity === AuditSeverity.ERROR || 
        event.severity === AuditSeverity.CRITICAL
      )
      .slice(0, 20)

    return {
      totalEvents: events.length,
      eventsByType,
      eventsBySeverity,
      topUsers,
      recentAlerts
    }
  }

  /**
   * Exportar eventos a formato específico
   */
  async exportEvents(
    format: 'json' | 'csv' | 'xml',
    filter: AuditFilter = {}
  ): Promise<string> {
    const { events } = await this.queryEvents({ ...filter, limit: 10000 })

    switch (format) {
      case 'json':
        return JSON.stringify(events, null, 2)
      
      case 'csv':
        return this.convertToCSV(events)
      
      case 'xml':
        return this.convertToXML(events)
      
      default:
        throw new Error(`Formato no soportado: ${format}`)
    }
  }

  /**
   * Limpiar eventos antiguos
   */
  async cleanupEvents(olderThanDays: number = 90): Promise<number> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays)
    
    const originalLength = this.logs.length
    this.logs = this.logs.filter(event => 
      new Date(event.timestamp) >= cutoffDate
    )
    
    return originalLength - this.logs.length
  }

  // ===========================================
  // MÉTODOS PRIVADOS
  // ===========================================

  private generateEventId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private sanitizeSensitiveData(data: Record<string, any>): Record<string, any> {
    const sensitiveKeys = [
      'password', 'privateKey', 'secret', 'token', 'apiKey', 
      'authorization', 'credit_card', 'ssn', 'social_security'
    ]
    
    const sanitized: Record<string, any> = {}
    
    for (const [key, value] of Object.entries(data)) {
      if (sensitiveKeys.some(sensitive => 
        key.toLowerCase().includes(sensitive.toLowerCase())
      )) {
        sanitized[key] = this.maskValue(value)
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.sanitizeSensitiveData(value)
      } else {
        sanitized[key] = value
      }
    }
    
    return sanitized
  }

  private maskValue(value: any): string {
    if (typeof value !== 'string') {
      return '[REDACTED]'
    }
    
    if (value.length <= 8) {
      return '*'.repeat(8)
    }
    
    return (
      '*'.repeat(Math.min(12, value.length - 4)) + 
      value.slice(-4)
    )
  }

  private printToConsole(event: AuditEvent): void {
    const timestamp = new Date(event.timestamp).toISOString()
    const color = this.getSeverityColor(event.severity)
    
    console.log(
      `\x1b[${color}m[${event.severity.toUpperCase()}]\x1b[0m ` +
      `${timestamp} - ${event.eventType} - ` +
      `${event.action} - ` +
      (event.userId ? `User: ${event.userId} - ` : '') +
      `IP: ${event.ipAddress}`
    )
    
    if (Object.keys(event.details).length > 0) {
      console.log('  Details:', JSON.stringify(event.details, null, 2))
    }
  }

  private getSeverityColor(severity: AuditSeverity): string {
    switch (severity) {
      case AuditSeverity.INFO: return '36' // Cyan
      case AuditSeverity.WARNING: return '33' // Yellow
      case AuditSeverity.ERROR: return '31' // Red
      case AuditSeverity.CRITICAL: return '41;1' // Bright red background
      default: return '37' // White
    }
  }

  private async sendToExternalService(event: AuditEvent): Promise<void> {
    // En producción, aquí se enviaría a servicios como:
    // - Datadog
    // - Sentry
    // - Loggly
    // - ELK Stack
    
    if (event.severity === AuditSeverity.CRITICAL) {
      // Enviar alerta inmediata para eventos críticos
      console.error('CRITICAL SECURITY EVENT:', event)
    }
  }

  private convertToCSV(events: AuditEvent[]): string {
    const headers = [
      'id', 'timestamp', 'eventType', 'severity', 'userId', 
      'ipAddress', 'action', 'resource', 'details'
    ]
    
    const rows = events.map(event => [
      event.id,
      event.timestamp,
      event.eventType,
      event.severity,
      event.userId || '',
      event.ipAddress,
      event.action,
      event.resource || '',
      JSON.stringify(event.details)
    ])
    
    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
  }

  private convertToXML(events: AuditEvent[]): string {
    const xmlEvents = events.map(event => `
    <event>
      <id>${event.id}</id>
      <timestamp>${event.timestamp}</timestamp>
      <eventType>${event.eventType}</eventType>
      <severity>${event.severity}</severity>
      <userId>${event.userId || ''}</userId>
      <ipAddress>${event.ipAddress}</ipAddress>
      <action>${event.action}</action>
      <resource>${event.resource || ''}</resource>
      <details>${JSON.stringify(event.details)}</details>
    </event>`).join('')

    return `<?xml version="1.0" encoding="UTF-8"?>
<audit>
  <events>${xmlEvents}
  </events>
</audit>`
  }
}

// ===========================================
// UTILIDADES DE AUDITORÍA
// ===========================================

/**
 * Middleware para registrar auditoría en requests API
 */
export async function auditMiddleware(
  request: NextRequest,
  eventType: AuditEventType,
  action: string,
  details: Record<string, any> = {}
): Promise<void> {
  const auditService = AuditService.getInstance()
  
  // Obtener información de la request
  const ipAddress = this.getClientIP(request)
  const userAgent = request.headers.get('user-agent') || 'Unknown'
  
  // Obtener información de usuario (si está autenticado)
  const userId = request.headers.get('x-user-id') || undefined
  const sessionId = request.headers.get('x-session-id') || undefined
  
  await auditService.logEvent({
    eventType,
    severity: AuditSeverity.INFO,
    userId,
    sessionId,
    ipAddress,
    userAgent,
    action,
    details
  })
}

/**
 * Obtener IP real del cliente
 */
function getClientIP(request: NextRequest): string {
  // Check for common proxy headers
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, the first one is the client
    return forwarded.split(',')[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  // Fallback to remote address
  return '127.0.0.1' // En producción, esto vendría de la conexión
}

// ===========================================
// EXPORTACIONES
// ===========================================

export {
  AuditService,
  AuditEventType,
  AuditSeverity,
  type AuditEvent,
  type AuditFilter
}

export default AuditService.getInstance()