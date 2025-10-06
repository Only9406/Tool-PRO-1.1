/**
 * Servicio seguro para gestión de claves API y configuración sensible
 * Implementa mejores prácticas de seguridad para el manejo de secrets
 */

// Tipos para la configuración de la aplicación
export interface ApiConfig {
  // CoinGecko
  coingecko: {
    apiKey: string
    baseUrl: string
  }
  
  // DEXScreener
  dexscreener: {
    apiKey: string
    baseUrl: string
  }
  
  // Solscan
  solscan: {
    apiKey: string
    baseUrl: string
  }
  
  // GMGN
  gmgn: {
    apiKey: string
    baseUrl: string
  }
  
  // Twitter/X
  twitter: {
    apiKey: string
    apiSecret: string
    bearerToken: string
    accessToken: string
    accessSecret: string
  }
  
  // Base de datos
  database: {
    url: string
  }
  
  // Aplicación
  app: {
    url: string
    secret: string
    environment: string
  }
  
  // Seguridad
  security: {
    encryptionKey: string
    csrfSecret: string
  }
  
  // Trading
  trading: {
    mainWalletPrivateKey?: string
    solanaRpcUrl: string
    ethRpcUrl: string
  }
  
  // Notificaciones
  notifications: {
    telegramBotToken?: string
    telegramChatId?: string
    webhookUrl?: string
  }
  
  // Monitoreo
  monitoring: {
    sentryDsn?: string
    googleAnalyticsId?: string
  }
}

/**
 * Clase para gestionar la configuración de forma segura
 */
export class SecureConfigManager {
  private static instance: SecureConfigManager
  private config: ApiConfig
  private isDevelopment: boolean

  private constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development'
    this.config = this.loadConfig()
  }

  /**
   * Obtener instancia singleton
   */
  public static getInstance(): SecureConfigManager {
    if (!SecureConfigManager.instance) {
      SecureConfigManager.instance = new SecureConfigManager()
    }
    return SecureConfigManager.instance
  }

  /**
   * Cargar configuración desde variables de entorno
   */
  private loadConfig(): ApiConfig {
    return {
      coingecko: {
        apiKey: this.getRequiredEnv('COINGECKO_API_KEY'),
        baseUrl: process.env.COINGECKO_API_BASE_URL || 'https://api.coingecko.com/api/v3'
      },
      dexscreener: {
        apiKey: this.getRequiredEnv('DEXSCREENER_API_KEY'),
        baseUrl: process.env.DEXSCREENER_API_BASE_URL || 'https://api.dexscreener.com/latest'
      },
      solscan: {
        apiKey: this.getRequiredEnv('SOLSCAN_API_KEY'),
        baseUrl: process.env.SOLSCAN_API_BASE_URL || 'https://pro-api.solscan.io/v1'
      },
      gmgn: {
        apiKey: this.getRequiredEnv('GMGN_API_KEY'),
        baseUrl: process.env.GMGN_API_BASE_URL || 'https://api.gmgn.ai'
      },
      twitter: {
        apiKey: this.getRequiredEnv('TWITTER_API_KEY'),
        apiSecret: this.getRequiredEnv('TWITTER_API_SECRET'),
        bearerToken: this.getRequiredEnv('TWITTER_BEARER_TOKEN'),
        accessToken: this.getRequiredEnv('TWITTER_ACCESS_TOKEN'),
        accessSecret: this.getRequiredEnv('TWITTER_ACCESS_SECRET')
      },
      database: {
        url: process.env.DATABASE_URL || 'file:./dev.db'
      },
      app: {
        url: this.getRequiredEnv('NEXTAUTH_URL'),
        secret: this.getRequiredEnv('NEXTAUTH_SECRET'),
        environment: process.env.NODE_ENV || 'development'
      },
      security: {
        encryptionKey: this.getRequiredEnv('ENCRYPTION_KEY'),
        csrfSecret: this.getRequiredEnv('CSRF_SECRET')
      },
      trading: {
        mainWalletPrivateKey: process.env.MAIN_WALLET_PRIVATE_KEY,
        solanaRpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
        ethRpcUrl: process.env.ETH_RPC_URL || 'https://eth.public-rpc.com'
      },
      notifications: {
        telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
        telegramChatId: process.env.TELEGRAM_CHAT_ID,
        webhookUrl: process.env.WEBHOOK_URL
      },
      monitoring: {
        sentryDsn: process.env.SENTRY_DSN,
        googleAnalyticsId: process.env.GOOGLE_ANALYTICS_ID
      }
    }
  }

  /**
   * Obtener variable de entorno requerida o lanzar error
   */
  private getRequiredEnv(key: string): string {
    const value = process.env[key]
    if (!value || value.trim() === '') {
      throw new Error(`Variable de entorno requerida no encontrada: ${key}`)
    }
    return value.trim()
  }

  /**
   * Obtener variable de entorno opcional
   */
  private getOptionalEnv(key: string, defaultValue: string = ''): string {
    return process.env[key] || defaultValue
  }

  /**
   * Obtener configuración completa
   */
  public getConfig(): ApiConfig {
    return { ...this.config }
  }

  /**
   * Obtener configuración específica por servicio
   */
  public getServiceConfig<T extends keyof ApiConfig>(service: T): ApiConfig[T] {
    return this.config[service]
  }

  /**
   * Verificar si todas las claves requeridas están configuradas
   */
  public validateConfig(): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    try {
      // Verificar claves requeridas para funcionamiento básico
      const requiredKeys = [
        'COINGECKO_API_KEY',
        'DEXSCREENER_API_KEY',
        'SOLSCAN_API_KEY',
        'NEXTAUTH_URL',
        'NEXTAUTH_SECRET',
        'ENCRYPTION_KEY',
        'CSRF_SECRET'
      ]

      requiredKeys.forEach(key => {
        if (!process.env[key] || process.env[key]?.trim() === '') {
          errors.push(`Falta variable de entorno requerida: ${key}`)
        }
      })

      // Verificar longitud de claves de seguridad
      if (this.config.security.encryptionKey.length < 32) {
        errors.push('ENCRYPTION_KEY debe tener al menos 32 caracteres')
      }

      if (this.config.security.csrfSecret.length < 16) {
        errors.push('CSRF_SECRET debe tener al menos 16 caracteres')
      }

      return {
        valid: errors.length === 0,
        errors
      }
    } catch (error) {
      errors.push(`Error al validar configuración: ${error}`)
      return {
        valid: false,
        errors
      }
    }
  }

  /**
   * Obtener configuración segura para el cliente (sin datos sensibles)
   */
  public getClientSafeConfig(): Partial<ApiConfig> {
    return {
      coingecko: {
        apiKey: '', // Ocultar clave
        baseUrl: this.config.coingecko.baseUrl
      },
      dexscreener: {
        apiKey: '', // Ocultar clave
        baseUrl: this.config.dexscreener.baseUrl
      },
      solscan: {
        apiKey: '', // Ocultar clave
        baseUrl: this.config.solscan.baseUrl
      },
      gmgn: {
        apiKey: '', // Ocultar clave
        baseUrl: this.config.gmgn.baseUrl
      },
      app: {
        url: this.config.app.url,
        secret: '', // Ocultar secreto
        environment: this.config.app.environment
      },
      trading: {
        solanaRpcUrl: this.config.trading.solanaRpcUrl,
        ethRpcUrl: this.config.trading.ethRpcUrl
        // No incluir private key
      }
    }
  }

  /**
   * Regenerar configuración (útil para testing)
   */
  public reloadConfig(): void {
    this.config = this.loadConfig()
  }

  /**
   * Verificar si estamos en desarrollo
   */
  public isDevelopmentMode(): boolean {
    return this.isDevelopment
  }

  /**
   * Obtener máscara para claves sensibles (para logging)
   */
  public maskSensitiveValue(value: string, showChars: number = 4): string {
    if (!value || value.length <= showChars) {
      return '•'.repeat(8)
    }
    const visible = value.slice(-showChars)
    const masked = '•'.repeat(Math.max(8, value.length - showChars))
    return masked + visible
  }
}

// Exportar instancia singleton
export const secureConfig = SecureConfigManager.getInstance()

// Exportar por defecto para compatibilidad
export default secureConfig