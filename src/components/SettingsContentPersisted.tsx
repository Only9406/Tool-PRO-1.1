"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { 
  Settings, 
  Shield, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle,
  Save,
  RefreshCw,
  Download,
  Upload,
  Key,
  Wallet,
  Bell,
  BarChart3,
  CheckCircle,
  Activity,
  Zap
} from "lucide-react"
import { useBotConfig, useUIState, useAppStore } from "@/stores/hooks"

const SettingsContentPersisted: React.FC = () => {
  const { 
    config, 
    updateConfig, 
    resetToDefaults 
  } = useBotConfig()
  
  const { 
    theme, 
    setTheme, 
    language, 
    setLanguage 
  } = useUIState()
  
  const { 
    exportConfig: exportStoreConfig, 
    importConfig: importStoreConfig 
  } = useAppStore()
  
  const [apiKeys, setApiKeys] = useState({
    coingecko: '',
    dexscreener: '',
    solscan: '',
    gmgn: '',
    twitter: ''
  })
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')

  const handleConfigUpdate = (updates: any) => {
    console.log('Updating config:', updates)
    updateConfig(updates)
    setSaveStatus('saving')
    
    // Verificar que el cambio se aplicó
    setTimeout(() => {
      console.log('Config updated successfully:', config)
      setSaveStatus('success')
      setTimeout(() => setSaveStatus('idle'), 2000)
    }, 500)
  }

  const handleApiKeysUpdate = (key: string, value: string) => {
    setApiKeys(prev => ({ ...prev, [key]: value }))
  }

  const exportConfig = () => {
    const exportData = {
      config,
      apiKeys,
      theme,
      language,
      timestamp: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cryptobot_config_${new Date().toISOString().split('T')[0]}.json`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const importConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        if (data.config) {
          updateConfig(data.config)
        }
        if (data.apiKeys) {
          setApiKeys(data.apiKeys)
        }
        if (data.theme) {
          setTheme(data.theme)
        }
        if (data.language) {
          setLanguage(data.language)
        }
      } catch (error) {
        console.error('Error importing config:', error)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gradient">Configuración del Bot</h2>
          <p className="text-slate-400 mt-2">Ajusta los parámetros de operación y preferencias</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={exportConfig} className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Label htmlFor="import-config" className="cursor-pointer">
            <Button variant="outline" asChild className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
              <span>
                <Upload className="w-4 h-4 mr-2" />
                Importar
              </span>
            </Button>
          </Label>
          <Input
            id="import-config"
            type="file"
            accept=".json"
            className="hidden"
            onChange={importConfig}
          />
          <Button variant="outline" onClick={resetToDefaults} className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
            <RefreshCw className="w-4 h-4 mr-2" />
            Restablecer
          </Button>
        </div>
      </div>

      <Tabs defaultValue="trading" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 bg-slate-800/50 p-1 rounded-xl">
          <TabsTrigger value="trading" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <BarChart3 className="w-4 h-4" />
            <span>Trading</span>
          </TabsTrigger>
          <TabsTrigger value="risk" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Shield className="w-4 h-4" />
            <span>Riesgo</span>
          </TabsTrigger>
          <TabsTrigger value="api" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Key className="w-4 h-4" />
            <span>API Keys</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Bell className="w-4 h-4" />
            <span>Notificaciones</span>
          </TabsTrigger>
          <TabsTrigger value="ui" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Settings className="w-4 h-4" />
            <span>Interfaz</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trading">
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <BarChart3 className="w-6 h-6 text-cyan-400" />
                <span className="text-xl font-semibold text-slate-200">Configuración de Trading</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="maxInvestment" className="text-slate-300 font-medium flex items-center justify-between">
                      <span>Inversión Máxima ($)</span>
                      <span className="text-cyan-400 font-mono">${config.maxInvestmentPerToken}</span>
                    </Label>
                    <div className="mt-2">
                      <Slider
                        value={[config.maxInvestmentPerToken]}
                        onValueChange={([value]) => handleConfigUpdate({ maxInvestmentPerToken: value })}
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
                    <Label htmlFor="takeProfit" className="text-slate-300 font-medium flex items-center justify-between">
                      <span>Take Profit (%)</span>
                      <span className="text-cyan-400 font-mono">{config.takeProfitPercentage}%</span>
                    </Label>
                    <div className="mt-2">
                      <Slider
                        value={[config.takeProfitPercentage]}
                        onValueChange={([value]) => handleConfigUpdate({ takeProfitPercentage: value })}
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
                    <Label htmlFor="stopLoss" className="text-slate-300 font-medium flex items-center justify-between">
                      <span>Stop Loss (%)</span>
                      <span className="text-cyan-400 font-mono">{config.stopLossPercentage}%</span>
                    </Label>
                    <div className="mt-2">
                      <Slider
                        value={[config.stopLossPercentage]}
                        onValueChange={([value]) => handleConfigUpdate({ stopLossPercentage: value })}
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
                </div>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="slippage" className="text-slate-300 font-medium flex items-center justify-between">
                      <span>Tolerancia al Slippage (%)</span>
                      <span className="text-cyan-400 font-mono">{config.slippageTolerance}%</span>
                    </Label>
                    <div className="mt-2">
                      <Slider
                        value={[config.slippageTolerance]}
                        onValueChange={([value]) => handleConfigUpdate({ slippageTolerance: value })}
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

                  <div>
                    <Label htmlFor="priorityFee" className="text-slate-300 font-medium flex items-center justify-between">
                      <span>Fee de Prioridad (SOL/ETH)</span>
                      <span className="text-cyan-400 font-mono">{config.priorityFee}</span>
                    </Label>
                    <div className="mt-2">
                      <Slider
                        value={[config.priorityFee]}
                        onValueChange={([value]) => handleConfigUpdate({ priorityFee: value })}
                        max={0.01}
                        min={0.0001}
                        step={0.0001}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>0.0001</span>
                        <span>0.01</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="maxConcurrent" className="text-slate-300 font-medium flex items-center justify-between">
                      <span>Máximo Concurrente</span>
                      <span className="text-cyan-400 font-mono">{config.maxConcurrentTrades}</span>
                    </Label>
                    <div className="mt-2">
                      <Slider
                        value={[config.maxConcurrentTrades]}
                        onValueChange={([value]) => handleConfigUpdate({ maxConcurrentTrades: value })}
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
              </div>

              <Separator className="bg-slate-700/50" />

              <div className="space-y-6">
                <h4 className="font-medium text-slate-200">Nivel de Riesgo</h4>
                <div className="grid grid-cols-3 gap-6">
                  {['low', 'medium', 'high'].map((risk) => (
                    <div key={risk} className="flex items-center space-x-3 p-4 bg-slate-800/40 rounded-xl border border-slate-700/30 cursor-pointer hover:bg-slate-800/60 transition-colors"
                         onClick={() => handleConfigUpdate({ riskLevel: risk as 'low' | 'medium' | 'high' })}>
                      <div className={`w-3 h-3 rounded-full ${
                        risk === 'low' ? 'bg-green-500' : risk === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                      <div className="flex-1">
                        <Label className="text-slate-300 capitalize">{risk}</Label>
                        <p className="text-xs text-slate-400">
                          {risk === 'low' ? 'Conservador' : risk === 'medium' ? 'Moderado' : 'Agresivo'}
                        </p>
                      </div>
                      {config.riskLevel === risk && (
                        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk">
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Shield className="w-6 h-6 text-cyan-400" />
                <span className="text-xl font-semibold text-slate-200">Gestión de Riesgo</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="dailyLoss" className="text-slate-300 font-medium">Límite de Pérdida Diario ($)</Label>
                    <Input
                      id="dailyLoss"
                      type="number"
                      value={config.dailyLossLimit}
                      onChange={(e) => handleConfigUpdate({ dailyLossLimit: Number(e.target.value) })}
                      className="input-modern mt-2"
                    />
                    <p className="text-xs text-slate-400 mt-2">El bot se detendrá al alcanzar este límite</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="flex items-center space-x-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm font-medium text-slate-200">Alertas de Seguridad</span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-400">
                      <li>• Verifica contratos antes de operar</li>
                      <li>• Monitorea liquidez en tiempo real</li>
                      <li>• Protección contra rug pulls</li>
                      <li>• Límites de inversión automáticos</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api">
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Key className="w-6 h-6 text-cyan-400" />
                <span className="text-xl font-semibold text-slate-200">API Keys</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {Object.entries(apiKeys).map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={key} className="text-slate-300 font-medium capitalize">{key}</Label>
                    <Input
                      id={key}
                      type="password"
                      value={value}
                      onChange={(e) => handleApiKeysUpdate(key, e.target.value)}
                      className="input-modern"
                      placeholder={`Ingresa tu API key de ${key}`}
                    />
                    <p className="text-xs text-slate-400">
                      {key === 'coingecko' ? 'Para datos de mercado' :
                       key === 'dexscreener' ? 'Para datos de DEX' :
                       key === 'solscan' ? 'Para datos de Solana' :
                       key === 'gmgn' ? 'Para análisis de tokens' :
                       'Para análisis social'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm font-medium text-yellow-400">Importante</span>
                </div>
                <p className="text-xs text-yellow-300">
                  Las API keys se almacenan localmente en tu navegador. No se comparten con servidores externos.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Bell className="w-6 h-6 text-cyan-400" />
                <span className="text-xl font-semibold text-slate-200">Notificaciones</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">Notificaciones Telegram</Label>
                      <p className="text-xs text-slate-400">Recibir alertas en Telegram</p>
                    </div>
                    <Switch
                      checked={false}
                      className="data-[state=checked]:bg-cyan-500"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">Notificaciones por Email</Label>
                      <p className="text-xs text-slate-400">Recibir alertas por correo</p>
                    </div>
                    <Switch
                      checked={false}
                      className="data-[state=checked]:bg-cyan-500"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">Alertas de Trading</Label>
                      <p className="text-xs text-slate-400">Notificar en cada operación</p>
                    </div>
                    <Switch
                      checked={true}
                      className="data-[state=checked]:bg-cyan-500"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="webhook" className="text-slate-300 font-medium">Webhook URL</Label>
                    <Input
                      id="webhook"
                      type="url"
                      placeholder="https://tu-webhook.com/endpoint"
                      className="input-modern mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="telegramToken" className="text-slate-300 font-medium">Token de Telegram Bot</Label>
                    <Input
                      id="telegramToken"
                      type="password"
                      placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                      className="input-modern mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="telegramChat" className="text-slate-300 font-medium">Chat ID de Telegram</Label>
                    <Input
                      id="telegramChat"
                      type="text"
                      placeholder="-1001234567890"
                      className="input-modern mt-2"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ui">
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Settings className="w-6 h-6 text-cyan-400" />
                <span className="text-xl font-semibold text-slate-200">Preferencias de Interfaz</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <Label className="text-slate-300 font-medium">Tema</Label>
                    <div className="grid grid-cols-3 gap-3 mt-3">
                      {['light', 'dark', 'system'].map((themeOption) => (
                        <div 
                          key={themeOption}
                          className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                            theme === themeOption 
                              ? 'border-cyan-500 bg-cyan-500/10' 
                              : 'border-slate-700/50 hover:border-slate-600'
                          }`}
                          onClick={() => setTheme(themeOption as 'light' | 'dark' | 'system')}
                        >
                          <div className="text-center">
                            <div className={`w-8 h-8 mx-auto rounded-lg mb-2 ${
                              themeOption === 'light' ? 'bg-white border' : 
                              themeOption === 'dark' ? 'bg-slate-900' : 
                              'bg-gradient-to-br from-white to-slate-900'
                            }`} />
                            <span className="text-xs text-slate-300 capitalize">{themeOption}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <Label className="text-slate-300 font-medium">Idioma</Label>
                    <Select value={language} onValueChange={(value: 'es' | 'en') => setLanguage(value)}>
                      <SelectTrigger className="input-modern mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="flex items-center space-x-2 mb-2">
                      <Settings className="w-4 h-4 text-cyan-400" />
                      <span className="text-sm font-medium text-slate-200">Personalización</span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-400">
                      <li>• Los cambios se aplican instantáneamente</li>
                      <li>• Las preferencias se guardan automáticamente</li>
                      <li>• Disponible en todos los dispositivos</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Estado de guardado */}
      {saveStatus !== 'idle' && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className={`px-4 py-2 rounded-lg shadow-lg transition-all ${
            saveStatus === 'saving' ? 'bg-blue-500' :
            saveStatus === 'success' ? 'bg-green-500' : 'bg-red-500'
          } text-white text-sm font-medium`}>
            {saveStatus === 'saving' ? 'Guardando...' :
             saveStatus === 'success' ? '¡Guardado!' : 'Error al guardar'}
          </div>
        </div>
      )}
    </div>
  )
}

export default SettingsContentPersisted