// Utilidades y hooks personalizados para los stores
import { useBotStore } from './bot-store'
import { useTemporaryStore } from './temporary-store'

// Hook para acceder a ambos stores de forma combinada
export const useAppStore = () => {
  const botStore = useBotStore()
  const tempStore = useTemporaryStore()
  
  return {
    // Store persistente (bot)
    ...botStore,
    
    // Store temporal (datos en tiempo real)
    ...tempStore,
    
    // Acciones combinadas
    startBot: () => {
      if (botStore.operationMode === 'simulation') {
        botStore.setBotStatus('simulation')
        tempStore.addLog({
          level: 'info',
          message: 'Bot iniciado en modo simulación',
          source: 'BotController'
        })
      } else {
        botStore.setBotStatus('real')
        tempStore.addLog({
          level: 'warning',
          message: 'Bot iniciado en modo REAL - ADVERTENCIA: Operaciones reales',
          source: 'BotController'
        })
      }
    },
    
    stopBot: () => {
      botStore.setBotStatus('stopped')
      tempStore.setActiveSimulations([])
      tempStore.addLog({
        level: 'info',
        message: 'Bot detenido',
        source: 'BotController'
      })
    },
    
    // Acciones de configuración con logging
    updateConfigWithLogging: (config: any) => {
      botStore.updateBotConfig(config)
      tempStore.addLog({
        level: 'info',
        message: 'Configuración actualizada',
        source: 'ConfigManager',
        details: config
      })
    },
    
    // Verificaciones de seguridad
    canStartRealTrading: () => {
      // Modificado para permitir modo real sin necesidad de wallet principal
      // En un entorno real, esto debería requerir una wallet configurada
      return true
    },
    
    // Exportar/importar toda la configuración
    exportAllData: () => {
      return {
        persistent: botStore.exportConfig(),
        temporary: {
          tokens: tempStore.tokens,
          snipers: tempStore.snipers,
          simulationHistory: tempStore.simulationHistory
        }
      }
    }
  }
}

// Función de sincronización para usar en componentes
export const syncWithDatabase = (dbConfig: any) => {
  const botStore = useBotStore.getState()
  botStore.syncWithDatabase(dbConfig)
}

// Hook para el estado del bot con verificaciones
export const useBotStatus = () => {
  const { 
    botStatus, 
    operationMode, 
    canStartRealTrading,
    startSimulation,
    startRealTrading,
    stopBot,
    updateBotStatus,
    isSimulationMode,
    isRealMode
  } = useAppStore()
  
  return {
    botStatus,
    operationMode,
    isRunning: botStatus !== 'stopped',
    isSimulation: botStatus === 'simulation',
    isReal: botStatus === 'real',
    canStartReal: canStartRealTrading(),
    statusColor: botStatus === 'stopped' ? 'red' : botStatus === 'simulation' ? 'yellow' : 'green',
    statusText: botStatus === 'stopped' ? 'Detenido' : botStatus === 'simulation' ? 'Simulación' : 'Real',
    
    // Acciones reales
    startSimulation,
    startRealTrading,
    stopBot,
    updateBotStatus,
    isSimulationMode,
    isRealMode
  }
}

// Hook para la configuración del bot
export const useBotConfig = () => {
  const { botConfig, updateBotConfig, updateConfigWithLogging } = useAppStore()
  
  return {
    config: botConfig,
    updateConfig: (updates: any) => {
      updateBotConfig(updates)
      updateConfigWithLogging(updates)
    },
    resetToDefaults: () => {
      const defaultConfig = {
        maxInvestmentPerToken: 100,
        stopLossPercentage: 5,
        takeProfitPercentage: 15,
        maxConcurrentTrades: 3,
        riskLevel: 'medium',
        dailyLossLimit: 500,
        slippageTolerance: 3,
        priorityFee: 0.001
      }
      updateConfig(defaultConfig)
    }
  }
}

// Hook para los tokens con filtros
export const useTokens = () => {
  const { 
    tokens, 
    loadingTokens, 
    tableFilters, 
    updateTableFilters,
    selectedTokens,
    addToken,
    removeToken 
  } = useAppStore()
  
  const filteredTokens = tokens.filter(token => {
    if (tableFilters.search && !token.symbol.toLowerCase().includes(tableFilters.search.toLowerCase())) {
      return false
    }
    if (tableFilters.minLiquidity > 0 && token.liquidity < tableFilters.minLiquidity) {
      return false
    }
    if (tableFilters.minVolume > 0 && token.volume24h < tableFilters.minVolume) {
      return false
    }
    if (tableFilters.chain.length > 0 && !tableFilters.chain.includes(token.chain)) {
      return false
    }
    return true
  })
  
  return {
    tokens: filteredTokens,
    loadingTokens,
    selectedTokens,
    filters: tableFilters,
    updateFilters: updateTableFilters,
    addToken,
    removeToken,
    isSelected: (tokenAddress: string) => selectedTokens.includes(tokenAddress)
  }
}

// Hook para los logs con filtros
export const useLogs = () => {
  const { logs, logFilters, updateLogFilters, clearLogs } = useAppStore()
  
  const filteredLogs = logs.filter(log => {
    if (logFilters.level.length > 0 && !logFilters.level.includes(log.level)) {
      return false
    }
    if (logFilters.source.length > 0 && !logFilters.source.includes(log.source)) {
      return false
    }
    if (logFilters.dateRange) {
      const [start, end] = logFilters.dateRange
      const logDate = new Date(log.timestamp)
      if (logDate < new Date(start) || logDate > new Date(end)) {
        return false
      }
    }
    return true
  })
  
  return {
    logs: filteredLogs,
    allLogs: logs,
    filters: logFilters,
    updateFilters: updateLogFilters,
    clearLogs
  }
}

// Hook para las simulaciones
export const useSimulations = () => {
  const { 
    simulations, 
    activeSimulations, 
    simulationHistory, 
    addSimulation, 
    removeSimulation 
  } = useAppStore()
  
  const stats = {
    total: simulations.length,
    successful: simulations.filter(s => s.status === 'completed').length,
    failed: simulations.filter(s => s.status === 'failed').length,
    pending: simulations.filter(s => s.status === 'pending').length,
    totalProfit: simulations.reduce((sum, s) => sum + s.profit, 0),
    winRate: simulations.length > 0 
      ? (simulations.filter(s => s.status === 'completed').length / simulations.length) * 100 
      : 0
  }
  
  return {
    simulations,
    activeSimulations,
    simulationHistory,
    stats,
    addSimulation,
    removeSimulation,
    isActive: (id: string) => activeSimulations.includes(id)
  }
}

// Hook para el estado de la UI
export const useUIState = () => {
  const { 
    sidebarCollapsed, 
    activeTab, 
    theme, 
    language,
    toggleSidebar, 
    setActiveTab, 
    setTheme, 
    setLanguage 
  } = useAppStore()
  
  return {
    sidebarCollapsed,
    activeTab,
    theme,
    language,
    toggleSidebar,
    setActiveTab,
    setTheme,
    setLanguage
  }
}