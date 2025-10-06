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
  BarChart3
} from "lucide-react"

interface BotConfig {
  mode: 'simulation' | 'real'
  maxInvestment: number
  stopLoss: number
  maxExposure: number
  takeProfit: number
  slippageTolerance: number
  gasPrice: string
  priorityFee: number
  chains: string[]
  checkInterval: number
  enableSnipers: boolean
  enableAutoBuy: boolean
  enableAlerts: boolean
  webhookUrl?: string
  telegramBotToken?: string
  telegramChatId?: string
}

interface APIKeys {
  coingecko?: string
  dexscreener?: string
  solscan?: string
  gmgn?: string
  twitter?: string
}

const defaultConfig: BotConfig = {
  mode: 'simulation',
  maxInvestment: 100,
  stopLoss: 5,
  maxExposure: 50,
  takeProfit: 15,
  slippageTolerance: 3,
  gasPrice: 'auto',
  priorityFee: 0.001,
  chains: ['solana', 'ethereum'],
  checkInterval: 5,
  enableSnipers: true,
  enableAutoBuy: false,
  enableAlerts: true
}

const mockAPIKeys: APIKeys = {
  coingecko: '',
  dexscreener: '',
  solscan: '',
  gmgn: '',
  twitter: ''
}

const SettingsContent: React.FC = () => {
  const [config, setConfig] = useState<BotConfig>(defaultConfig)
  const [apiKeys, setApiKeys] = useState<APIKeys>(mockAPIKeys)
  const [isLoading, setIsLoading] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')

  useEffect(() => {
    // Cargar configuración desde la API
    loadConfig()
  }, [])

  const loadConfig = async () => {
    try {
      const response = await fetch('/api/config?userId=default')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setConfig({ 
            ...defaultConfig, 
            mode: data.data.mode,
            maxInvestment: data.data.maxInvestment,
            stopLoss: data.data.stopLoss,
            maxExposure: data.data.maxExposure,
            takeProfit: data.data.takeProfit,
            slippageTolerance: data.data.slippageTolerance,
            gasPrice: data.data.gasPrice,
            priorityFee: data.data.priorityFee,
            chains: data.data.chains ? data.data.chains.split(',') : ['solana', 'ethereum'],
            checkInterval: data.data.checkInterval,
            enableSnipers: data.data.enableSnipers,
            enableAutoBuy: data.data.enableAutoBuy,
            enableAlerts: data.data.alertsEnabled,
            webhookUrl: data.data.webhookUrl,
            telegramBotToken: data.data.telegramBotToken,
            telegramChatId: data.data.telegramChatId
          })
          
          // Cargar API keys si existen
          if (data.data.apiKeys) {
            setApiKeys({
              coingecko: data.data.apiKeys.coingecko || '',
              dexscreener: data.data.apiKeys.dexscreener || '',
              solscan: data.data.apiKeys.solscan || '',
              gmgn: data.data.apiKeys.gmgn || '',
              twitter: data.data.apiKeys.twitter || ''
            })
          }
        }
      }
    } catch (error) {
      console.error('Error loading config:', error)
    }
  }

  const saveConfig = async () => {
    setIsLoading(true)
    setSaveStatus('saving')
    
    try {
      const response = await fetch('/api/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: 'default',
          ...config,
          apiKeys: apiKeys // Incluir API keys en el envío
        })
      })
      
      if (response.ok) {
        setSaveStatus('success')
        setTimeout(() => setSaveStatus('idle'), 2000)
      } else {
        setSaveStatus('error')
        setTimeout(() => setSaveStatus('idle'), 2000)
      }
    } catch (error) {
      console.error('Error saving config:', error)
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 2000)
    } finally {
      setIsLoading(false)
    }
  }

  const resetConfig = () => {
    setConfig(defaultConfig)
    setApiKeys(mockAPIKeys)
  }

  const clearApiKeys = () => {
    setApiKeys({
      coingecko: '',
      dexscreener: '',
      solscan: '',
      gmgn: '',
      twitter: ''
    })
  }

  const exportConfig = () => {
    const exportData = {
      config,
      apiKeys,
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
        if (data.config) setConfig(data.config)
        if (data.apiKeys) setApiKeys(data.apiKeys)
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
          <Button variant="outline" onClick={clearApiKeys} className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
            <Key className="w-4 h-4 mr-2" />
            Limpiar API Keys
          </Button>
          <Button variant="outline" onClick={resetConfig} className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
            <RefreshCw className="w-4 h-4 mr-2" />
            Restablecer
          </Button>
        </div>
      </div>

      <Tabs defaultValue="trading" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-slate-800/50 p-1 rounded-xl">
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
                    <Label htmlFor="mode" className="text-slate-300 font-medium">Modo de Operación</Label>
                    <Select value={config.mode} onValueChange={(value: 'simulation' | 'real') => 
                      setConfig({...config, mode: value})
                    }>
                      <SelectTrigger className="input-modern mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simulation">Simulación</SelectItem>
                        <SelectItem value="real">Real</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-400 mt-2">
                      {config.mode === 'simulation' 
                        ? 'No se realizarán operaciones reales' 
                        : '⚠️ Se realizarán operaciones reales con fondos reales'
                      }
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="maxInvestment" className="text-slate-300 font-medium">Inversión Máxima ($)</Label>
                    <Input
                      id="maxInvestment"
                      type="number"
                      value={config.maxInvestment}
                      onChange={(e) => setConfig({...config, maxInvestment: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="takeProfit" className="text-slate-300 font-medium">Take Profit (%)</Label>
                    <Input
                      id="takeProfit"
                      type="number"
                      value={config.takeProfit}
                      onChange={(e) => setConfig({...config, takeProfit: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="slippage" className="text-slate-300 font-medium">Tolerancia al Slippage (%)</Label>
                    <Input
                      id="slippage"
                      type="number"
                      value={config.slippageTolerance}
                      onChange={(e) => setConfig({...config, slippageTolerance: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="gasPrice" className="text-slate-300 font-medium">Precio del Gas</Label>
                    <Select value={config.gasPrice} onValueChange={(value) => 
                      setConfig({...config, gasPrice: value})
                    }>
                      <SelectTrigger className="input-modern mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto">Automático</SelectItem>
                        <SelectItem value="low">Bajo</SelectItem>
                        <SelectItem value="medium">Medio</SelectItem>
                        <SelectItem value="high">Alto</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priorityFee" className="text-slate-300 font-medium">Fee de Prioridad (SOL/ETH)</Label>
                    <Input
                      id="priorityFee"
                      type="number"
                      step="0.0001"
                      value={config.priorityFee}
                      onChange={(e) => setConfig({...config, priorityFee: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>
                </div>
              </div>

              <Separator className="bg-slate-700/50" />

              <div className="space-y-6">
                <h4 className="font-medium text-slate-200">Blockchains Habilitadas</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {['solana', 'ethereum', 'bsc', 'polygon', 'arbitrum', 'avalanche'].map((chain) => (
                    <div key={chain} className="flex items-center space-x-3">
                      <Switch
                        id={chain}
                        checked={config.chains.includes(chain)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setConfig({...config, chains: [...config.chains, chain]})
                          } else {
                            setConfig({...config, chains: config.chains.filter(c => c !== chain)})
                          }
                        }}
                        className="data-[state=checked]:bg-cyan-500"
                      />
                      <Label htmlFor={chain} className="text-slate-300 capitalize">{chain}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="font-medium text-slate-200">Automatización</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">Habilitar Snipers</Label>
                      <p className="text-xs text-slate-400">Copiar trades de snipers</p>
                    </div>
                    <Switch
                      checked={config.enableSnipers}
                      onCheckedChange={(checked) => setConfig({...config, enableSnipers: checked})}
                      className="data-[state=checked]:bg-cyan-500"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">Compra Automática</Label>
                      <p className="text-xs text-slate-400">Comprar tokens automáticamente</p>
                    </div>
                    <Switch
                      checked={config.enableAutoBuy}
                      onCheckedChange={(checked) => setConfig({...config, enableAutoBuy: checked})}
                      className="data-[state=checked]:bg-cyan-500"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">Intervalo de Chequeo</Label>
                      <p className="text-xs text-slate-400">{config.checkInterval} segundos</p>
                    </div>
                    <Select value={config.checkInterval.toString()} onValueChange={(value) => 
                      setConfig({...config, checkInterval: Number(value)})
                    }>
                      <SelectTrigger className="w-20 input-modern">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1s</SelectItem>
                        <SelectItem value="5">5s</SelectItem>
                        <SelectItem value="10">10s</SelectItem>
                        <SelectItem value="30">30s</SelectItem>
                        <SelectItem value="60">1m</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Gestión de Riesgo</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="stopLoss">Stop Loss (%)</Label>
                    <Input
                      id="stopLoss"
                      type="number"
                      value={config.stopLoss}
                      onChange={(e) => setConfig({...config, stopLoss: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Vender automáticamente si pierde más de este porcentaje
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="maxExposure">Exposición Máxima (%)</Label>
                    <Input
                      id="maxExposure"
                      type="number"
                      value={config.maxExposure}
                      onChange={(e) => setConfig({...config, maxExposure: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Máximo porcentaje del capital en riesgo simultáneo
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Resumen de Riesgo</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Pérdida máxima por trade:</span>
                        <span>${(config.maxInvestment * config.stopLoss / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Exposición máxima total:</span>
                        <span>${(config.maxInvestment * config.maxExposure / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Nivel de riesgo:</span>
                        <Badge variant={config.stopLoss < 10 ? "default" : "destructive"}>
                          {config.stopLoss < 10 ? "Conservador" : "Agresivo"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Reglas de Seguridad</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-500" />
                      <span className="font-medium">Liquidez Mínima</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No operar con tokens que tengan menos de $10,000 en liquidez
                    </p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <span className="font-medium">Volumen Mínimo</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Requerir volumen 24h mayor a $50,000 para considerar un token
                    </p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Wallet className="w-4 h-4 text-blue-500" />
                      <span className="font-medium">Distribución de Tokens</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Evitar tokens con más del 20% en una sola wallet
                    </p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <DollarSign className="w-4 h-4 text-red-500" />
                      <span className="font-medium">Edad del Contrato</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No operar con contratos creados en las últimas 24 horas
                    </p>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Key className="w-5 h-5" />
                <span>Claves de API</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Estas claves se utilizan para obtener datos en tiempo real de diferentes servicios. 
                  Mantén tus claves seguras y no las compartas.
                </p>

                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="coingecko" className="text-sm font-medium">CoinGecko API Key</Label>
                      <div className="text-xs text-muted-foreground">
                        {apiKeys.coingecko ? '✅ Configurada' : '❌ No configurada'}
                      </div>
                    </div>
                    <Input
                      id="coingecko"
                      type="password"
                      placeholder="Ingresa tu API key de CoinGecko"
                      value={apiKeys.coingecko}
                      onChange={(e) => setApiKeys({...apiKeys, coingecko: e.target.value})}
                      className="bg-gray-800 border-gray-700"
                    />
                    <p className="text-xs text-muted-foreground">
                      Para datos de precios y mercado. Obtén tu key en: coingecko.com/api
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="dexscreener" className="text-sm font-medium">DEXScreener API Key</Label>
                      <div className="text-xs text-muted-foreground">
                        {apiKeys.dexscreener ? '✅ Configurada' : '❌ No configurada'}
                      </div>
                    </div>
                    <Input
                      id="dexscreener"
                      type="password"
                      placeholder="Ingresa tu API key de DEXScreener"
                      value={apiKeys.dexscreener}
                      onChange={(e) => setApiKeys({...apiKeys, dexscreener: e.target.value})}
                      className="bg-gray-800 border-gray-700"
                    />
                    <p className="text-xs text-muted-foreground">
                      Para datos de DEXs y pares de trading. Opcional pero recomendado.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="solscan" className="text-sm font-medium">Solscan API Key</Label>
                      <div className="text-xs text-muted-foreground">
                        {apiKeys.solscan ? '✅ Configurada' : '❌ No configurada'}
                      </div>
                    </div>
                    <Input
                      id="solscan"
                      type="password"
                      placeholder="Ingresa tu API key de Solscan"
                      value={apiKeys.solscan}
                      onChange={(e) => setApiKeys({...apiKeys, solscan: e.target.value})}
                      className="bg-gray-800 border-gray-700"
                    />
                    <p className="text-xs text-muted-foreground">
                      Para datos on-chain de Solana. Obtén tu key en: pro-api.solscan.io
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="gmgn" className="text-sm font-medium">GMGN API Key</Label>
                      <div className="text-xs text-muted-foreground">
                        {apiKeys.gmgn ? '✅ Configurada' : '❌ No configurada'}
                      </div>
                    </div>
                    <Input
                      id="gmgn"
                      type="password"
                      placeholder="Ingresa tu API key de GMGN"
                      value={apiKeys.gmgn}
                      onChange={(e) => setApiKeys({...apiKeys, gmgn: e.target.value})}
                      className="bg-gray-800 border-gray-700"
                    />
                    <p className="text-xs text-muted-foreground">
                      Para señales de trading y análisis avanzado. Opcional.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="twitter" className="text-sm font-medium">Twitter API Key</Label>
                      <div className="text-xs text-muted-foreground">
                        {apiKeys.twitter ? '✅ Configurada' : '❌ No configurada'}
                      </div>
                    </div>
                    <Input
                      id="twitter"
                      type="password"
                      placeholder="Ingresa tu Bearer Token de Twitter"
                      value={apiKeys.twitter}
                      onChange={(e) => setApiKeys({...apiKeys, twitter: e.target.value})}
                      className="bg-gray-800 border-gray-700"
                    />
                    <p className="text-xs text-muted-foreground">
                      Para análisis de sentimiento social. Requiere Twitter Developer Account.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="w-5 h-5" />
                <span>Configuración de Notificaciones</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Habilitar Notificaciones</Label>
                    <p className="text-xs text-muted-foreground">Recibir alertas y actualizaciones</p>
                  </div>
                  <Switch
                    checked={config.enableAlerts}
                    onCheckedChange={(checked) => setConfig({...config, enableAlerts: checked})}
                  />
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Webhook URL</h4>
                  <Input
                    placeholder="https://hooks.slack.com/services/..."
                    value={config.webhookUrl}
                    onChange={(e) => setConfig({...config, webhookUrl: e.target.value})}
                  />
                  <p className="text-xs text-muted-foreground">
                    Las notificaciones se enviarán a esta URL mediante POST requests
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="telegramToken">Telegram Bot Token</Label>
                    <Input
                      id="telegramToken"
                      type="password"
                      placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                      value={config.telegramBotToken}
                      onChange={(e) => setConfig({...config, telegramBotToken: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="telegramChatId">Telegram Chat ID</Label>
                    <Input
                      id="telegramChatId"
                      placeholder="-1001234567890"
                      value={config.telegramChatId}
                      onChange={(e) => setConfig({...config, telegramChatId: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {saveStatus === 'success' && (
            <Badge variant="default" className="bg-green-500">
              Configuración guardada
            </Badge>
          )}
          {saveStatus === 'error' && (
            <Badge variant="destructive">
              Error al guardar
            </Badge>
          )}
        </div>
        
        <Button 
          onClick={saveConfig} 
          disabled={isLoading}
          className="flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>{isLoading ? 'Guardando...' : 'Guardar Configuración'}</span>
        </Button>
      </div>
    </div>
  )
}

export default SettingsContent;