/**
 * Middleware de Seguridad Integral para CryptoBot Pro
 * Combina validación, autenticación, auditoría y protección
 */

import { NextRequest, NextResponse } from 'next/server'
import { ApiValidationMiddleware, ValidationResult } from './api-validation-middleware'
import { AuditService, AuditEventType, AuditSeverity } from './audit-service'
import { secureConfig } from './secure-config'

// ===========================================
// TIPOS
// ===========================================

export interface SecurityContext {
  isAuthenticated: boolean
  userId?: string
  userRole?: 'user' | 'admin'
  sessionId?: string
  clientIP: string
  userAgent: string
  requestPath: string
  requestMethod: string
  timestamp: string
}

export interface SecurityMiddlewareOptions {
  requireAuth?: boolean
  requireAdmin?: boolean
  require2FA?: boolean
  validateSchema?: any
  sanitize?: boolean
  rateLimit?: {
    windowMs: number
    max: number
    keyGenerator?: (req: NextRequest) => string
  }
  audit?: boolean
  auditEventType?: AuditEventType
  auditAction?: string
}

// ===========================================
// CLASE PRINCIPAL
// ===========================================

export class SecurityMiddleware {
  private auditService: AuditService
  private validationMiddleware: ApiValidationMiddleware

  constructor() {
    this.auditService = AuditService.getInstance()
    this.validationMiddleware = new ApiValidationMiddleware()
  }

  /**
   * Ejecuta middleware de seguridad completo
   */
  async execute(
    request: NextRequest,
    options: SecurityMiddlewareOptions = {}
  ): Promise<{
    success: boolean
    context?: SecurityContext
    response?: NextResponse
    error?: {
      message: string
      code: string
      details?: string[]
    }
  }> {
    try {
      // 1. Crear contexto de seguridad inicial
      const context = this.createSecurityContext(request)

      // 2. Validación básica de la request
      const basicValidation = await this.validateBasicRequest(request)
      if (!basicValidation.success) {
        return this.createErrorResponse(basicValidation, context)
      }

      // 3. Rate limiting
      if (options.rateLimit) {
        const rateLimitResult = await this.checkRateLimit(request, options.rateLimit)
        if (!rateLimitResult.success) {
          await this.auditService.logEvent({
            eventType: AuditEventType.RATE_LIMIT_EXCEEDED,
            severity: AuditSeverity.WARNING,
            userId: context.userId,
            ipAddress: context.clientIP,
            userAgent: context.userAgent,
            action: 'rate_limit_exceeded',
            details: {
              path: context.requestPath,
              method: context.requestMethod,
              limit: options.rateLimit.max
            }
          })
          return this.createErrorResponse(rateLimitResult, context)
        }
      }

      // 4. Autenticación
      if (options.requireAuth) {
        const authResult = await this.checkAuthentication(request)
        if (!authResult.success) {
          await this.auditService.logEvent({
            eventType: AuditEventType.UNAUTHORIZED_ACCESS,
            severity: AuditSeverity.ERROR,
            userId: context.userId,
            ipAddress: context.clientIP,
            userAgent: context.userAgent,
            action: 'unauthorized_access_attempt',
            details: {
              path: context.requestPath,
              method: context.requestMethod
            }
          })
          return this.createErrorResponse(authResult, context)
        }

        // Actualizar contexto con info de autenticación
        context.isAuthenticated = true
        context.userId = authResult.userId
        context.userRole = authResult.userRole
        context.sessionId = authResult.sessionId
      }

      // 5. Verificación de rol de admin
      if (options.requireAdmin && context.userRole !== 'admin') {
        await this.auditService.logEvent({
          eventType: AuditEventType.UNAUTHORIZED_ACCESS,
          severity: AuditSeverity.ERROR,
          userId: context.userId,
          ipAddress: context.clientIP,
          userAgent: context.userAgent,
          action: 'admin_access_denied',
          details: {
            path: context.requestPath,
            method: context.requestMethod,
            userRole: context.userRole
          }
        })
        return {
          success: false,
          error: {
            message: 'Permisos de administrador requeridos',
            code: 'ADMIN_REQUIRED'
          }
        }
      }

      // 6. Verificación de 2FA
      if (options.require2FA) {
        const twoFactorResult = await this.check2FA(request)
        if (!twoFactorResult.success) {
          await this.auditService.logEvent({
            eventType: AuditEventType.SECURITY_ALERT,
            severity: AuditSeverity.WARNING,
            userId: context.userId,
            ipAddress: context.clientIP,
            userAgent: context.userAgent,
            action: '2fa_required',
            details: {
              path: context.requestPath,
              method: context.requestMethod
            }
          })
          return this.createErrorResponse(twoFactorResult, context)
        }
      }

      // 7. Validación de datos de entrada
      let validatedData: any = {}
      if (options.validateSchema) {
        const validationResult = await this.validationMiddleware.validateRequest(
          request,
          {
            schema: options.validateSchema,
            sanitize: options.sanitize !== false
          }
        )

        if (!validationResult.success) {
          await this.auditService.logEvent({
            eventType: AuditEventType.SECURITY_ALERT,
            severity: AuditSeverity.WARNING,
            userId: context.userId,
            ipAddress: context.clientIP,
            userAgent: context.userAgent,
            action: 'validation_failed',
            details: {
              path: context.requestPath,
              method: context.requestMethod,
              errors: validationResult.error?.details
            }
          })
          return {
            success: false,
            error: validationResult.error
          }
        }

        validatedData = validationResult.data
      }

      // 8. Auditoría de la request
      if (options.audit !== false) {
        await this.auditService.logEvent({
          eventType: options.auditEventType || AuditEventType.SYSTEM_ERROR,
          severity: AuditSeverity.INFO,
          userId: context.userId,
          sessionId: context.sessionId,
          ipAddress: context.clientIP,
          userAgent: context.userAgent,
          action: options.auditAction || 'api_request',
          details: {
            path: context.requestPath,
            method: context.requestMethod,
            hasValidatedData: Object.keys(validatedData).length > 0,
            dataKeys: Object.keys(validatedData)
          }
        })
      }

      return {
        success: true,
        context,
        response: NextResponse.json({
          success: true,
          data: validatedData,
          context: {
            isAuthenticated: context.isAuthenticated,
            userId: context.userId,
            userRole: context.userRole
          }
        })
      }

    } catch (error) {
      console.error('Error en middleware de seguridad:', error)
      
      await this.auditService.logEvent({
        eventType: AuditEventType.SYSTEM_ERROR,
        severity: AuditSeverity.CRITICAL,
        ipAddress: this.getClientIP(request),
        userAgent: request.headers.get('user-agent') || 'Unknown',
        action: 'security_middleware_error',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          path: request.nextUrl.pathname
        }
      })

      return {
        success: false,
        error: {
          message: 'Error interno de seguridad',
          code: 'SECURITY_ERROR'
        }
      }
    }
  }

  // ===========================================
  // MÉTODOS DE VALIDACIÓN
  // ===========================================

  private createSecurityContext(request: NextRequest): SecurityContext {
    return {
      isAuthenticated: false,
      clientIP: this.getClientIP(request),
      userAgent: request.headers.get('user-agent') || 'Unknown',
      requestPath: request.nextUrl.pathname,
      requestMethod: request.method,
      timestamp: new Date().toISOString()
    }
  }

  private async validateBasicRequest(request: NextRequest): Promise<ValidationResult> {
    // Verificar método HTTP
    const validMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']
    if (!validMethods.includes(request.method)) {
      return {
        success: false,
        error: {
          message: 'Método HTTP no permitido',
          code: 'INVALID_METHOD'
        },
        status: 405
      }
    }

    // Verificar Content-Type para métodos que envían body
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
      const contentType = request.headers.get('content-type')
      if (!contentType?.includes('application/json')) {
        return {
          success: false,
          error: {
            message: 'Content-Type debe ser application/json',
            code: 'INVALID_CONTENT_TYPE'
          },
          status: 415
        }
      }
    }

    return { success: true, status: 200 }
  }

  private async checkAuthentication(request: NextRequest): Promise<{
    success: boolean
    userId?: string
    userRole?: 'user' | 'admin'
    sessionId?: string
  }> {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { success: false }
    }

    const token = authHeader.substring(7)
    
    // En producción, aquí se verificaría el token JWT
    // Por ahora, simulamos la verificación
    if (token.length < 10) {
      return { success: false }
    }

    // Simular extracción de datos del token
    return {
      success: true,
      userId: '1', // ID de usuario simulado
      userRole: 'admin', // Rol simulado
      sessionId: 'session_123' // ID de sesión simulado
    }
  }

  private async check2FA(request: NextRequest): Promise<ValidationResult> {
    // En producción, aquí se verificaría el 2FA
    // Por ahora, siempre retornamos éxito
    return { success: true, status: 200 }
  }

  private async checkRateLimit(
    request: NextRequest,
    rateLimit: SecurityMiddlewareOptions['rateLimit']
  ): Promise<ValidationResult> {
    if (!rateLimit) {
      return { success: true, status: 200 }
    }

    // En producción, aquí se implementaría rate limiting con Redis o similar
    // Por ahora, simulamos que siempre está dentro del límite
    return { success: true, status: 200 }
  }

  private createErrorResponse(
    result: ValidationResult,
    context: SecurityContext
  ): {
    success: boolean
    response?: NextResponse
    error?: {
      message: string
      code: string
      details?: string[]
    }
  } {
    const response = NextResponse.json(
      {
        success: false,
        error: result.error,
        timestamp: new Date().toISOString()
      },
      { status: result.status || 400 }
    )

    return {
      success: false,
      response,
      error: result.error
    }
  }

  private getClientIP(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for')
    const realIP = request.headers.get('x-real-ip')
    
    if (forwarded) {
      return forwarded.split(',')[0].trim()
    }
    
    if (realIP) {
      return realIP
    }
    
    return '127.0.0.1'
  }
}

// ===========================================
// UTILIDADES
// ===========================================

/**
 * Middleware wrapper para uso en rutas API
 */
export function withSecurity(
  options: SecurityMiddlewareOptions = {}
) {
  const securityMiddleware = new SecurityMiddleware()
  
  return async (
    request: NextRequest,
    handler: (data: any, context: SecurityContext) => Promise<NextResponse>
  ) => {
    const result = await securityMiddleware.execute(request, options)
    
    if (!result.success || !result.context) {
      return result.response || NextResponse.json(
        { success: false, error: result.error },
        { status: 401 }
      )
    }
    
    try {
      // Parsear body si es necesario
      let data: any = {}
      if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
        try {
          data = await request.json()
        } catch (error) {
          // Ignorar error si no hay body
        }
      }
      
      return await handler(data, result.context)
    } catch (error) {
      console.error('Error en handler de API:', error)
      
      return NextResponse.json(
        {
          success: false,
          error: {
            message: 'Error interno del servidor',
            code: 'INTERNAL_ERROR'
          },
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      )
    }
  }
}

/**
 * Decorador para requerir autenticación
 */
export function requireAuth() {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value
    
    descriptor.value = async function (request: NextRequest, ...args: any[]) {
      const securityMiddleware = new SecurityMiddleware()
      const result = await securityMiddleware.execute(request, { requireAuth: true })
      
      if (!result.success) {
        return result.response || NextResponse.json(
          { success: false, error: result.error },
          { status: 401 }
        )
      }
      
      return originalMethod.apply(this, [request, ...args])
    }
    
    return descriptor
  }
}

/**
 * Decorador para requerir rol de admin
 */
export function requireAdmin() {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value
    
    descriptor.value = async function (request: NextRequest, ...args: any[]) {
      const securityMiddleware = new SecurityMiddleware()
      const result = await securityMiddleware.execute(request, { 
        requireAuth: true, 
        requireAdmin: true 
      })
      
      if (!result.success) {
        return result.response || NextResponse.json(
          { success: false, error: result.error },
          { status: 403 }
        )
      }
      
      return originalMethod.apply(this, [request, ...args])
    }
    
    return descriptor
  }
}

// ===========================================
// EXPORTACIONES
// ===========================================

export {
  SecurityMiddleware,
  withSecurity,
  requireAuth,
  requireAdmin
}

export default SecurityMiddleware