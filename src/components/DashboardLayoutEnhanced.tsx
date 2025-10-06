"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Settings, 
  TrendingUp, 
  Users, 
  BarChart3, 
  Shield, 
  Wallet, 
  FileText,
  Home,
  Activity,
  Bell,
  LineChart,
  Eye,
  Search,
  MessageSquare,
  Bot,
  Key as KeyIcon
} from "lucide-react"
import { cn } from "@/lib/utils"
import DashboardContent from "./DashboardContent"
import SnipersContent from "./SnipersContent"
import SimulationContent from "./SimulationContent"
import WalletsContent from "./WalletsContent"
import LogsContent from "./LogsContent"
import AlertsContent from "./AlertsContent"
import RealBotStatus from "./RealBotStatus"
import { SettingsContentEnhanced } from "@/components/SettingsContentEnhanced"
import AdvancedLogsContent from "./AdvancedLogsContent"
import AdvancedWalletTracking from "./AdvancedWalletTracking"
import AnalyticsPanel from "./AnalyticsPanel"
import WebAnalysisContent from "./WebAnalysisContent"
import TelegramScraperContent from "./TelegramScraperContent"
import IAAssistantContent from "./IAAssistantContent"
import APIConfigContent from "./APIConfigContent"
import TestLogGenerator from "./TestLogGenerator"
import { useUIState, useBotStatus, useBotConfig } from "@/stores/hooks"
import { t, getCurrentLanguage, Language } from "@/i18n"

interface DashboardLayoutProps {
  children?: React.ReactNode
}

export function DashboardLayoutEnhanced({ children }: DashboardLayoutProps) {
  const { 
    sidebarCollapsed, 
    activeTab, 
    setActiveTab, 
    toggleSidebar,
    language,
    setLanguage
  } = useUIState()
  
  const { 
    botStatus, 
    operationMode, 
    statusText, 
    statusColor,
    startSimulation, 
    startRealTrading, 
    stopBot,
    isSimulationMode,
    isRealMode
  } = useBotStatus()
  
  const { config } = useBotConfig()
  
  const [currentLanguage, setCurrentLanguage] = useState<Language>(getCurrentLanguage())

  useEffect(() => {
    // Sincronizar el idioma del store con el estado local
    setCurrentLanguage(language)
  }, [language])

  // Menu items con internacionalización
  const menuItems = [
    { id: "dashboard", labelKey: "nav.dashboard", icon: Home },
    { id: "rankings", labelKey: "nav.rankings", icon: TrendingUp },
    { id: "snipers", labelKey: "nav.snipers", icon: Users },
    { id: "simulation", labelKey: "nav.simulation", icon: BarChart3 },
    { id: "wallets", labelKey: "nav.wallets", icon: Wallet },
    { id: "advanced-logs", labelKey: "nav.advanced-logs", icon: FileText },
    { id: "wallet-tracking", labelKey: "nav.wallet-tracking", icon: Eye },
    { id: "telegram-scraper", labelKey: "nav.telegram-scraper", icon: MessageSquare },
    { id: "ia-assistant", labelKey: "nav.ia-assistant", icon: Bot },
    { id: "api-config", labelKey: "nav.api-config", icon: KeyIcon },
    { id: "web-analysis", labelKey: "nav.web-analysis", icon: Search },
    { id: "analytics", labelKey: "nav.analytics", icon: LineChart },
    { id: "alerts", labelKey: "nav.alerts", icon: Bell },
    { id: "settings", labelKey: "nav.settings", icon: Settings },
  ]

  const getStatusColor = () => {
    switch (botStatus) {
      case "stopped": return "bg-red-500"
      case "simulation": return "bg-yellow-500"
      case "real": return "bg-green-500"
      default: return "bg-gray-500"
    }
  }

  const renderContent = () => {
    // Si se proporcionan children, usarlos en lugar de la lógica de pestañas
    if (children) {
      return children
    }
    
    switch (activeTab) {
      case "dashboard":
        return <DashboardContent />
      case "rankings":
        return <DashboardContent />
      case "snipers":
        return <SnipersContent />
      case "simulation":
        return <SimulationContent />
      case "wallets":
        return <WalletsContent />
      case "advanced-logs":
        return <AdvancedLogsContent />
      case "wallet-tracking":
        return <AdvancedWalletTracking />
      case "telegram-scraper":
        return <TelegramScraperContent />
      case "ia-assistant":
        return <IAAssistantContent />
      case "api-config":
        return <APIConfigContent />
      case "web-analysis":
        return <WebAnalysisContent />
      case "analytics":
        return <AnalyticsPanel />
      case "alerts":
        return <AlertsContent />
      case "settings":
        return <SettingsContentEnhanced />
      default:
        return <DashboardContent />
    }
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      {/* Panel izquierdo - Navegación */}
      <div className={`bg-slate-900/80 backdrop-blur-sm border-r border-slate-700/50 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-72'}`}>
        <div className="p-6 border-b border-slate-700/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-green-500 rounded-full flex items-center justify-center shadow-lg">
              <Activity className="w-5 h-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <div>
                <h1 className="text-xl font-bold text-gradient">CryptoBot Pro</h1>
                <p className="text-xs text-slate-400">{t(currentLanguage, "bot.version")}</p>
              </div>
            )}
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const label = t(currentLanguage, item.labelKey)
            return (
              <Button
                key={item.id}
                variant={activeTab === item.id ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start text-left transition-all duration-300",
                  activeTab === item.id 
                    ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/30" 
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                )}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon className="w-4 h-4 mr-3" />
                {!sidebarCollapsed && label}
              </Button>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-700/30 bg-slate-900/50">
          <div className="flex items-center justify-between mb-3">
            {!sidebarCollapsed && <span className="text-sm font-medium text-slate-300">{t(currentLanguage, "bot.status")}</span>}
            <Badge variant={botStatus === "stopped" ? "destructive" : botStatus === "simulation" ? "default" : "secondary"} className={
              botStatus === "stopped" 
                ? "bg-red-500/20 text-red-400 border-red-500/30" 
                : botStatus === "simulation" 
                ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" 
                : "bg-green-500/20 text-green-400 border-green-500/30"
            }>
              {statusText}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <div className={cn("w-2 h-2 rounded-full animate-pulse", getStatusColor())} />
            {!sidebarCollapsed && <span className="text-xs text-slate-400">{t(currentLanguage, "bot.version")}</span>}
          </div>
        </div>
      </div>

      {/* Panel central - Contenido principal */}
      <div className="flex-1 flex flex-col">
        <div className="p-6 border-b border-slate-700/30 bg-slate-900/30 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gradient">
              {menuItems.find(item => item.id === activeTab) ? t(currentLanguage, menuItems.find(item => item.id === activeTab)!.labelKey) : ""}
            </h2>
            <div className="flex items-center space-x-3">
              <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-500/10">
                Solana & EVM
              </Badge>
              <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/10">
                24/7
              </Badge>
            </div>
          </div>
        </div>
        
        <div className="flex-1 p-6 overflow-auto">
          {renderContent()}
        </div>
      </div>

      {/* Panel derecho - Controles */}
      <div className="w-80 bg-slate-900/60 backdrop-blur-sm border-l border-slate-700/50 p-6 overflow-y-auto">
        <RealBotStatus />
      </div>
    </div>
  )
}