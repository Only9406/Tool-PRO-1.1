/**
 * Esquemas de validación para la aplicación CryptoBot Pro
 * Implementa validación robusta para todas las entradas de datos
 */

import { z } from 'zod'

// ===========================================
// TIPOS BASE
// ===========================================

// Esquema para dirección de blockchain (Ethereum/Solana)
export const blockchainAddressSchema = z.string()
  .min(32, 'La dirección debe tener al menos 32 caracteres')
  .max(44, 'La dirección no puede exceder 44 caracteres')
  .regex(/^[0-9a-zA-Z]+$/, 'La dirección solo puede contener caracteres alfanuméricos')

// Esquema para montos numéricos
export const positiveNumberSchema = z.number()
  .min(0, 'El valor debe ser mayor o igual a cero')

export const positiveIntegerSchema = z.number()
  .int('El valor debe ser un número entero')
  .min(0, 'El valor debe ser mayor o igual a cero')

// Esquema para porcentajes
export const percentageSchema = z.number()
  .min(0, 'El porcentaje no puede ser negativo')
  .max(100, 'El porcentaje no puede exceder 100')

// Esquema para URLs
export const urlSchema = z.string()
  .url('URL inválida')

// Esquema para emails
export const emailSchema = z.string()
  .email('Email inválido')

// ===========================================
// ESQUEMAS DE CONFIGURACIÓN
// ===========================================

// Esquema para configuración del bot
export const botConfigSchema = z.object({
  maxInvestmentPerToken: positiveNumberSchema
    .max(10000, 'La inversión máxima por token no puede exceder $10,000'),
  stopLossPercentage: percentageSchema,
  takeProfitPercentage: percentageSchema,
  maxConcurrentTrades: positiveIntegerSchema
    .max(20, 'El máximo de trades concurrentes no puede exceder 20'),
  riskLevel: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: 'Nivel de riesgo inválido' })
  }),
  dailyLossLimit: positiveNumberSchema
    .max(10000, 'El límite de pérdida diario no puede exceder $10,000'),
  slippageTolerance: z.number()
    .min(0, 'La tolerancia al slippage no puede ser negativa')
    .max(50, 'La tolerancia al slippage no puede exceder 50%'),
  priorityFee: z.number()
    .min(0, 'El fee de prioridad no puede ser negativo')
    .max(1, 'El fee de prioridad no puede exceder 1')
})

// Esquema para configuración de wallets
export const walletConfigSchema = z.object({
  mainWallet: blockchainAddressSchema.optional()
    .or(z.literal('')),
  trackedWallets: z.array(blockchainAddressSchema)
    .max(100, 'No se pueden rastrear más de 100 wallets'),
  sniperMode: z.boolean(),
  copyTradingEnabled: z.boolean(),
  copyTradingRatio: z.number()
    .min(0, 'El ratio de copy trading no puede ser negativo')
    .max(10, 'El ratio de copy trading no puede exceder 10')
})

// Esquema para configuración de notificaciones
export const notificationConfigSchema = z.object({
  telegramEnabled: z.boolean(),
  emailEnabled: z.boolean(),
  webhookUrl: urlSchema.optional()
    .or(z.literal('')),
  alertOnTrade: z.boolean(),
  alertOnSignal: z.boolean(),
  alertOnError: z.boolean()
})

// ===========================================
// ESQUEMAS DE API
// ===========================================

// Esquema para parámetros de búsqueda de tokens
export const tokenSearchSchema = z.object({
  query: z.string()
    .min(1, 'La búsqueda debe tener al menos 1 carácter')
    .max(100, 'La búsqueda no puede exceder 100 caracteres'),
  chain: z.string()
    .min(1, 'La cadena debe tener al menos 1 carácter')
    .max(20, 'La cadena no puede exceder 20 caracteres')
    .optional(),
  limit: positiveIntegerSchema
    .max(100, 'El límite no puede exceder 100 resultados')
    .default(20)
})

// Esquema para operaciones de trading
export const tradeOperationSchema = z.object({
  tokenAddress: blockchainAddressSchema,
  amount: positiveNumberSchema
    .min(0.000001, 'El monto mínimo es 0.000001'),
  slippage: percentageSchema.optional()
    .default(3),
  priorityFee: z.number()
    .min(0, 'El fee de prioridad no puede ser negativo')
    .max(1, 'El fee de prioridad no puede exceder 1')
    .optional()
    .default(0.001)
})

// Esquema para configuración de sniper
export const sniperConfigSchema = z.object({
  address: blockchainAddressSchema,
  name: z.string()
    .min(1, 'El nombre debe tener al menos 1 carácter')
    .max(50, 'El nombre no puede exceder 50 caracteres'),
  enabled: z.boolean().default(true),
  copyRatio: z.number()
    .min(0, 'El ratio de copia no puede ser negativo')
    .max(10, 'El ratio de copia no puede exceder 10')
    .default(1)
})

// ===========================================
// ESQUEMAS DE AUTENTICACIÓN
// ===========================================

// Esquema para login
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(128, 'La contraseña no puede exceder 128 caracteres')
})

// Esquema para registro
export const registerSchema = z.object({
  email: emailSchema,
  password: z.string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(128, 'La contraseña no puede exceder 128 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
      'La contraseña debe contener al menos una mayúscula, una minúscula y un número'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword']
})

// Esquema para actualización de perfil
export const updateProfileSchema = z.object({
  name: z.string()
    .min(1, 'El nombre debe tener al menos 1 carácter')
    .max(100, 'El nombre no puede exceder 100 caracteres')
    .optional(),
  email: emailSchema.optional(),
  currentPassword: z.string()
    .min(8, 'La contraseña actual debe tener al menos 8 caracteres')
    .optional(),
  newPassword: z.string()
    .min(8, 'La nueva contraseña debe tener al menos 8 caracteres')
    .max(128, 'La nueva contraseña no puede exceder 128 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
      'La nueva contraseña debe contener al menos una mayúscula, una minúscula y un número')
    .optional()
}).refine((data) => {
  // Si se proporciona nueva contraseña, debe proporcionar contraseña actual
  if (data.newPassword && !data.currentPassword) {
    return false
  }
  return true
}, {
  message: 'Debe proporcionar la contraseña actual para cambiarla',
  path: ['currentPassword']
})

// ===========================================
// ESQUEMAS DE WEBHOOKS
// ===========================================

// Esquema para webhook de trading
export const tradingWebhookSchema = z.object({
  event: z.enum(['trade_opened', 'trade_closed', 'trade_failed', 'signal_detected']),
  data: z.object({
    tokenAddress: blockchainAddressSchema,
    tokenSymbol: z.string()
      .min(1, 'El símbolo del token debe tener al menos 1 carácter')
      .max(20, 'El símbolo del token no puede exceder 20 caracteres'),
    amount: positiveNumberSchema,
    price: positiveNumberSchema,
    timestamp: z.number()
      .int('El timestamp debe ser un número entero')
      .positive('El timestamp debe ser positivo')
  }),
  signature: z.string()
    .min(32, 'La firma debe tener al menos 32 caracteres')
})

// ===========================================
// ESQUEMAS DE REPORTES
// ===========================================

// Esquema para parámetros de reporte
export const reportParamsSchema = z.object({
  startDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)'),
  endDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)'),
  format: z.enum(['json', 'csv', 'pdf']),
  includeTrades: z.boolean().default(true),
  includeLogs: z.boolean().default(false)
}).refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return start <= end
}, {
  message: 'La fecha de inicio debe ser anterior o igual a la fecha de fin',
  path: ['endDate']
})

// ===========================================
// UTILIDADES DE VALIDACIÓN
// ===========================================

/**
 * Valida datos contra un esquema y retorna resultado tipado
 */
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: true
  data: T
} | {
  success: false
  error: z.ZodError
} {
  const result = schema.safeParse(data)
  
  if (result.success) {
    return {
      success: true,
      data: result.data
    }
  } else {
    return {
      success: false,
      error: result.error
    }
  }
}

/**
 * Valida datos y lanza error si es inválido
 */
export function validateDataOrThrow<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data)
}

/**
 * Sanitiza string para prevenir XSS
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}

/**
 * Sanitiza objeto recursivamente
 */
export function sanitizeObject<T>(obj: T): T {
  if (typeof obj !== 'object' || obj === null) {
    return obj
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item)) as unknown as T
  }
  
  const sanitized: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value)
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value)
    } else {
      sanitized[key] = value
    }
  }
  
  return sanitized as T
}

// ===========================================
// EXPORTACIONES
// ===========================================

// Tipos inferidos de los esquemas
export type BotConfig = z.infer<typeof botConfigSchema>
export type WalletConfig = z.infer<typeof walletConfigSchema>
export type NotificationConfig = z.infer<typeof notificationConfigSchema>
export type TokenSearchParams = z.infer<typeof tokenSearchSchema>
export type TradeOperation = z.infer<typeof tradeOperationSchema>
export type SniperConfig = z.infer<typeof sniperConfigSchema>
export type LoginCredentials = z.infer<typeof loginSchema>
export type RegisterData = z.infer<typeof registerSchema>
export type UpdateProfileData = z.infer<typeof updateProfileSchema>
export type TradingWebhook = z.infer<typeof tradingWebhookSchema>
export type ReportParams = z.infer<typeof reportParamsSchema>

// Las exportaciones individuales ya están definidas arriba