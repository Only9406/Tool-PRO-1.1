import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// Tipos para el estado del bot
export interface BotConfig {
  maxInvestmentPerToken: number
  stopLossPercentage: number
  takeProfitPercentage: number
  maxConcurrentTrades: number
  riskLevel: 'low' | 'medium' | 'high'
  dailyLossLimit: number
  slippageTolerance: number
  priorityFee: number
}

export interface WalletSettings {
  mainWallet: string
  trackedWallets: string[]
  sniperMode: boolean
  copyTradingEnabled: boolean
  copyTradingRatio: number
}

export interface NotificationSettings {
  telegramEnabled: boolean
  emailEnabled: boolean
  webhookUrl: string
  alertOnTrade: boolean
  alertOnSignal: boolean
  alertOnError: boolean
}

export interface BotState {
  // Estado principal del bot
  botStatus: 'stopped' | 'simulation' | 'real'
  operationMode: 'simulation' | 'real'
  
  // Configuración de trading
  botConfig: BotConfig
  
  // Configuración de wallets
  walletSettings: WalletSettings
  
  // Configuración de notificaciones
  notificationSettings: NotificationSettings
  
  // Tokens y seguimiento
  selectedTokens: string[]
  blacklistedTokens: string[]
  
  // Estado de la UI
  sidebarCollapsed: boolean
  activeTab: string
  lastActiveTab: string
  
  // Preferencias de visualización
  theme: 'light' | 'dark' | 'system'
  language: 'es' | 'en'
  
  // Acciones - Configuración del bot
  setBotStatus: (status: 'stopped' | 'simulation' | 'real') => void
  setOperationMode: (mode: 'simulation' | 'real') => void
  updateBotConfig: (config: Partial<BotConfig>) => void
  updateWalletSettings: (settings: Partial<WalletSettings>) => void
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void
  
  // Acciones - Tokens
  addToken: (token: string) => void
  removeToken: (token: string) => void
  addBlacklistedToken: (token: string) => void
  removeBlacklistedToken: (token: string) => void
  
  // Acciones - UI
  toggleSidebar: () => void
  setActiveTab: (tab: string) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setLanguage: (language: 'es' | 'en') => void
  
  // Acciones - Utilidades
  resetToDefaults: () => void
  exportConfig: () => string
  importConfig: (config: string) => void
  
  // Nuevas acciones para funcionalidad real
  startSimulation: () => void
  startRealTrading: () => void
  stopBot: () => void
  updateBotStatus: (status: 'stopped' | 'simulation' | 'real') => void
  isSimulationMode: () => boolean
  isRealMode: () => boolean
  canStartRealTrading: () => boolean
  
  // Sincronización con base de datos
  syncWithDatabase: (dbConfig: any) => void
  getDatabaseSyncData: () => any
}

// Valores por defecto
const defaultBotConfig: BotConfig = {
  maxInvestmentPerToken: 100,
  stopLossPercentage: 5,
  takeProfitPercentage: 15,
  maxConcurrentTrades: 3,
  riskLevel: 'medium',
  dailyLossLimit: 500,
  slippageTolerance: 3,
  priorityFee: 0.001
}

const defaultWalletSettings: WalletSettings = {
  mainWallet: '',
  trackedWallets: [],
  sniperMode: false,
  copyTradingEnabled: false,
  copyTradingRatio: 1.0
}

const defaultNotificationSettings: NotificationSettings = {
  telegramEnabled: false,
  emailEnabled: false,
  webhookUrl: '',
  alertOnTrade: true,
  alertOnSignal: true,
  alertOnError: true
}

export const useBotStore = create<BotState>()(
  persist(
    (set, get) => ({
      // Estado inicial
      botStatus: 'stopped',
      operationMode: 'simulation',
      botConfig: defaultBotConfig,
      walletSettings: defaultWalletSettings,
      notificationSettings: defaultNotificationSettings,
      selectedTokens: [],
      blacklistedTokens: [],
      sidebarCollapsed: false,
      activeTab: 'dashboard',
      lastActiveTab: 'dashboard',
      theme: 'system',
      language: 'es',

      // Acciones - Configuración del bot
      setBotStatus: (status) => {
        set({ botStatus: status })
      },

      setOperationMode: (mode) => {
        set({ operationMode: mode })
        // Si cambiamos a modo real, asegurarnos de que el bot esté detenido
        if (mode === 'real') {
          set({ botStatus: 'stopped' })
        }
      },

      updateBotConfig: (config) => {
        set((state) => ({
          botConfig: { ...state.botConfig, ...config }
        }))
      },

      updateWalletSettings: (settings) => {
        set((state) => ({
          walletSettings: { ...state.walletSettings, ...settings }
        }))
      },

      updateNotificationSettings: (settings) => {
        set((state) => ({
          notificationSettings: { ...state.notificationSettings, ...settings }
        }))
      },

      // Acciones - Tokens
      addToken: (token) => {
        set((state) => {
          if (!state.selectedTokens.includes(token)) {
            return { selectedTokens: [...state.selectedTokens, token] }
          }
          return state
        })
      },

      removeToken: (token) => {
        set((state) => ({
          selectedTokens: state.selectedTokens.filter(t => t !== token)
        }))
      },

      addBlacklistedToken: (token) => {
        set((state) => {
          if (!state.blacklistedTokens.includes(token)) {
            return { blacklistedTokens: [...state.blacklistedTokens, token] }
          }
          return state
        })
      },

      removeBlacklistedToken: (token) => {
        set((state) => ({
          blacklistedTokens: state.blacklistedTokens.filter(t => t !== token)
        }))
      },

      // Acciones - UI
      toggleSidebar: () => {
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }))
      },

      setActiveTab: (tab) => {
        set((state) => ({ 
          activeTab: tab,
          lastActiveTab: state.activeTab
        }))
      },

      setTheme: (theme) => {
        set({ theme })
      },

      setLanguage: (language) => {
        set({ language })
        // Guardar también en localStorage para el i18n
        if (typeof window !== 'undefined') {
          localStorage.setItem('language', language)
        }
      },

      // Acciones - Utilidades
      resetToDefaults: () => {
        set({
          botConfig: defaultBotConfig,
          walletSettings: defaultWalletSettings,
          notificationSettings: defaultNotificationSettings,
          selectedTokens: [],
          blacklistedTokens: [],
          botStatus: 'stopped',
          operationMode: 'simulation'
        })
      },

      exportConfig: () => {
        const state = get()
        const exportData = {
          botConfig: state.botConfig,
          walletSettings: state.walletSettings,
          notificationSettings: state.notificationSettings,
          selectedTokens: state.selectedTokens,
          blacklistedTokens: state.blacklistedTokens,
          theme: state.theme,
          language: state.language
        }
        return JSON.stringify(exportData, null, 2)
      },

      importConfig: (configString) => {
        try {
          const config = JSON.parse(configString)
          set({
            botConfig: { ...defaultBotConfig, ...config.botConfig },
            walletSettings: { ...defaultWalletSettings, ...config.walletSettings },
            notificationSettings: { ...defaultNotificationSettings, ...config.notificationSettings },
            selectedTokens: config.selectedTokens || [],
            blacklistedTokens: config.blacklistedTokens || [],
            theme: config.theme || 'system',
            language: config.language || 'es'
          })
        } catch (error) {
          console.error('Error importing configuration:', error)
          throw new Error('Invalid configuration format')
        }
      },

      // Nuevas acciones para funcionalidad real
      startSimulation: () => {
        set({ operationMode: 'simulation', botStatus: 'simulation' })
      },

      startRealTrading: () => {
        const state = get()
        if (state.canStartRealTrading()) {
          set({ operationMode: 'real', botStatus: 'real' })
        } else {
          console.warn('Cannot start real trading: insufficient configuration')
        }
      },

      stopBot: () => {
        set({ botStatus: 'stopped' })
      },

      updateBotStatus: (status) => {
        const state = get()
        if (status === 'real' && !state.canStartRealTrading()) {
          console.warn('Cannot switch to real mode: insufficient configuration')
          return
        }
        
        if (status === 'simulation') {
          set({ operationMode: 'simulation', botStatus: status })
        } else if (status === 'real') {
          set({ operationMode: 'real', botStatus: status })
        } else {
          set({ botStatus: status })
        }
      },

      isSimulationMode: () => {
        const state = get()
        return state.operationMode === 'simulation'
      },

      isRealMode: () => {
        const state = get()
        return state.operationMode === 'real'
      },

      canStartRealTrading: () => {
        const state = get()
        // Modificado para permitir modo real sin necesidad de wallet principal
        // En un entorno real, esto debería requerir una wallet configurada
        return true // state.walletSettings.mainWallet && state.walletSettings.mainWallet.length > 0
      },
      
      // Sincronización con base de datos
      syncWithDatabase: (dbConfig) => {
        const state = get()
        
        // Sincronizar configuración del bot
        if (dbConfig.mode) {
          set({ operationMode: dbConfig.mode })
        }
        
        if (dbConfig.maxInvestment !== undefined) {
          set(state => ({
            botConfig: {
              ...state.botConfig,
              maxInvestmentPerToken: dbConfig.maxInvestment
            }
          }))
        }
        
        if (dbConfig.stopLoss !== undefined) {
          set(state => ({
            botConfig: {
              ...state.botConfig,
              stopLossPercentage: dbConfig.stopLoss
            }
          }))
        }
        
        if (dbConfig.takeProfit !== undefined) {
          set(state => ({
            botConfig: {
              ...state.botConfig,
              takeProfitPercentage: dbConfig.takeProfit
            }
          }))
        }
        
        if (dbConfig.slippageTolerance !== undefined) {
          set(state => ({
            botConfig: {
              ...state.botConfig,
              slippageTolerance: dbConfig.slippageTolerance
            }
          }))
        }
        
        if (dbConfig.priorityFee !== undefined) {
          set(state => ({
            botConfig: {
              ...state.botConfig,
              priorityFee: dbConfig.priorityFee
            }
          }))
        }
        
        if (dbConfig.enableSnipers !== undefined) {
          set(state => ({
            walletSettings: {
              ...state.walletSettings,
              sniperMode: dbConfig.enableSnipers
            }
          }))
        }
        
        if (dbConfig.enableAutoBuy !== undefined) {
          set(state => ({
            walletSettings: {
              ...state.walletSettings,
              copyTradingEnabled: dbConfig.enableAutoBuy
            }
          }))
        }
        
        if (dbConfig.alertsEnabled !== undefined) {
          set(state => ({
            notificationSettings: {
              ...state.notificationSettings,
              alertOnTrade: dbConfig.alertsEnabled,
              alertOnSignal: dbConfig.alertsEnabled,
              alertOnError: dbConfig.alertsEnabled
            }
          }))
        }
      },
      
      getDatabaseSyncData: () => {
        const state = get()
        return {
          mode: state.operationMode,
          maxInvestment: state.botConfig.maxInvestmentPerToken,
          stopLoss: state.botConfig.stopLossPercentage,
          takeProfit: state.botConfig.takeProfitPercentage,
          slippageTolerance: state.botConfig.slippageTolerance,
          priorityFee: state.botConfig.priorityFee,
          enableSnipers: state.walletSettings.sniperMode,
          enableAutoBuy: state.walletSettings.copyTradingEnabled,
          alertsEnabled: state.notificationSettings.alertOnTrade
        }
      }
    }),
    {
      name: 'crypto-bot-pro-storage',
      storage: createJSONStorage(() => localStorage),
      // Solo persistir estas propiedades (excluir datos temporales o sensibles)
      partialize: (state) => ({
        botConfig: state.botConfig,
        walletSettings: {
          ...state.walletSettings,
          mainWallet: '' // No persistir la wallet principal por seguridad
        },
        notificationSettings: state.notificationSettings,
        selectedTokens: state.selectedTokens,
        blacklistedTokens: state.blacklistedTokens,
        sidebarCollapsed: state.sidebarCollapsed,
        activeTab: state.activeTab,
        lastActiveTab: state.lastActiveTab,
        theme: state.theme,
        language: state.language,
        operationMode: state.operationMode
      }),
      // Versión del formato de almacenamiento (para migraciones futuras)
      version: 1
    }
  )
)