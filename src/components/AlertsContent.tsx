"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Bell, 
  Settings, 
  Check, 
  X, 
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Mail,
  MessageSquare,
  Smartphone,
  ExternalLink
} from "lucide-react"

interface Alert {
  id: string
  type: 'price' | 'volume' | 'liquidity' | 'social' | 'system'
  severity: 'low' | 'medium' | 'high' | 'critical'
  title: string
  message: string
  tokenSymbol?: string
  timestamp: string
  isRead: boolean
  actionUrl?: string
}

interface NotificationSettings {
  email: boolean
  browser: boolean
  telegram: boolean
  discord: boolean
  priceAlerts: boolean
  volumeAlerts: boolean
  liquidityAlerts: boolean
  socialAlerts: boolean
  systemAlerts: boolean
}

const mockAlerts: Alert[] = [
  {
    id: "1",
    type: "price",
    severity: "high",
    title: "PEPE precio +15%",
    message: "PEPE ha aumentado un 15% en la última hora, superando el umbral de alerta",
    tokenSymbol: "PEPE",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    isRead: false,
    actionUrl: "/dashboard"
  },
  {
    id: "2",
    type: "volume",
    severity: "medium",
    title: "Volumen inusual en WIF",
    message: "WIF tiene un volumen 24h 3x superior al promedio de los últimos 7 días",
    tokenSymbol: "WIF",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isRead: false,
    actionUrl: "/dashboard"
  },
  {
    id: "3",
    type: "liquidity",
    severity: "critical",
    title: "Liquidez baja en XYZ",
    message: "Token XYZ tiene menos de $10,000 en liquidez, alto riesgo de rug pull",
    tokenSymbol: "XYZ",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isRead: true,
    actionUrl: "/dashboard"
  },
  {
    id: "4",
    type: "social",
    severity: "medium",
    title: "Actividad social en BONK",
    message: "BONK tiene 500+ menciones en Twitter en la última hora, tendencia alcista",
    tokenSymbol: "BONK",
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isRead: true,
    actionUrl: "/dashboard"
  },
  {
    id: "5",
    type: "system",
    severity: "low",
    title: "Bot reiniciado",
    message: "CryptoBot Pro se ha reiniciado correctamente después de una actualización",
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    isRead: true
  }
]

const AlertsContent: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const [settings, setSettings] = useState<NotificationSettings>({
    email: true,
    browser: true,
    telegram: false,
    discord: false,
    priceAlerts: true,
    volumeAlerts: true,
    liquidityAlerts: true,
    socialAlerts: false,
    systemAlerts: true
  })

  const unreadCount = alerts.filter(alert => !alert.isRead).length

  const markAsRead = (id: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, isRead: true } : alert
    ))
  }

  const markAllAsRead = () => {
    setAlerts(alerts.map(alert => ({ ...alert, isRead: true })))
  }

  const deleteAlert = (id: string) => {
    setAlerts(alerts.filter(alert => alert.id !== id))
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500'
      case 'high':
        return 'bg-orange-500'
      case 'medium':
        return 'bg-yellow-500'
      case 'low':
        return 'bg-blue-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'price':
        return <DollarSign className="w-4 h-4" />
      case 'volume':
        return <Activity className="w-4 h-4" />
      case 'liquidity':
        return <AlertTriangle className="w-4 h-4" />
      case 'social':
        return <MessageSquare className="w-4 h-4" />
      case 'system':
        return <Settings className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    
    if (diffMins < 60) {
      return `hace ${diffMins} min`
    } else if (diffHours < 24) {
      return `hace ${diffHours} h`
    } else {
      return date.toLocaleDateString('es-ES')
    }
  }

  return (
    <div className="space-y-6">
      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Totales</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length}</div>
            <p className="text-xs text-muted-foreground">
              Últimas 24 horas
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">No Leídas</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">
              Requerir atención
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Críticas</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {alerts.filter(a => a.severity === 'critical').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Acción inmediata
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notificaciones</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.values(settings).filter(Boolean).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Activas
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de alertas */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Alertas Recientes</h2>
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                Marcar todas como leídas
              </Button>
            )}
          </div>
          
          <ScrollArea className="h-[600px]">
            <div className="space-y-3">
              {alerts.map((alert) => (
                <Card 
                  key={alert.id} 
                  className={`transition-all ${!alert.isRead ? 'border-orange-500/50 bg-orange-500/5' : ''}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${getSeverityColor(alert.severity)}`} />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(alert.type)}
                            <span className="font-medium">{alert.title}</span>
                            {alert.tokenSymbol && (
                              <Badge variant="outline">{alert.tokenSymbol}</Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-muted-foreground">
                              {formatTimestamp(alert.timestamp)}
                            </span>
                            {!alert.isRead && (
                              <div className="w-2 h-2 bg-orange-500 rounded-full" />
                            )}
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground">{alert.message}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}
                              className="text-xs"
                            >
                              {alert.severity.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {alert.type.toUpperCase()}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            {alert.actionUrl && (
                              <Button variant="ghost" size="sm" asChild>
                                <a href={alert.actionUrl}>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </Button>
                            )}
                            {!alert.isRead && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => markAsRead(alert.id)}
                              >
                                <Check className="w-3 h-3" />
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => deleteAlert(alert.id)}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Panel de configuración */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>Configuración de Alertas</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Canales de Notificación</h4>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4" />
                      <Label htmlFor="email">Email</Label>
                    </div>
                    <Switch
                      id="email"
                      checked={settings.email}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, email: checked})
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Smartphone className="w-4 h-4" />
                      <Label htmlFor="browser">Notificaciones del Navegador</Label>
                    </div>
                    <Switch
                      id="browser"
                      checked={settings.browser}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, browser: checked})
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="w-4 h-4" />
                      <Label htmlFor="telegram">Telegram</Label>
                    </div>
                    <Switch
                      id="telegram"
                      checked={settings.telegram}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, telegram: checked})
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4" />
                      <Label htmlFor="discord">Discord</Label>
                    </div>
                    <Switch
                      id="discord"
                      checked={settings.discord}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, discord: checked})
                      }
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-medium">Tipos de Alertas</h4>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4" />
                      <Label htmlFor="price">Alertas de Precio</Label>
                    </div>
                    <Switch
                      id="price"
                      checked={settings.priceAlerts}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, priceAlerts: checked})
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4" />
                      <Label htmlFor="volume">Alertas de Volumen</Label>
                    </div>
                    <Switch
                      id="volume"
                      checked={settings.volumeAlerts}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, volumeAlerts: checked})
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4" />
                      <Label htmlFor="liquidity">Alertas de Liquidez</Label>
                    </div>
                    <Switch
                      id="liquidity"
                      checked={settings.liquidityAlerts}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, liquidityAlerts: checked})
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4" />
                      <Label htmlFor="social">Alertas Sociales</Label>
                    </div>
                    <Switch
                      id="social"
                      checked={settings.socialAlerts}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, socialAlerts: checked})
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Settings className="w-4 h-4" />
                      <Label htmlFor="system">Alertas del Sistema</Label>
                    </div>
                    <Switch
                      id="system"
                      checked={settings.systemAlerts}
                      onCheckedChange={(checked) => 
                        setSettings({...settings, systemAlerts: checked})
                      }
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="webhook">Webhook URL (opcional)</Label>
                <Input
                  id="webhook"
                  placeholder="https://hooks.slack.com/..."
                  type="url"
                />
              </div>
              
              <Button className="w-full">
                Guardar Configuración
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default AlertsContent;