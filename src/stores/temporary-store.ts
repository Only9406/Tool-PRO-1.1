import { create } from 'zustand'

// Tipos para el estado temporal
export interface TokenData {
  symbol: string
  name: string
  address: string
  chain: string
  price: number
  priceChange24h: number
  volume24h: number
  liquidity: number
  score: number
  marketCap: number
  holders: number
  socialBuzz: number
  lastUpdated: string
}

export interface SniperData {
  address: string
  name: string
  totalTrades: number
  successfulTrades: number
  winRate: number
  totalProfit: number
  avgProfit: number
  lastActive: string
  isTracking: boolean
}

export interface SimulationResult {
  id: string
  timestamp: string
  token: string
  buyPrice: number
  sellPrice: number
  amount: number
  profit: number
  profitPercentage: number
  duration: number
  status: 'completed' | 'failed' | 'pending'
}

export interface LogEntry {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'error' | 'success'
  message: string
  source: string
  details?: any
}

export interface TemporaryState {
  // Datos del mercado (se actualizan en tiempo real)
  tokens: TokenData[]
  loadingTokens: boolean
  lastTokenUpdate: string
  
  // Datos de snipers
  snipers: SniperData[]
  loadingSnipers: boolean
  
  // Simulaciones
  simulations: SimulationResult[]
  activeSimulations: string[]
  simulationHistory: SimulationResult[]
  
  // Logs
  logs: LogEntry[]
  logFilters: {
    level: string[]
    source: string[]
    dateRange: [string, string] | null
  }
  
  // Estado de la aplicación
  isOnline: boolean
  apiStatus: {
    coingecko: 'online' | 'offline' | 'error'
    dexscreener: 'online' | 'offline' | 'error'
    solscan: 'online' | 'offline' | 'error'
    gmgn: 'online' | 'offline' | 'error'
  }
  
  // UI temporal
  selectedTokenForDetails: string | null
  modalOpen: string | null
  tableSortConfig: {
    field: string
    direction: 'asc' | 'desc'
  }
  tableFilters: {
    search: string
    minLiquidity: number
    minVolume: number
    chain: string[]
  }
  
  // Acciones - Tokens
  setTokens: (tokens: TokenData[]) => void
  updateToken: (address: string, updates: Partial<TokenData>) => void
  setLoadingTokens: (loading: boolean) => void
  setLastTokenUpdate: (timestamp: string) => void
  
  // Acciones - Snipers
  setSnipers: (snipers: SniperData[]) => void
  updateSniper: (address: string, updates: Partial<SniperData>) => void
  setLoadingSnipers: (loading: boolean) => void
  toggleSniperTracking: (address: string) => void
  
  // Acciones - Simulaciones
  addSimulation: (simulation: SimulationResult) => void
  updateSimulation: (id: string, updates: Partial<SimulationResult>) => void
  removeSimulation: (id: string) => void
  setActiveSimulations: (simulations: string[]) => void
  setSimulationHistory: (history: SimulationResult[]) => void
  
  // Acciones - Logs
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void
  clearLogs: () => void
  updateLogFilters: (filters: Partial<TemporaryState['logFilters']>) => void
  
  // Acciones - Estado de la aplicación
  setOnlineStatus: (isOnline: boolean) => void
  updateApiStatus: (api: keyof TemporaryState['apiStatus'], status: 'online' | 'offline' | 'error') => void
  
  // Acciones - UI temporal
  setSelectedTokenForDetails: (token: string | null) => void
  setModalOpen: (modal: string | null) => void
  updateTableSortConfig: (config: Partial<TemporaryState['tableSortConfig']>) => void
  updateTableFilters: (filters: Partial<TemporaryState['tableFilters']>) => void
  
  // Acciones - Utilidades
  clearTemporaryData: () => void
  exportSimulationResults: () => string
}

export const useTemporaryStore = create<TemporaryState>((set, get) => ({
  // Estado inicial
  tokens: [],
  loadingTokens: false,
  lastTokenUpdate: '',
  
  snipers: [],
  loadingSnipers: false,
  
  simulations: [],
  activeSimulations: [],
  simulationHistory: [],
  
  logs: [],
  logFilters: {
    level: [],
    source: [],
    dateRange: null
  },
  
  isOnline: true,
  apiStatus: {
    coingecko: 'online',
    dexscreener: 'online',
    solscan: 'online',
    gmgn: 'online'
  },
  
  selectedTokenForDetails: null,
  modalOpen: null,
  tableSortConfig: {
    field: 'score',
    direction: 'desc'
  },
  tableFilters: {
    search: '',
    minLiquidity: 0,
    minVolume: 0,
    chain: []
  },

  // Acciones - Tokens
  setTokens: (tokens) => {
    set({ tokens })
  },

  updateToken: (address, updates) => {
    set((state) => ({
      tokens: state.tokens.map(token =>
        token.address === address ? { ...token, ...updates } : token
      )
    }))
  },

  setLoadingTokens: (loading) => {
    set({ loadingTokens: loading })
  },

  setLastTokenUpdate: (timestamp) => {
    set({ lastTokenUpdate: timestamp })
  },

  // Acciones - Snipers
  setSnipers: (snipers) => {
    set({ snipers })
  },

  updateSniper: (address, updates) => {
    set((state) => ({
      snipers: state.snipers.map(sniper =>
        sniper.address === address ? { ...sniper, ...updates } : sniper
      )
    }))
  },

  setLoadingSnipers: (loading) => {
    set({ loadingSnipers: loading })
  },

  toggleSniperTracking: (address) => {
    set((state) => ({
      snipers: state.snipers.map(sniper =>
        sniper.address === address 
          ? { ...sniper, isTracking: !sniper.isTracking }
          : sniper
      )
    }))
  },

  // Acciones - Simulaciones
  addSimulation: (simulation) => {
    set((state) => ({
      simulations: [...state.simulations, simulation],
      simulationHistory: [...state.simulationHistory, simulation]
    }))
  },

  updateSimulation: (id, updates) => {
    set((state) => ({
      simulations: state.simulations.map(sim =>
        sim.id === id ? { ...sim, ...updates } : sim
      )
    }))
  },

  removeSimulation: (id) => {
    set((state) => ({
      simulations: state.simulations.filter(sim => sim.id !== id)
    }))
  },

  setActiveSimulations: (simulations) => {
    set({ activeSimulations: simulations })
  },

  setSimulationHistory: (history) => {
    set({ simulationHistory: history })
  },

  // Acciones - Logs
  addLog: (log) => {
    const newLog: LogEntry = {
      ...log,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    }
    set((state) => ({
      logs: [newLog, ...state.logs].slice(0, 1000) // Mantener solo los últimos 1000 logs
    }))
  },

  clearLogs: () => {
    set({ logs: [] })
  },

  updateLogFilters: (filters) => {
    set((state) => ({
      logFilters: { ...state.logFilters, ...filters }
    }))
  },

  // Acciones - Estado de la aplicación
  setOnlineStatus: (isOnline) => {
    set({ isOnline })
  },

  updateApiStatus: (api, status) => {
    set((state) => ({
      apiStatus: { ...state.apiStatus, [api]: status }
    }))
  },

  // Acciones - UI temporal
  setSelectedTokenForDetails: (token) => {
    set({ selectedTokenForDetails: token })
  },

  setModalOpen: (modal) => {
    set({ modalOpen: modal })
  },

  updateTableSortConfig: (config) => {
    set((state) => ({
      tableSortConfig: { ...state.tableSortConfig, ...config }
    }))
  },

  updateTableFilters: (filters) => {
    set((state) => ({
      tableFilters: { ...state.tableFilters, ...filters }
    }))
  },

  // Acciones - Utilidades
  clearTemporaryData: () => {
    set({
      tokens: [],
      simulations: [],
      activeSimulations: [],
      logs: [],
      selectedTokenForDetails: null,
      modalOpen: null
    })
  },

  exportSimulationResults: () => {
    const { simulations } = get()
    return JSON.stringify(simulations, null, 2)
  }
}))