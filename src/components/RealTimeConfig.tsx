"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { 
  Settings, 
  DollarSign, 
  TrendingUp, 
  Shield, 
  Save,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Zap,
  Target,
  Activity
} from "lucide-react"
import { useBotConfig, useUIState } from "@/stores/hooks"

interface ConfigChange {
  field: string
  oldValue: any
  newValue: any
  timestamp: string
}

export default function RealTimeConfig() {
  const { 
    config, 
    updateConfig 
  } = useBotConfig()
  
  const { 
    theme, 
    setTheme, 
    language, 
    setLanguage 
  } = useUIState()
  
  const [changes, setChanges] = useState<ConfigChange[]>([])
  const [isSaving, setIsSaving] = useState(false)

  const addChange = (field: string, oldValue: any, newValue: any) => {
    const change: ConfigChange = {
      field,
      oldValue,
      newValue,
      timestamp: new Date().toLocaleTimeString()
    }
    setChanges(prev => [change, ...prev.slice(0, 9)]) // Mantener últimas 10 cambios
    
    // Mostrar indicador de guardado
    setIsSaving(true)
    setTimeout(() => setIsSaving(false), 1000)
  }

  const handleConfigUpdate = (field: string, value: any) => {
    const oldValue = config[field as keyof typeof config]
    updateConfig({ [field]: value })
    addChange(field, oldValue, value)
    
    // Forzar una actualización inmediata del store
    setTimeout(() => {
      const newValue = config[field as keyof typeof config]
      console.log(`Config updated: ${field} from ${oldValue} to ${newValue}`)
    }, 100)
  }

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    const oldValue = theme
    setTheme(newTheme)
    addChange('theme', oldValue, newTheme)
  }

  const handleLanguageChange = (newLanguage: 'es' | 'en') => {
    const oldValue = language
    setLanguage(newLanguage)
    addChange('language', oldValue, newLanguage)
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-400 border-green-500/30'
      case 'medium': return 'text-yellow-400 border-yellow-500/30'
      case 'high': return 'text-red-400 border-red-500/30'
      default: return 'text-slate-400 border-slate-500/30'
    }
  }

  const getRiskIcon = (risk: string) => {
    switch (risk) {
      case 'low': return <Shield className="w-4 h-4" />
      case 'medium': return <Activity className="w-4 h-4" />
      case 'high': return <AlertTriangle className="w-4 h-4" />
      default: return <Shield className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Indicador de Guardado */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h3 className="text-xl font-semibold text-gradient">Configuración en Tiempo Real</h3>
          {isSaving && (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-xs text-green-400">Guardando...</span>
            </div>
          )}
        </div>
        <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
          <CheckCircle className="w-3 h-3 mr-1" />
          Persistencia Activa
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuración de Trading */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <DollarSign className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-semibold text-slate-200">Configuración de Trading</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label className="text-slate-300 font-medium flex items-center justify-between">
                  <span>Inversión Máxima</span>
                  <span className="text-cyan-400 font-mono">${config.maxInvestmentPerToken}</span>
                </Label>
                <div className="mt-2">
                  <Slider
                    value={[config.maxInvestmentPerToken]}
                    onValueChange={([value]) => handleConfigUpdate('maxInvestmentPerToken', value)}
                    max={1000}
                    min={10}
                    step={10}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>$10</span>
                    <span>$1000</span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-slate-300 font-medium flex items-center justify-between">
                  <span>Stop Loss (%)</span>
                  <span className="text-cyan-400 font-mono">{config.stopLossPercentage}%</span>
                </Label>
                <div className="mt-2">
                  <Slider
                    value={[config.stopLossPercentage]}
                    onValueChange={([value]) => handleConfigUpdate('stopLossPercentage', value)}
                    max={20}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>1%</span>
                    <span>20%</span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-slate-300 font-medium flex items-center justify-between">
                  <span>Take Profit (%)</span>
                  <span className="text-cyan-400 font-mono">{config.takeProfitPercentage}%</span>
                </Label>
                <div className="mt-2">
                  <Slider
                    value={[config.takeProfitPercentage]}
                    onValueChange={([value]) => handleConfigUpdate('takeProfitPercentage', value)}
                    max={50}
                    min={5}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>5%</span>
                    <span>50%</span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-slate-300 font-medium flex items-center justify-between">
                  <span>Máximo Concurrente</span>
                  <span className="text-cyan-400 font-mono">{config.maxConcurrentTrades}</span>
                </Label>
                <div className="mt-2">
                  <Slider
                    value={[config.maxConcurrentTrades]}
                    onValueChange={([value]) => handleConfigUpdate('maxConcurrentTrades', value)}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>1</span>
                    <span>10</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Configuración de Riesgo */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-semibold text-slate-200">Gestión de Riesgo</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label className="text-slate-300 font-medium">Nivel de Riesgo</Label>
                <div className="grid grid-cols-3 gap-3 mt-3">
                  {['low', 'medium', 'high'].map((risk) => (
                    <button
                      key={risk}
                      onClick={() => handleConfigUpdate('riskLevel', risk)}
                      className={`p-4 rounded-xl border-2 transition-all text-center ${
                        config.riskLevel === risk 
                          ? `${getRiskColor(risk)} bg-slate-800/60` 
                          : 'border-slate-700/50 hover:border-slate-600/50 hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex flex-col items-center space-y-2">
                        {getRiskIcon(risk)}
                        <span className="text-sm font-medium capitalize">{risk}</span>
                        <span className="text-xs text-slate-400">
                          {risk === 'low' ? 'Seguro' : risk === 'medium' ? 'Moderado' : 'Agresivo'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-slate-300 font-medium flex items-center justify-between">
                  <span>Límite de Pérdida Diario</span>
                  <span className="text-cyan-400 font-mono">${config.dailyLossLimit}</span>
                </Label>
                <div className="mt-2">
                  <Slider
                    value={[config.dailyLossLimit]}
                    onValueChange={([value]) => handleConfigUpdate('dailyLossLimit', value)}
                    max={2000}
                    min={100}
                    step={50}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>$100</span>
                    <span>$2000</span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-slate-300 font-medium flex items-center justify-between">
                  <span>Tolerancia al Slippage</span>
                  <span className="text-cyan-400 font-mono">{config.slippageTolerance}%</span>
                </Label>
                <div className="mt-2">
                  <Slider
                    value={[config.slippageTolerance]}
                    onValueChange={([value]) => handleConfigUpdate('slippageTolerance', value)}
                    max={10}
                    min={1}
                    step={0.5}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>1%</span>
                    <span>10%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preferencias de UI */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Settings className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-semibold text-slate-200">Preferencias de Interfaz</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label className="text-slate-300 font-medium">Tema</Label>
                <div className="grid grid-cols-3 gap-3 mt-3">
                  {['light', 'dark', 'system'].map((themeOption) => (
                    <button
                      key={themeOption}
                      onClick={() => handleThemeChange(themeOption as 'light' | 'dark' | 'system')}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        theme === themeOption 
                          ? 'border-cyan-500/30 bg-cyan-500/10' 
                          : 'border-slate-700/50 hover:border-slate-600/50 hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="text-center">
                        <div className={`w-12 h-8 mx-auto rounded-lg mb-2 ${
                          themeOption === 'light' ? 'bg-white border' : 
                          themeOption === 'dark' ? 'bg-slate-900' : 
                          'bg-gradient-to-r from-white to-slate-900'
                        }`} />
                        <span className="text-sm text-slate-300 capitalize">{themeOption}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-slate-300 font-medium">Idioma</Label>
                <Select value={language} onValueChange={(value: 'es' | 'en') => handleLanguageChange(value)}>
                  <SelectTrigger className="input-modern mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">🇪🇸 Español</SelectItem>
                    <SelectItem value="en">🇺🇸 English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Historial de Cambios */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <RefreshCw className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-semibold text-slate-200">Cambios Recientes</span>
              <Badge variant="outline" className="text-xs">
                {changes.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {changes.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Realiza cambios para ver el historial aquí.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {changes.map((change, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between p-3 bg-slate-800/40 rounded-lg border-l-2 border-cyan-500/30"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full" />
                      <div>
                        <div className="text-sm font-medium text-slate-200 capitalize">
                          {change.field.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                        <div className="text-xs text-slate-400">
                          {String(change.oldValue)} → {String(change.newValue)}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">{change.timestamp}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}