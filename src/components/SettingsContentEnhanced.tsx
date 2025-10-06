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
import { useToast } from "@/hooks/use-toast"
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
  Globe
} from "lucide-react"
import { useUIState, useBotStatus, useBotConfig, syncWithDatabase } from "@/stores/hooks"
import { t, getCurrentLanguage, setLanguage, Language } from "@/i18n"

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

export const SettingsContentEnhanced: React.FC = () => {
  const { toast } = useToast()
  const { language, setLanguage: setStoreLanguage } = useUIState()
  const { config, updateConfig } = useBotConfig()
  const [botConfig, setBotConfig] = useState<BotConfig>(defaultConfig)
  const [apiKeys, setApiKeys] = useState<APIKeys>(mockAPIKeys)
  const [isLoading, setIsLoading] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')
  const [currentLanguage, setCurrentLanguage] = useState<Language>(getCurrentLanguage())

  useEffect(() => {
    // Sincronizar idioma del store con el estado local
    setCurrentLanguage(language)
  }, [language])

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
          const newConfig = { 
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
          }
          
          setBotConfig(newConfig)
          
          // Sincronizar con el store de Zustand usando el nuevo método
          syncWithDatabase(data.data)
          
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
      toast({
        title: t(currentLanguage, "general.error"),
        description: "No se pudo cargar la configuración",
        variant: "destructive"
      })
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
          ...botConfig,
          apiKeys: apiKeys // Incluir API keys en el envío
        })
      })
      
      if (response.ok) {
        setSaveStatus('success')
        
        // Sincronizar con el store de Zustand usando el nuevo método
        syncWithDatabase(botConfig)
        
        toast({
          title: t(currentLanguage, "settings.saved"),
          description: "La configuración se guardó correctamente",
        })
        
        setTimeout(() => setSaveStatus('idle'), 2000)
      } else {
        setSaveStatus('error')
        toast({
          title: t(currentLanguage, "settings.error"),
          description: "No se pudo guardar la configuración",
          variant: "destructive"
        })
        setTimeout(() => setSaveStatus('idle'), 2000)
      }
    } catch (error) {
      console.error('Error saving config:', error)
      setSaveStatus('error')
      toast({
        title: t(currentLanguage, "settings.error"),
        description: "Error de conexión al guardar",
        variant: "destructive"
      })
      setTimeout(() => setSaveStatus('idle'), 2000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLanguageChange = (newLanguage: Language) => {
    setCurrentLanguage(newLanguage)
    setStoreLanguage(newLanguage)
    setLanguage(newLanguage)
  }

  const resetConfig = () => {
    setBotConfig(defaultConfig)
    setApiKeys(mockAPIKeys)
    toast({
      title: "Configuración restablecida",
      description: "Se han restablecido los valores por defecto"
    })
  }

  const clearApiKeys = () => {
    setApiKeys({
      coingecko: '',
      dexscreener: '',
      solscan: '',
      gmgn: '',
      twitter: ''
    })
    toast({
      title: "API Keys limpiadas",
      description: "Se han eliminado todas las API Keys"
    })
  }

  const exportConfig = () => {
    const exportData = {
      config: botConfig,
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
        if (data.config) {
          setBotConfig(data.config)
          syncWithDatabase(data.config)
        }
        if (data.apiKeys) setApiKeys(data.apiKeys)
        
        toast({
          title: "Configuración importada",
          description: "La configuración se importó correctamente"
        })
      } catch (error) {
        console.error('Error importing config:', error)
        toast({
          title: "Error de importación",
          description: "El archivo de configuración no es válido",
          variant: "destructive"
        })
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gradient">{t(currentLanguage, "settings.title")}</h2>
          <p className="text-slate-400 mt-2">{t(currentLanguage, "settings.subtitle")}</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={exportConfig} className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
            <Download className="w-4 h-4 mr-2" />
            {t(currentLanguage, "settings.export")}
          </Button>
          <Label htmlFor="import-config" className="cursor-pointer">
            <Button variant="outline" asChild className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
              <span>
                <Upload className="w-4 h-4 mr-2" />
                {t(currentLanguage, "settings.import")}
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
            {t(currentLanguage, "settings.clear-api-keys")}
          </Button>
          <Button variant="outline" onClick={resetConfig} className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
            <RefreshCw className="w-4 h-4 mr-2" />
            {t(currentLanguage, "settings.reset")}
          </Button>
          <Button 
            onClick={saveConfig} 
            disabled={isLoading}
            className="bg-cyan-500 hover:bg-cyan-600 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? t(currentLanguage, "settings.saving") : t(currentLanguage, "settings.save")}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="trading" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-slate-800/50 p-1 rounded-xl">
          <TabsTrigger value="trading" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <BarChart3 className="w-4 h-4" />
            <span>{t(currentLanguage, "settings.trading")}</span>
          </TabsTrigger>
          <TabsTrigger value="risk" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Shield className="w-4 h-4" />
            <span>{t(currentLanguage, "settings.risk")}</span>
          </TabsTrigger>
          <TabsTrigger value="api" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Key className="w-4 h-4" />
            <span>{t(currentLanguage, "settings.api-keys")}</span>
          </TabsTrigger>
          <TabsTrigger value="language" className="flex items-center space-x-2 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Globe className="w-4 h-4" />
            <span>Idioma</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trading">
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <BarChart3 className="w-6 h-6 text-cyan-400" />
                <span className="text-xl font-semibold text-slate-200">{t(currentLanguage, "settings.trading")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="mode" className="text-slate-300 font-medium">{t(currentLanguage, "settings.operation-mode")}</Label>
                    <Select value={botConfig.mode} onValueChange={(value: 'simulation' | 'real') => 
                      setBotConfig({...botConfig, mode: value})
                    }>
                      <SelectTrigger className="input-modern mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simulation">{t(currentLanguage, "settings.simulation")}</SelectItem>
                        <SelectItem value="real">{t(currentLanguage, "settings.real")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-400 mt-2">
                      {botConfig.mode === 'simulation' 
                        ? t(currentLanguage, "settings.simulation-desc") 
                        : t(currentLanguage, "settings.real-desc")
                      }
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="maxInvestment" className="text-slate-300 font-medium">{t(currentLanguage, "settings.max-investment")}</Label>
                    <Input
                      id="maxInvestment"
                      type="number"
                      value={botConfig.maxInvestment}
                      onChange={(e) => setBotConfig({...botConfig, maxInvestment: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="takeProfit" className="text-slate-300 font-medium">{t(currentLanguage, "settings.take-profit")}</Label>
                    <Input
                      id="takeProfit"
                      type="number"
                      value={botConfig.takeProfit}
                      onChange={(e) => setBotConfig({...botConfig, takeProfit: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="slippage" className="text-slate-300 font-medium">{t(currentLanguage, "settings.slippage-tolerance")}</Label>
                    <Input
                      id="slippage"
                      type="number"
                      value={botConfig.slippageTolerance}
                      onChange={(e) => setBotConfig({...botConfig, slippageTolerance: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="gasPrice" className="text-slate-300 font-medium">{t(currentLanguage, "settings.gas-price")}</Label>
                    <Select value={botConfig.gasPrice} onValueChange={(value) => 
                      setBotConfig({...botConfig, gasPrice: value})
                    }>
                      <SelectTrigger className="input-modern mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto">{t(currentLanguage, "settings.auto")}</SelectItem>
                        <SelectItem value="low">{t(currentLanguage, "settings.low")}</SelectItem>
                        <SelectItem value="medium">{t(currentLanguage, "settings.medium")}</SelectItem>
                        <SelectItem value="high">{t(currentLanguage, "settings.high")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priorityFee" className="text-slate-300 font-medium">{t(currentLanguage, "settings.priority-fee")}</Label>
                    <Input
                      id="priorityFee"
                      type="number"
                      step="0.0001"
                      value={botConfig.priorityFee}
                      onChange={(e) => setBotConfig({...botConfig, priorityFee: Number(e.target.value)})}
                      className="input-modern mt-2"
                    />
                  </div>
                </div>
              </div>

              <Separator className="bg-slate-700/50" />

              <div className="space-y-6">
                <h4 className="font-medium text-slate-200">{t(currentLanguage, "settings.blockchains-enabled")}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {['solana', 'ethereum', 'bsc', 'polygon', 'arbitrum', 'avalanche'].map((chain) => (
                    <div key={chain} className="flex items-center space-x-3">
                      <Switch
                        id={chain}
                        checked={botConfig.chains.includes(chain)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setBotConfig({...botConfig, chains: [...botConfig.chains, chain]})
                          } else {
                            setBotConfig({...botConfig, chains: botConfig.chains.filter(c => c !== chain)})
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
                <h4 className="font-medium text-slate-200">{t(currentLanguage, "settings.automation")}</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">{t(currentLanguage, "settings.enable-snipers")}</Label>
                      <p className="text-xs text-slate-400">{t(currentLanguage, "settings.enable-snipers-desc")}</p>
                    </div>
                    <Switch
                      checked={botConfig.enableSnipers}
                      onCheckedChange={(checked) => setBotConfig({...botConfig, enableSnipers: checked})}
                      className="data-[state=checked]:bg-cyan-500"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">{t(currentLanguage, "settings.auto-buy")}</Label>
                      <p className="text-xs text-slate-400">{t(currentLanguage, "settings.auto-buy-desc")}</p>
                    </div>
                    <Switch
                      checked={botConfig.enableAutoBuy}
                      onCheckedChange={(checked) => setBotConfig({...botConfig, enableAutoBuy: checked})}
                      className="data-[state=checked]:bg-cyan-500"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                    <div className="space-y-1">
                      <Label className="text-slate-300">{t(currentLanguage, "settings.check-interval")}</Label>
                      <p className="text-xs text-slate-400">{botConfig.checkInterval} segundos</p>
                    </div>
                    <Select value={botConfig.checkInterval.toString()} onValueChange={(value) => 
                      setBotConfig({...botConfig, checkInterval: Number(value)})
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
                <span>{t(currentLanguage, "settings.risk-management")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="stopLoss">{t(currentLanguage, "settings.stop-loss")}</Label>
                    <Input
                      id="stopLoss"
                      type="number"
                      value={botConfig.stopLoss}
                      onChange={(e) => setBotConfig({...botConfig, stopLoss: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {t(currentLanguage, "settings.stop-loss-desc")}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="maxExposure">{t(currentLanguage, "settings.max-exposure")}</Label>
                    <Input
                      id="maxExposure"
                      type="number"
                      value={botConfig.maxExposure}
                      onChange={(e) => setBotConfig({...botConfig, maxExposure: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {t(currentLanguage, "settings.max-exposure-desc")}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">{t(currentLanguage, "settings.risk-summary")}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>{t(currentLanguage, "settings.max-loss-per-trade")}:</span>
                        <span>${(botConfig.maxInvestment * botConfig.stopLoss / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t(currentLanguage, "settings.total-max-exposure")}:</span>
                        <span>${(botConfig.maxInvestment * botConfig.maxExposure / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t(currentLanguage, "settings.risk-level")}:</span>
                        <Badge variant={botConfig.stopLoss < 10 ? "default" : "destructive"}>
                          {botConfig.stopLoss < 10 ? t(currentLanguage, "settings.conservative") : t(currentLanguage, "settings.aggressive")}
                        </Badge>
                      </div>
                    </div>
                  </div>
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
                <span>{t(currentLanguage, "settings.api-keys-title")}</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">{t(currentLanguage, "settings.api-keys-desc")}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(apiKeys).map(([service, key]) => (
                  <div key={service} className="space-y-2">
                    <Label htmlFor={service} className="font-medium">
                      {t(currentLanguage, `settings.${service}` as any)}
                    </Label>
                    <Input
                      id={service}
                      type="password"
                      value={key}
                      onChange={(e) => setApiKeys({...apiKeys, [service]: e.target.value})}
                      placeholder={t(currentLanguage, "settings.enter-key")}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="w-5 h-5" />
                <span>{t(currentLanguage, "settings.notifications-title")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">{t(currentLanguage, "settings.enable-alerts")}</Label>
                    <p className="text-sm text-muted-foreground">Recibir notificaciones de eventos importantes</p>
                  </div>
                  <Switch
                    checked={botConfig.enableAlerts}
                    onCheckedChange={(checked) => setBotConfig({...botConfig, enableAlerts: checked})}
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="webhookUrl">{t(currentLanguage, "settings.webhook-url")}</Label>
                    <Input
                      id="webhookUrl"
                      value={botConfig.webhookUrl || ''}
                      onChange={(e) => setBotConfig({...botConfig, webhookUrl: e.target.value})}
                      placeholder="https://hooks.slack.com/..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="telegramBotToken">{t(currentLanguage, "settings.telegram-bot-token")}</Label>
                      <Input
                        id="telegramBotToken"
                        type="password"
                        value={botConfig.telegramBotToken || ''}
                        onChange={(e) => setBotConfig({...botConfig, telegramBotToken: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="telegramChatId">{t(currentLanguage, "settings.telegram-chat-id")}</Label>
                      <Input
                        id="telegramChatId"
                        value={botConfig.telegramChatId || ''}
                        onChange={(e) => setBotConfig({...botConfig, telegramChatId: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="language">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="w-5 h-5" />
                <span>Configuración de Idioma</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">Selecciona el idioma de la interfaz</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div 
                    className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                      currentLanguage === 'es' 
                        ? 'border-cyan-500 bg-cyan-500/10' 
                        : 'border-slate-700 hover:border-slate-600'
                    }`}
                    onClick={() => handleLanguageChange('es')}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">ES</span>
                      </div>
                      <div>
                        <h3 className="font-medium">Español</h3>
                        <p className="text-sm text-muted-foreground">Idioma español</p>
                      </div>
                    </div>
                  </div>

                  <div 
                    className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                      currentLanguage === 'en' 
                        ? 'border-cyan-500 bg-cyan-500/10' 
                        : 'border-slate-700 hover:border-slate-600'
                    }`}
                    onClick={() => handleLanguageChange('en')}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">EN</span>
                      </div>
                      <div>
                        <h3 className="font-medium">English</h3>
                        <p className="text-sm text-muted-foreground">English language</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-800/40 rounded-lg">
                  <p className="text-sm text-slate-400">
                    <strong>Nota:</strong> Al cambiar el idioma, la interfaz se recargará automáticamente para aplicar todos los cambios.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}