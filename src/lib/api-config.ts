/**
 * Configuración real de APIs para CryptoBot Pro
 * 
 * API Keys proporcionadas por el usuario
 */

export const API_CONFIG = {
  // Helius API - Para datos de Solana y transacciones
  helius: {
    apiKey: 'a59676c7-76c9-4d0c-aabc-0d9e2a1d6d39',
    baseUrl: 'https://api.helius.xyz/v0',
    rateLimit: {
      requests: 100,
      perMinute: true
    }
  },

  // CoinGecko API - Para datos de mercado y precios
  coingecko: {
    apiKey: 'CG-HeA6qadFHZhB2iMuSUxCVprT',
    baseUrl: 'https://api.coingecko.com/api/v3',
    rateLimit: {
      requests: 50,
      perMinute: true
    }
  },

  // Gemini AI - Para asistente de IA
  gemini: {
    apiKey: 'AIzaSyB4H-MlM-LXOT6JigFU9oRMKlt80Twhd7o',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-1.5-flash'
  },

  // GMGN API - Para trading y análisis de tokens Solana
  gmgn: {
    apiKey: process.env.GMGN_API_KEY || 'demo-key',
    baseUrl: 'https://api.gmgn.ai',
    cooperationUrl: 'https://api.gmgn.ai/cooperation'
  },

  // Solscan API - Para explorador blockchain Solana
  solscan: {
    apiKey: process.env.SOLSCAN_API_KEY || 'demo-key',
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
    apiKey: process.env.TWITTER_API_KEY || 'demo-key',
    apiSecret: process.env.TWITTER_API_SECRET || 'demo-secret',
    bearerToken: process.env.TWITTER_BEARER_TOKEN || 'demo-token',
    baseUrl: 'https://api.twitter.com/2'
  },

  // Telegram (para scraping - requiere configuración adicional)
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || 'demo-token',
    apiId: process.env.TELEGRAM_API_ID || 'demo-id',
    apiHash: process.env.TELEGRAM_API_HASH || 'demo-hash'
  }
};

// Validador de configuración
export class ApiConfigValidator {
  static validateConfig(): { valid: boolean; missing: string[]; available: string[] } {
    const missing: string[] = [];
    const available: string[] = [];
    
    if (API_CONFIG.helius.apiKey && API_CONFIG.helius.apiKey !== 'demo-key') {
      available.push('Helius');
    } else {
      missing.push('Helius API Key');
    }
    
    if (API_CONFIG.coingecko.apiKey && API_CONFIG.coingecko.apiKey !== 'demo-key') {
      available.push('CoinGecko');
    } else {
      missing.push('CoinGecko API Key');
    }
    
    if (API_CONFIG.gemini.apiKey && API_CONFIG.gemini.apiKey !== 'demo-key') {
      available.push('Gemini AI');
    } else {
      missing.push('Gemini AI Key');
    }
    
    if (API_CONFIG.gmgn.apiKey && API_CONFIG.gmgn.apiKey !== 'demo-key') {
      available.push('GMGN');
    } else {
      missing.push('GMGN API Key');
    }
    
    if (API_CONFIG.solscan.apiKey && API_CONFIG.solscan.apiKey !== 'demo-key') {
      available.push('Solscan');
    } else {
      missing.push('Solscan API Key');
    }
    
    return {
      valid: missing.length === 0,
      missing,
      available
    };
  }
  
  static getStatus() {
    return {
      helius: !!(API_CONFIG.helius.apiKey && API_CONFIG.helius.apiKey !== 'demo-key'),
      coingecko: !!(API_CONFIG.coingecko.apiKey && API_CONFIG.coingecko.apiKey !== 'demo-key'),
      gemini: !!(API_CONFIG.gemini.apiKey && API_CONFIG.gemini.apiKey !== 'demo-key'),
      gmgn: !!(API_CONFIG.gmgn.apiKey && API_CONFIG.gmgn.apiKey !== 'demo-key'),
      solscan: !!(API_CONFIG.solscan.apiKey && API_CONFIG.solscan.apiKey !== 'demo-key'),
      twitter: !!(API_CONFIG.twitter.bearerToken && API_CONFIG.twitter.bearerToken !== 'demo-token'),
      telegram: !!(API_CONFIG.telegram.botToken && API_CONFIG.telegram.botToken !== 'demo-token')
    };
  }
}

export default API_CONFIG;