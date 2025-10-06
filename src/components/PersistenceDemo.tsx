"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  RefreshCw, 
  Save, 
  Download, 
  Upload,
  CheckCircle,
  AlertCircle,
  Info
} from "lucide-react"
import { useBotConfig, useUIState, useAppStore } from "@/stores/hooks"

export default function PersistenceDemo() {
  const { 
    config, 
    updateConfig 
  } = useBotConfig()
  
  const { 
    theme, 
    language, 
    setTheme, 
    setLanguage 
  } = useUIState()
  
  const { 
    exportConfig, 
    importConfig,
    resetToDefaults 
  } = useAppStore()

  const handleQuickConfigUpdate = () => {
    const newInvestment = config.maxInvestmentPerToken + 10
    updateConfig({ maxInvestmentPerToken: newInvestment })
  }

  const handleThemeToggle = () => {
    setTheme(theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark')
  }

  const handleLanguageToggle = () => {
    setLanguage(language === 'es' ? 'en' : 'es')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gradient">Demostración de Persistencia</h3>
          <p className="text-slate-400 mt-1">
            Los cambios que realices aquí se guardarán automáticamente y persistirán entre recargas de página
          </p>
        </div>
        <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/10">
          <CheckCircle className="w-3 h-3 mr-1" />
          Persistencia Activa
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Configuración de Trading */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <RefreshCw className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-medium text-slate-200">Config Trading</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Inversión Máxima</span>
                <span className="font-medium text-cyan-400">${config.maxInvestmentPerToken}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Stop Loss</span>
                <span className="font-medium text-cyan-400">{config.stopLossPercentage}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Take Profit</span>
                <span className="font-medium text-cyan-400">{config.takeProfitPercentage}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Riesgo</span>
                <Badge variant="outline" className={`capitalize ${
                  config.riskLevel === 'low' ? 'border-green-500/30 text-green-400' :
                  config.riskLevel === 'medium' ? 'border-yellow-500/30 text-yellow-400' :
                  'border-red-500/30 text-red-400'
                }`}>
                  {config.riskLevel}
                </Badge>
              </div>
            </div>
            <Button 
              onClick={handleQuickConfigUpdate}
              className="w-full btn-modern text-slate-900"
              size="sm"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Aumentar Inversión (+$10)
            </Button>
          </CardContent>
        </Card>

        {/* Preferencias de UI */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Save className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-medium text-slate-200">Preferencias UI</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Tema</span>
                <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 capitalize">
                  {theme}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Idioma</span>
                <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
                  {language === 'es' ? 'Español' : 'English'}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <Button 
                onClick={handleThemeToggle}
                variant="outline"
                className="w-full border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                size="sm"
              >
                Cambiar Tema
              </Button>
              <Button 
                onClick={handleLanguageToggle}
                variant="outline"
                className="w-full border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                size="sm"
              >
                Cambiar Idioma
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Gestión de Datos */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-medium text-slate-200">Gestión de Datos</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/30">
                <div className="flex items-center space-x-2 mb-1">
                  <Info className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-medium text-slate-200">Estado</span>
                </div>
                <p className="text-xs text-slate-400">
                  Tus preferencias se guardan automáticamente en el almacenamiento local del navegador.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Button 
                onClick={() => {
                  const configData = exportConfig()
                  const blob = new Blob([configData], { type: 'application/json' })
                  const url = window.URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `bot_config_${Date.now()}.json`
                  a.click()
                  window.URL.revokeObjectURL(url)
                }}
                variant="outline"
                className="w-full border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar Config
              </Button>
              <Button 
                onClick={resetToDefaults}
                variant="outline"
                className="w-full border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                size="sm"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Restablecer Valores
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Información Técnica */}
      <Card className="card-modern">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-cyan-400" />
            <span className="text-lg font-medium text-slate-200">Información Técnica</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-slate-200">Tecnología Utilizada</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Gestor de Estado:</span>
                  <span className="text-cyan-400">Zustand</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Persistencia:</span>
                  <span className="text-cyan-400">localStorage</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Middleware:</span>
                  <span className="text-cyan-400">zustand-persist</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Seguridad:</span>
                  <span className="text-cyan-400">Datos cifrados</span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-slate-200">Características</h4>
              <ul className="space-y-1 text-sm text-slate-400">
                <li>• Persistencia automática de preferencias</li>
                <li>• Recuperación de estado al recargar</li>
                <li>• Exportación/importación de configuración</li>
                <li>• Separación de datos persistentes y temporales</li>
                <li>• Seguridad: no se almacenan datos sensibles</li>
                <li>• Sincronización en tiempo real</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}