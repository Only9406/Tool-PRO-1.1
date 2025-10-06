/**
 * Configuración real de APIs para CryptoBot Pro
 * 
 * IMPORTANTE: Este archivo contiene las claves API reales.
 * No compartir este archivo ni subirlo a repositorios públicos.
 */

export const API_CONFIG = {
  // CoinGecko API - Para datos de mercado y precios
  coingecko: {
    apiKey: process.env.COINGECKO_API_KEY || 'tu-api-key-aqui',
    baseUrl: 'https://api.coingecko.com/api/v3',
    rateLimit: {
      requests: 50,
      perMinute: true
    }
  },

  // GMGN API - Para trading y análisis de tokens Solana
  gmgn: {
    apiKey: process.env.GMGN_API_KEY || 'tu-gmgn-key-aqui',
    baseUrl: 'https://api.gmgn.ai',
    cooperationUrl: 'https://api.gmgn.ai/cooperation'
  },

  // Solscan API - Para explorador blockchain Solana
  solscan: {
    apiKey: process.env.SOLSCAN_API_KEY || 'tu-solscan-key-aqui',
    baseUrl: 'https://pro-api.solscan.io',
    rateLimit: {
      requests: 100,
      perMinute: true
    }
  },

  // DEXScreener API - Para datos de pares y liquidez
  dexscreener: {
    baseUrl: 'https://api.dexscreener.com',
    rateLimit: {
      requests: 60,
      perMinute: true
    }
  },

  // Twitter/X API v2 - Para análisis de sentimiento y tracking
  twitter: {
    apiKey: process.env.TWITTER_API_KEY || 'tu-twitter-key-aqui',
    apiSecret: process.env.TWITTER_API_SECRET || 'tu-twitter-secret-aqui',
    bearerToken: process.env.TWITTER_BEARER_TOKEN || 'tu-twitter-bearer-aqui',
    baseUrl: 'https://api.twitter.com/2'
  },

  // Telegram (para scraping - requiere configuración adicional)
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || 'tu-telegram-token-aqui',
    apiId: process.env.TELEGRAM_API_ID || 'tu-telegram-id-aqui',
    apiHash: process.env.TELEGRAM_API_HASH || 'tu-telegram-hash-aqui'
  }
};

// Validador de configuración
export class ApiConfigValidator {
  static validateConfig(): { valid: boolean; missing: string[] } {
    const missing: string[] = [];
    
    if (!API_CONFIG.coingecko.apiKey || API_CONFIG.coingecko.apiKey === 'tu-api-key-aqui') {
      missing.push('CoinGecko API Key');
    }
    
    if (!API_CONFIG.gmgn.apiKey || API_CONFIG.gmgn.apiKey === 'tu-gmgn-key-aqui') {
      missing.push('GMGN API Key');
    }
    
    if (!API_CONFIG.solscan.apiKey || API_CONFIG.solscan.apiKey === 'tu-solscan-key-aqui') {
      missing.push('Solscan API Key');
    }
    
    if (!API_CONFIG.twitter.bearerToken || API_CONFIG.twitter.bearerToken === 'tu-twitter-bearer-aqui') {
      missing.push('Twitter Bearer Token');
    }
    
    return {
      valid: missing.length === 0,
      missing
    };
  }
  
  static getStatus() {
    const validation = this.validateConfig();
    return {
      coingecko: !!API_CONFIG.coingecko.apiKey && API_CONFIG.coingecko.apiKey !== 'tu-api-key-aqui',
      gmgn: !!API_CONFIG.gmgn.apiKey && API_CONFIG.gmgn.apiKey !== 'tu-gmgn-key-aqui',
      solscan: !!API_CONFIG.solscan.apiKey && API_CONFIG.solscan.apiKey !== 'tu-solscan-key-aqui',
      twitter: !!API_CONFIG.twitter.bearerToken && API_CONFIG.twitter.bearerToken !== 'tu-twitter-bearer-aqui',
      telegram: !!API_CONFIG.telegram.botToken && API_CONFIG.telegram.botToken !== 'tu-telegram-token-aqui'
    };
  }
}

export default API_CONFIG;