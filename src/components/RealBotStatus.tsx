"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { 
  Activity, 
  Pause, 
  Play, 
  AlertTriangle,
  CheckCircle,
  Zap,
  TrendingUp,
  Shield,
  DollarSign
} from "lucide-react"
import { useBotStatus, useBotConfig } from "@/stores/hooks"
import { cn } from "@/lib/utils"

interface BotActivity {
  timestamp: string
  action: string
  token?: string
  amount?: number
  status: 'success' | 'warning' | 'error'
}

export default function RealBotStatus() {
  const { 
    botStatus, 
    operationMode, 
    statusText, 
    statusColor,
    startSimulation, 
    startRealTrading, 
    stopBot,
    isSimulationMode,
    isRealMode,
    canStartReal
  } = useBotStatus()
  
  const { config } = useBotConfig()
  
  const [activities, setActivities] = useState<BotActivity[]>([])
  const [isAnimating, setIsAnimating] = useState(false)

  const handleStartSimulation = () => {
    console.log('Starting simulation...')
    startSimulation()
    console.log('Simulation started, bot status:', botStatus)
  }

  const handleStartRealTrading = () => {
    console.log('canStartReal:', canStartReal)
    if (canStartReal) {
      console.log('Starting real trading...')
      startRealTrading()
      console.log('Real trading started, bot status:', botStatus)
    } else {
      console.log('Cannot start real trading: insufficient configuration')
    }
  }

  const handleStopBot = () => {
    console.log('Stopping bot...')
    stopBot()
    console.log('Bot stopped, bot status:', botStatus)
  }

  // Simular actividades del bot
  useEffect(() => {
    if (botStatus === 'stopped') {
      setActivities([])
      return
    }

    const interval = setInterval(() => {
      if (botStatus !== 'stopped') {
        const newActivity: BotActivity = {
          timestamp: new Date().toLocaleTimeString(),
          action: operationMode === 'simulation' ? 'Simulación de trade' : 'Análisis de mercado',
          token: ['PEPE', 'WIF', 'BONK', 'SHIB'][Math.floor(Math.random() * 4)],
          amount: Math.floor(Math.random() * 100) + 10,
          status: Math.random() > 0.8 ? 'warning' : 'success'
        }
        
        setActivities(prev => [newActivity, ...prev.slice(0, 9)]) // Mantener últimas 10 actividades
        setIsAnimating(true)
        setTimeout(() => setIsAnimating(false), 500)
      }
    }, 3000 + Math.random() * 2000) // Intervalo aleatorio entre 3-5 segundos

    return () => clearInterval(interval)
  }, [botStatus, operationMode])

  const getStatusIcon = () => {
    switch (botStatus) {
      case 'stopped':
        return <Pause className="w-4 h-4" />
      case 'simulation':
        return <Play className="w-4 h-4" />
      case 'real':
        return <Zap className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const getStatusGlow = () => {
    switch (botStatus) {
      case 'stopped':
        return 'from-red-500/20 to-red-600/20'
      case 'simulation':
        return 'from-yellow-500/20 to-yellow-600/20'
      case 'real':
        return 'from-green-500/20 to-green-600/20'
      default:
        return 'from-gray-500/20 to-gray-600/20'
    }
  }

  const getActivityIcon = (status: BotActivity['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-3 h-3 text-green-400" />
      case 'warning':
        return <AlertTriangle className="w-3 h-3 text-yellow-400" />
      case 'error':
        return <AlertTriangle className="w-3 h-3 text-red-400" />
    }
  }

  const getModeStats = () => {
    if (operationMode === 'simulation') {
      return {
        trades: Math.floor(Math.random() * 50) + 10,
        successRate: 68 + Math.floor(Math.random() * 20),
        profit: (Math.random() * 500 + 100).toFixed(2)
      }
    } else {
      return {
        trades: Math.floor(Math.random() * 30) + 5,
        successRate: 75 + Math.floor(Math.random() * 15),
        profit: (Math.random() * 1000 + 200).toFixed(2)
      }
    }
  }

  const stats = getModeStats()

  return (
    <div className="space-y-6">
      {/* Estado Principal del Bot */}
      <Card className={`card-modern ${isAnimating ? 'animate-pulse' : ''}`}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getStatusGlow()} flex items-center justify-center`}>
              {getStatusIcon()}
            </div>
            <div>
              <span className="text-lg font-semibold text-slate-200">Estado del Bot</span>
              <div className="flex items-center space-x-2 mt-1">
                <Badge 
                  variant={botStatus === "stopped" ? "destructive" : "default"} 
                  className={`
                    ${botStatus === "stopped" 
                      ? "bg-red-500/20 text-red-400 border-red-500/30 animate-pulse" 
                      : botStatus === "simulation" 
                      ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse" 
                      : "bg-green-500/20 text-green-400 border-green-500/30 animate-pulse"
                    }
                  `}
                >
                  {statusText}
                </Badge>
                <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
                  {operationMode === 'simulation' ? 'Simulación' : 'Real'}
                </Badge>
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Controles del Bot */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300">Control del Bot</label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={botStatus === "stopped" ? "default" : "outline"}
                size="sm"
                onClick={handleStopBot}
                className={cn(
                  "text-xs transition-all duration-300",
                  botStatus === "stopped" 
                    ? "btn-modern text-slate-900" 
                    : "border-slate-700/50 text-slate-400 hover:bg-slate-800/50"
                )}
              >
                <Pause className="w-3 h-3 mr-1" />
                Detener
              </Button>
              <Button
                variant={botStatus === "simulation" ? "default" : "outline"}
                size="sm"
                onClick={handleStartSimulation}
                className={cn(
                  "text-xs transition-all duration-300",
                  botStatus === "simulation" 
                    ? "btn-modern text-slate-900" 
                    : "border-slate-700/50 text-slate-400 hover:bg-slate-800/50"
                )}
              >
                <Play className="w-3 h-3 mr-1" />
                Simular
              </Button>
              <Button
                variant={botStatus === "real" ? "default" : "outline"}
                size="sm"
                onClick={handleStartRealTrading}
                disabled={!canStartReal}
                className={cn(
                  "text-xs transition-all duration-300",
                  botStatus === "real" 
                    ? "btn-modern text-slate-900" 
                    : canStartReal 
                      ? "border-slate-700/50 text-slate-400 hover:bg-slate-800/50"
                      : "border-slate-700/30 text-slate-500 cursor-not-allowed opacity-50"
                )}
              >
                <Zap className="w-3 h-3 mr-1" />
                Real
              </Button>
            </div>
          </div>

          {/* Métricas en Tiempo Real */}
          {botStatus !== 'stopped' && (
            <div className="space-y-4">
              <h4 className="font-medium text-slate-200">Métricas en Tiempo Real</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-slate-800/40 rounded-xl border border-slate-700/30">
                  <div className="text-2xl font-bold text-gradient">{stats.trades}</div>
                  <div className="text-xs text-slate-400">Trades</div>
                </div>
                <div className="text-center p-3 bg-slate-800/40 rounded-xl border border-slate-700/30">
                  <div className="text-2xl font-bold text-green-400">{stats.successRate}%</div>
                  <div className="text-xs text-slate-400">Éxito</div>
                </div>
                <div className="text-center p-3 bg-slate-800/40 rounded-xl border border-slate-700/30">
                  <div className="text-2xl font-bold text-cyan-400">${stats.profit}</div>
                  <div className="text-xs text-slate-400">Profit</div>
                </div>
              </div>
            </div>
          )}

          {/* Configuración Actual */}
          <div className="space-y-3">
            <h4 className="font-medium text-slate-200">Configuración Activa</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between items-center p-2 bg-slate-800/40 rounded-lg">
                <span className="text-slate-400">Inversión:</span>
                <span className="font-medium text-cyan-400">${config.maxInvestmentPerToken}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-800/40 rounded-lg">
                <span className="text-slate-400">Stop-Loss:</span>
                <span className="font-medium text-cyan-400">{config.stopLossPercentage}%</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-800/40 rounded-lg">
                <span className="text-slate-400">Take-Profit:</span>
                <span className="font-medium text-cyan-400">{config.takeProfitPercentage}%</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-800/40 rounded-lg">
                <span className="text-slate-400">Riesgo:</span>
                <Badge variant="outline" className={`capitalize text-xs ${
                  config.riskLevel === 'low' ? 'border-green-500/30 text-green-400' :
                  config.riskLevel === 'medium' ? 'border-yellow-500/30 text-yellow-400' :
                  'border-red-500/30 text-red-400'
                }`}>
                  {config.riskLevel}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actividad Reciente */}
      <Card className="card-modern">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <Activity className="w-5 h-5 text-cyan-400" />
            <span className="text-lg font-semibold text-slate-200">Actividad Reciente</span>
            {botStatus !== 'stopped' && (
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">El bot está detenido. Inicia una sesión para ver la actividad.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {activities.map((activity, index) => (
                <div 
                  key={index} 
                  className="flex items-center space-x-3 p-3 bg-slate-800/40 rounded-lg border-l-2 border-cyan-500/30 hover:bg-slate-800/60 transition-colors"
                >
                  {getActivityIcon(activity.status)}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-200">{activity.action}</div>
                    {activity.token && (
                      <div className="text-xs text-slate-400">
                        {activity.token} • ${activity.amount}
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">{activity.timestamp}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}