"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Play, 
  Pause, 
  Square, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3, 
  Clock,
  Target,
  AlertTriangle,
  CheckCircle,
  Activity,
  Zap,
  Settings,
  Download,
  RefreshCw
} from "lucide-react"

interface SimulationTrade {
  id: string
  timestamp: string
  token: string
  symbol: string
  action: 'buy' | 'sell'
  amount: number
  price: number
  profit?: number
  profitPercentage?: number
  status: 'pending' | 'completed' | 'failed'
  strategy: string
}

interface SimulationMetrics {
  totalTrades: number
  successfulTrades: number
  failedTrades: number
  totalProfit: number
  winRate: number
  avgProfit: number
  maxDrawdown: number
  sharpeRatio: number
  duration: string
}

interface SimulationConfig {
  isActive: boolean
  isRealTime: boolean
  initialBalance: number
  maxInvestmentPerTrade: number
  stopLoss: number
  takeProfit: number
  maxTradesPerHour: number
  enableAutoStop: boolean
  riskLevel: 'low' | 'medium' | 'high'
  strategies: string[]
}

export function SimulationAdvanced() {
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [simulationTime, setSimulationTime] = useState(0)
  const [trades, setTrades] = useState<SimulationTrade[]>([])
  const [metrics, setMetrics] = useState<SimulationMetrics>({
    totalTrades: 0,
    successfulTrades: 0,
    failedTrades: 0,
    totalProfit: 0,
    winRate: 0,
    avgProfit: 0,
    maxDrawdown: 0,
    sharpeRatio: 0,
    duration: '00:00:00'
  })
  
  const [config, setConfig] = useState<SimulationConfig>({
    isActive: true,
    isRealTime: true,
    initialBalance: 1000,
    maxInvestmentPerTrade: 50,
    stopLoss: 5,
    takeProfit: 15,
    maxTradesPerHour: 10,
    enableAutoStop: true,
    riskLevel: 'medium',
    strategies: ['momentum', 'volume', 'social']
  })

  const simulationRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(Date.now())

  // Generar trades simulados
  const generateSimulatedTrade = (): SimulationTrade => {
    const tokens = ['PEPE', 'WIF', 'BONK', 'SHIB', 'FLOKI', 'DOGE', 'BABYDOGE', 'COQ', 'WTER', 'MYRO']
    const strategies = ['momentum', 'volume', 'social', 'sniper', 'technical']
    
    const token = tokens[Math.floor(Math.random() * tokens.length)]
    const strategy = strategies[Math.floor(Math.random() * strategies.length)]
    const action = Math.random() > 0.5 ? 'buy' : 'sell'
    const amount = Math.random() * config.maxInvestmentPerTrade
    const price = 0.00001 + Math.random() * 0.001
    
    return {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      token,
      symbol: token,
      action,
      amount,
      price,
      profit: action === 'sell' ? (Math.random() - 0.3) * amount : undefined,
      profitPercentage: action === 'sell' ? (Math.random() - 0.3) * 100 : undefined,
      status: 'completed',
      strategy
    }
  }

  // Actualizar métricas
  const updateMetrics = (newTrades: SimulationTrade[]) => {
    const successfulTrades = newTrades.filter(t => t.profit && t.profit > 0)
    const failedTrades = newTrades.filter(t => t.profit && t.profit < 0)
    const totalProfit = newTrades.reduce((sum, t) => sum + (t.profit || 0), 0)
    
    const newMetrics: SimulationMetrics = {
      totalTrades: newTrades.length,
      successfulTrades: successfulTrades.length,
      failedTrades: failedTrades.length,
      totalProfit,
      winRate: newTrades.length > 0 ? (successfulTrades.length / newTrades.length) * 100 : 0,
      avgProfit: newTrades.length > 0 ? totalProfit / newTrades.length : 0,
      maxDrawdown: Math.random() * 10, // Simulado
      sharpeRatio: Math.random() * 2, // Simulado
      duration: formatDuration(simulationTime)
    }
    
    setMetrics(newMetrics)
  }

  // Formatear duración
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Control de simulación
  useEffect(() => {
    if (isRunning && !isPaused) {
      simulationRef.current = setInterval(() => {
        // Generar nuevo trade
        const newTrade = generateSimulatedTrade()
        setTrades(prev => [newTrade, ...prev].slice(0, 100)) // Mantener últimos 100 trades
        
        // Actualizar tiempo
        setSimulationTime(prev => prev + 1)
        
        // Actualizar métricas
        updateMetrics([newTrade, ...trades])
      }, 2000) // Nuevo trade cada 2 segundos
    } else {
      if (simulationRef.current) {
        clearInterval(simulationRef.current)
      }
    }

    return () => {
      if (simulationRef.current) {
        clearInterval(simulationRef.current)
      }
    }
  }, [isRunning, isPaused, trades])

  // Control de tiempo real
  useEffect(() => {
    if (config.isRealTime && isRunning) {
      const timeInterval = setInterval(() => {
        setSimulationTime(prev => prev + 1)
      }, 1000)
      
      return () => clearInterval(timeInterval)
    }
  }, [config.isRealTime, isRunning])

  const startSimulation = () => {
    setIsRunning(true)
    setIsPaused(false)
    startTimeRef.current = Date.now()
  }

  const pauseSimulation = () => {
    setIsPaused(true)
  }

  const resumeSimulation = () => {
    setIsPaused(false)
  }

  const stopSimulation = () => {
    setIsRunning(false)
    setIsPaused(false)
    setSimulationTime(0)
    setTrades([])
    setMetrics({
      totalTrades: 0,
      successfulTrades: 0,
      failedTrades: 0,
      totalProfit: 0,
      winRate: 0,
      avgProfit: 0,
      maxDrawdown: 0,
      sharpeRatio: 0,
      duration: '00:00:00'
    })
  }

  const exportReport = () => {
    const report = {
      config,
      metrics,
      trades,
      simulationTime,
      exportDate: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `simulation_report_${new Date().toISOString().split('T')[0]}.json`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getStatusColor = () => {
    if (!isRunning) return 'bg-gray-500'
    if (isPaused) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getStatusText = () => {
    if (!isRunning) return 'Detenido'
    if (isPaused) return 'Pausado'
    return 'Ejecutando'
  }

  return (
    <div className="space-y-6">
      {/* Panel de Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="w-5 h-5" />
            <span>Simulador Avanzado</span>
            <Badge variant={isRunning ? "default" : "secondary"}>
              <div className={`w-2 h-2 rounded-full mr-1 ${getStatusColor()}`} />
              {getStatusText()}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Controles Principales */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {!isRunning ? (
                <Button onClick={startSimulation} className="bg-green-600 hover:bg-green-700">
                  <Play className="w-4 h-4 mr-2" />
                  Iniciar Simulación
                </Button>
              ) : (
                <>
                  {isPaused ? (
                    <Button onClick={resumeSimulation} className="bg-blue-600 hover:bg-blue-700">
                      <Play className="w-4 h-4 mr-2" />
                      Reanudar
                    </Button>
                  ) : (
                    <Button onClick={pauseSimulation} variant="outline">
                      <Pause className="w-4 h-4 mr-2" />
                      Pausar
                    </Button>
                  )}
                  <Button onClick={stopSimulation} variant="destructive">
                    <Square className="w-4 h-4 mr-2" />
                    Detener
                  </Button>
                </>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <span className="text-muted-foreground">Duración:</span>
                <span className="font-mono ml-2">{formatDuration(simulationTime)}</span>
              </div>
              <Button variant="outline" onClick={exportReport}>
                <Download className="w-4 h-4 mr-2" />
                Exportar Reporte
              </Button>
            </div>
          </div>

          {/* Configuración Rápida */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Balance Inicial</Label>
              <Input
                type="number"
                value={config.initialBalance}
                onChange={(e) => setConfig(prev => ({ ...prev, initialBalance: Number(e.target.value) }))}
                disabled={isRunning}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Inversión Máxima por Trade</Label>
              <Input
                type="number"
                value={config.maxInvestmentPerTrade}
                onChange={(e) => setConfig(prev => ({ ...prev, maxInvestmentPerTrade: Number(e.target.value) }))}
                disabled={isRunning}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Nivel de Riesgo</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={config.riskLevel !== 'low'}
                  onCheckedChange={(checked) => 
                    setConfig(prev => ({ 
                      ...prev, 
                      riskLevel: checked ? (prev.riskLevel === 'medium' ? 'high' : 'medium') : 'low' 
                    }))
                  }
                  disabled={isRunning}
                />
                <span className="text-sm capitalize">{config.riskLevel}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Métricas de Simulación */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-xs text-muted-foreground">Total Trades</p>
                <p className="text-2xl font-bold">{metrics.totalTrades}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <div>
                <p className="text-xs text-muted-foreground">Win Rate</p>
                <p className="text-2xl font-bold">{metrics.winRate.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-4 h-4 text-yellow-500" />
              <div>
                <p className="text-xs text-muted-foreground">Profit Total</p>
                <p className={`text-2xl font-bold ${metrics.totalProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  ${metrics.totalProfit.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-purple-500" />
              <div>
                <p className="text-xs text-muted-foreground">Profit Promedio</p>
                <p className={`text-2xl font-bold ${metrics.avgProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {metrics.avgProfit.toFixed(2)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs con Detalles */}
      <Tabs defaultValue="trades" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trades">Trades Recientes</TabsTrigger>
          <TabsTrigger value="config">Configuración</TabsTrigger>
          <TabsTrigger value="analytics">Análisis</TabsTrigger>
        </TabsList>
        
        <TabsContent value="trades">
          <Card>
            <CardHeader>
              <CardTitle>Trades Simulados</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {trades.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No hay trades simulados aún. Inicia la simulación para ver actividad.
                    </div>
                  ) : (
                    trades.map((trade) => (
                      <div key={trade.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              trade.action === 'buy' ? 'bg-green-500/20' : 'bg-red-500/20'
                            }`}>
                              {trade.action === 'buy' ? (
                                <TrendingUp className="w-4 h-4 text-green-500" />
                              ) : (
                                <TrendingDown className="w-4 h-4 text-red-500" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">{trade.symbol}</span>
                                <Badge variant={trade.action === 'buy' ? 'default' : 'secondary'}>
                                  {trade.action.toUpperCase()}
                                </Badge>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(trade.timestamp).toLocaleTimeString('es-ES')}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="font-medium">
                              ${(trade.amount * trade.price).toFixed(4)}
                            </div>
                            {trade.profit && (
                              <div className={`text-xs ${trade.profit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {trade.profit >= 0 ? '+' : ''}{trade.profit.toFixed(2)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="config">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Simulación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Parámetros de Trading</h4>
                  
                  <div className="space-y-2">
                    <Label>Stop Loss (%)</Label>
                    <Input
                      type="number"
                      value={config.stopLoss}
                      onChange={(e) => setConfig(prev => ({ ...prev, stopLoss: Number(e.target.value) }))}
                      disabled={isRunning}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Take Profit (%)</Label>
                    <Input
                      type="number"
                      value={config.takeProfit}
                      onChange={(e) => setConfig(prev => ({ ...prev, takeProfit: Number(e.target.value) }))}
                      disabled={isRunning}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Máximo Trades por Hora</Label>
                    <Input
                      type="number"
                      value={config.maxTradesPerHour}
                      onChange={(e) => setConfig(prev => ({ ...prev, maxTradesPerHour: Number(e.target.value) }))}
                      disabled={isRunning}
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium">Opciones Avanzadas</h4>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Modo Tiempo Real</Label>
                      <p className="text-xs text-muted-foreground">Simular en tiempo real</p>
                    </div>
                    <Switch
                      checked={config.isRealTime}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, isRealTime: checked }))}
                      disabled={isRunning}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Auto Stop</Label>
                      <p className="text-xs text-muted-foreground">Detener automáticamente en pérdidas</p>
                    </div>
                    <Switch
                      checked={config.enableAutoStop}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, enableAutoStop: checked }))}
                      disabled={isRunning}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Estrategias Activas</Label>
                    <div className="space-y-2">
                      {['momentum', 'volume', 'social', 'sniper', 'technical'].map((strategy) => (
                        <div key={strategy} className="flex items-center space-x-2">
                          <Switch
                            id={strategy}
                            checked={config.strategies.includes(strategy)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setConfig(prev => ({ 
                                  ...prev, 
                                  strategies: [...prev.strategies, strategy] 
                                }))
                              } else {
                                setConfig(prev => ({ 
                                  ...prev, 
                                  strategies: prev.strategies.filter(s => s !== strategy) 
                                }))
                              }
                            }}
                            disabled={isRunning}
                          />
                          <Label htmlFor={strategy} className="capitalize text-sm">
                            {strategy}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Análisis de Rendimiento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Métricas de Riesgo</h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Máximo Drawdown:</span>
                      <span className="font-medium">{metrics.maxDrawdown.toFixed(2)}%</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm">Ratio Sharpe:</span>
                      <span className="font-medium">{metrics.sharpeRatio.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm">Trades Exitosos:</span>
                      <span className="font-medium">{metrics.successfulTrades}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm">Trades Fallidos:</span>
                      <span className="font-medium">{metrics.failedTrades}</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium">Distribución de Estrategias</h4>
                  
                  <div className="space-y-3">
                    {config.strategies.map((strategy) => {
                      const strategyTrades = trades.filter(t => t.strategy === strategy)
                      const percentage = trades.length > 0 ? (strategyTrades.length / trades.length) * 100 : 0
                      
                      return (
                        <div key={strategy} className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-sm capitalize">{strategy}:</span>
                            <span className="text-xs">{strategyTrades.length} trades</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-medium">Resumen de Simulación</h4>
                <div className="p-4 bg-muted rounded-lg">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold">{metrics.totalTrades}</div>
                      <div className="text-xs text-muted-foreground">Total Trades</div>
                    </div>
                    <div>
                      <div className={`text-2xl font-bold ${metrics.totalProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        ${metrics.totalProfit.toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">Profit Total</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{metrics.winRate.toFixed(1)}%</div>
                      <div className="text-xs text-muted-foreground">Win Rate</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{formatDuration(simulationTime)}</div>
                      <div className="text-xs text-muted-foreground">Duración</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}