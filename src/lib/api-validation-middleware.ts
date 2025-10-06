/**
 * Middleware de validación para rutas API
 * Implementa validación y sanitización robusta para todas las peticiones
 */

import { NextRequest, NextResponse } from 'next/server'
import { validateData, validateDataOrThrow, sanitizeObject } from './validation-schemas'
import { ZodError } from 'zod'

// ===========================================
// TIPOS
// ===========================================

export interface ValidationMiddlewareOptions {
  schema?: any
  sanitize?: boolean
  requireAuth?: boolean
  requireAdmin?: boolean
  rateLimit?: {
    windowMs: number
    max: number
  }
}

export interface ValidationResult<T = any> {
  success: boolean
  data?: T
  error?: {
    message: string
    details?: string[]
    code: string
  }
  status: number
}

// ===========================================
// CLASE PRINCIPAL
// ===========================================

export class ApiValidationMiddleware {
  private options: ValidationMiddlewareOptions

  constructor(options: ValidationMiddlewareOptions = {}) {
    this.options = {
      sanitize: true,
      requireAuth: false,
      requireAdmin: false,
      ...options
    }
  }

  /**
   * Valida una petición HTTP
   */
  async validateRequest<T = any>(
    request: NextRequest,
    customOptions?: Partial<ValidationMiddlewareOptions>
  ): Promise<ValidationResult<T>> {
    const options = { ...this.options, ...customOptions }

    try {
      // 1. Verificar método HTTP
      if (!this.isValidMethod(request.method)) {
        return this.createError(
          'Método HTTP no permitido',
          'METHOD_NOT_ALLOWED',
          405
        )
      }

      // 2. Verificar Content-Type
      const contentType = request.headers.get('content-type')
      if (request.method !== 'GET' && request.method !== 'HEAD' && 
          !contentType?.includes('application/json')) {
        return this.createError(
          'Content-Type debe ser application/json',
          'INVALID_CONTENT_TYPE',
          415
        )
      }

      // 3. Parsear y validar body
      let body: any = {}
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        try {
          body = await request.json()
        } catch (error) {
          return this.createError(
            'JSON inválido en el cuerpo de la petición',
            'INVALID_JSON',
            400
          )
        }
      }

      // 4. Validar contra esquema si se proporciona
      let validatedData: T = body as T
      if (options.schema) {
        const validation = validateData(options.schema, body)
        if (!validation.success) {
          return this.createError(
            'Datos de entrada inválidos',
            'VALIDATION_ERROR',
            400,
            this.formatZodError(validation.error)
          )
        }
        validatedData = validation.data
      }

      // 5. Sanitizar datos si está habilitado
      if (options.sanitize) {
        validatedData = sanitizeObject(validatedData)
      }

      // 6. Verificar autenticación si es requerida
      if (options.requireAuth) {
        const authResult = await this.checkAuthentication(request)
        if (!authResult.success) {
          return authResult
        }
      }

      // 7. Verificar permisos de admin si es requerido
      if (options.requireAdmin) {
        const adminResult = await this.checkAdminPermissions(request)
        if (!adminResult.success) {
          return adminResult
        }
      }

      // 8. Aplicar rate limiting si está configurado
      if (options.rateLimit) {
        const rateLimitResult = await this.checkRateLimit(request, options.rateLimit)
        if (!rateLimitResult.success) {
          return rateLimitResult
        }
      }

      return {
        success: true,
        data: validatedData,
        status: 200
      }

    } catch (error) {
      console.error('Error en validación de API:', error)
      
      if (error instanceof ZodError) {
        return this.createError(
          'Error de validación',
          'VALIDATION_ERROR',
          400,
          this.formatZodError(error)
        )
      }

      return this.createError(
        'Error interno del servidor',
        'INTERNAL_ERROR',
        500
      )
    }
  }

  /**
   * Verifica si el método HTTP es válido
   */
  private isValidMethod(method: string): boolean {
    const validMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']
    return validMethods.includes(method)
  }

  /**
   * Verifica la autenticación del usuario
   */
  private async checkAuthentication(request: NextRequest): Promise<ValidationResult> {
    try {
      const authHeader = request.headers.get('authorization')
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return this.createError(
          'Token de autenticación requerido',
          'AUTH_REQUIRED',
          401
        )
      }

      const token = authHeader.substring(7)
      
      // Aquí iría la lógica de verificación del token
      // Por ahora, simplemente verificamos que no esté vacío
      if (!token || token.length < 10) {
        return this.createError(
          'Token de autenticación inválido',
          'INVALID_TOKEN',
          401
        )
      }

      return { success: true, status: 200 }
    } catch (error) {
      return this.createError(
        'Error en autenticación',
        'AUTH_ERROR',
        401
      )
    }
  }

  /**
   * Verifica permisos de administrador
   */
  private async checkAdminPermissions(request: NextRequest): Promise<ValidationResult> {
    try {
      // Aquí iría la lógica para verificar si el usuario es admin
      // Por ahora, simplemente retornamos éxito
      return { success: true, status: 200 }
    } catch (error) {
      return this.createError(
        'Permisos de administrador requeridos',
        'ADMIN_REQUIRED',
        403
      )
    }
  }

  /**
   * Verifica rate limiting
   */
  private async checkRateLimit(
    request: NextRequest, 
    rateLimit: { windowMs: number; max: number }
  ): Promise<ValidationResult> {
    try {
      // Aquí iría la lógica de rate limiting
      // Por ahora, simplemente retornamos éxito
      return { success: true, status: 200 }
    } catch (error) {
      return this.createError(
        'Límite de peticiones excedido',
        'RATE_LIMIT_EXCEEDED',
        429
      )
    }
  }

  /**
   * Crea un objeto de error estandarizado
   */
  private createError(
    message: string,
    code: string,
    status: number,
    details?: string[]
  ): ValidationResult {
    return {
      success: false,
      error: {
        message,
        details,
        code
      },
      status
    }
  }

  /**
   * Formatea errores de Zod para respuesta
   */
  private formatZodError(error: ZodError): string[] {
    return error.errors.map(err => 
      `${err.path.join('.')}: ${err.message}`
    )
  }

  /**
   * Crea una respuesta de error HTTP
   */
  static createErrorResponse(
    message: string,
    code: string,
    status: number = 400,
    details?: string[]
  ): NextResponse {
    return NextResponse.json({
      success: false,
      error: {
        message,
        code,
        details
      },
      timestamp: new Date().toISOString()
    }, { status })
  }

  /**
   * Crea una respuesta de éxito HTTP
   */
  static createSuccessResponse<T = any>(
    data: T,
    status: number = 200
  ): NextResponse {
    return NextResponse.json({
      success: true,
      data,
      timestamp: new Date().toISOString()
    }, { status })
  }
}

// ===========================================
// UTILIDADES
// ===========================================

/**
 * Middleware de alto nivel para rutas API
 */
export function withValidation(
  options: ValidationMiddlewareOptions = {}
) {
  const middleware = new ApiValidationMiddleware(options)
  
  return async (request: NextRequest, handler: (data: any) => Promise<NextResponse>) => {
    const result = await middleware.validateRequest(request)
    
    if (!result.success) {
      return ApiValidationMiddleware.createErrorResponse(
        result.error!.message,
        result.error!.code,
        result.status,
        result.error!.details
      )
    }
    
    try {
      return await handler(result.data)
    } catch (error) {
      console.error('Error en handler de API:', error)
      return ApiValidationMiddleware.createErrorResponse(
        'Error interno del servidor',
        'INTERNAL_ERROR',
        500
      )
    }
  }
}

/**
 * Wrapper para validar datos rápidamente
 */
export async function validateRequestBody<T = any>(
  request: NextRequest,
  schema: any
): Promise<{ success: true; data: T } | { success: false; error: NextResponse }> {
  try {
    const body = await request.json()
    const result = validateData(schema, body)
    
    if (!result.success) {
      return {
        success: false,
        error: ApiValidationMiddleware.createErrorResponse(
          'Datos de entrada inválidos',
          'VALIDATION_ERROR',
          400,
          result.error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
        )
      }
    }
    
    return {
      success: true,
      data: sanitizeObject(result.data)
    }
  } catch (error) {
    return {
      success: false,
      error: ApiValidationMiddleware.createErrorResponse(
        'JSON inválido en el cuerpo de la petición',
        'INVALID_JSON',
        400
      )
    }
  }
}

// ===========================================
// EXPORTACIONES
// ===========================================

export {
  ApiValidationMiddleware,
  withValidation,
  validateRequestBody
}

export default ApiValidationMiddleware