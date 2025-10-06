// Sistema de internacionalización básico
export type Language = 'es' | 'en'

// Traducciones
const translations = {
  es: {
    // Navegación
    'nav.dashboard': 'Dashboard',
    'nav.rankings': 'Rankings',
    'nav.snipers': 'Snipers',
    'nav.simulation': 'Simulación',
    'nav.wallets': 'Billeteras',
    'nav.advanced-logs': 'Logs Avanzados',
    'nav.wallet-tracking': 'Seguimiento de Billeteras',
    'nav.telegram-scraper': 'Telegram Scraper',
    'nav.ia-assistant': 'Asistente IA',
    'nav.api-config': 'Configuración API',
    'nav.web-analysis': 'Análisis Web',
    'nav.analytics': 'Análisis',
    'nav.alerts': 'Alertas',
    'nav.settings': 'Configuración',
    
    // Bot
    'bot.status': 'Estado',
    'bot.version': 'v1.0.0',
    
    // Configuración
    'settings.title': 'Configuración',
    'settings.subtitle': 'Personaliza tu experiencia de trading',
    'settings.trading': 'Trading',
    'settings.risk': 'Riesgo',
    'settings.api-keys': 'API Keys',
    'settings.notifications': 'Notificaciones',
    'settings.save': 'Guardar',
    'settings.saving': 'Guardando...',
    'settings.saved': 'Guardado',
    'settings.error': 'Error',
    'settings.export': 'Exportar',
    'settings.import': 'Importar',
    'settings.reset': 'Restablecer',
    'settings.clear-api-keys': 'Limpiar API Keys',
    
    'settings.operation-mode': 'Modo de Operación',
    'settings.simulation': 'Simulación',
    'settings.real': 'Real',
    'settings.simulation-desc': 'El bot operará en modo simulación sin realizar operaciones reales',
    'settings.real-desc': 'El bot realizará operaciones reales con fondos reales',
    'settings.max-investment': 'Inversión Máxima por Token ($)',
    'settings.take-profit': 'Take Profit (%)',
    'settings.slippage-tolerance': 'Tolerancia al Slippage (%)',
    'settings.gas-price': 'Precio del Gas',
    'settings.auto': 'Automático',
    'settings.low': 'Bajo',
    'settings.medium': 'Medio',
    'settings.high': 'Alto',
    
    // General
    'general.error': 'Error'
  },
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.rankings': 'Rankings',
    'nav.snipers': 'Snipers',
    'nav.simulation': 'Simulation',
    'nav.wallets': 'Wallets',
    'nav.advanced-logs': 'Advanced Logs',
    'nav.wallet-tracking': 'Wallet Tracking',
    'nav.telegram-scraper': 'Telegram Scraper',
    'nav.ia-assistant': 'AI Assistant',
    'nav.api-config': 'API Config',
    'nav.web-analysis': 'Web Analysis',
    'nav.analytics': 'Analytics',
    'nav.alerts': 'Alerts',
    'nav.settings': 'Settings',
    
    // Bot
    'bot.status': 'Status',
    'bot.version': 'v1.0.0',
    
    // Settings
    'settings.title': 'Settings',
    'settings.subtitle': 'Customize your trading experience',
    'settings.trading': 'Trading',
    'settings.risk': 'Risk',
    'settings.api-keys': 'API Keys',
    'settings.notifications': 'Notifications',
    'settings.save': 'Save',
    'settings.saving': 'Saving...',
    'settings.saved': 'Saved',
    'settings.error': 'Error',
    'settings.export': 'Export',
    'settings.import': 'Import',
    'settings.reset': 'Reset',
    'settings.clear-api-keys': 'Clear API Keys',
    
    'settings.operation-mode': 'Operation Mode',
    'settings.simulation': 'Simulation',
    'settings.real': 'Real',
    'settings.simulation-desc': 'The bot will operate in simulation mode without performing real operations',
    'settings.real-desc': 'The bot will perform real operations with real funds',
    'settings.max-investment': 'Max Investment per Token ($)',
    'settings.take-profit': 'Take Profit (%)',
    'settings.slippage-tolerance': 'Slippage Tolerance (%)',
    'settings.gas-price': 'Gas Price',
    'settings.auto': 'Auto',
    'settings.low': 'Low',
    'settings.medium': 'Medium',
    'settings.high': 'High',
    
    // General
    'general.error': 'Error'
  }
}

// Función para obtener traducción
export const t = (language: Language, key: string): string => {
  return translations[language][key as keyof typeof translations['es']] || key
}

// Función para obtener el idioma actual
export const getCurrentLanguage = (): Language => {
  if (typeof window !== 'undefined') {
    const savedLanguage = localStorage.getItem('language')
    if (savedLanguage === 'es' || savedLanguage === 'en') {
      return savedLanguage
    }
  }
  return 'es' // Idioma por defecto
}

// Función para establecer el idioma
export const setLanguage = (language: Language) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', language)
  }
}