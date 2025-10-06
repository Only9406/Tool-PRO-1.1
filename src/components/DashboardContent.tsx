"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3, 
  Shield,
  Users,
  Activity,
  Star,
  AlertTriangle,
  CheckCircle
} from "lucide-react"
import { useState } from "react"

interface TokenData {
  id: string
  symbol: string
  name: string
  score: number
  volume24h: number
  liquidity: number
  ownerPercentage: number
  socialBuzz: number
  chain: string
  price: number
  priceChange24h: number
}

const mockTokens: TokenData[] = [
  {
    id: "1",
    symbol: "PEPE",
    name: "Pepe",
    score: 95,
    volume24h: 50000000,
    liquidity: 20000000,
    ownerPercentage: 5.2,
    socialBuzz: 88,
    chain: "Ethereum",
    price: 0.000012,
    priceChange24h: 15.3
  },
  {
    id: "2",
    symbol: "WIF",
    name: "dogwifhat",
    score: 92,
    volume24h: 35000000,
    liquidity: 15000000,
    ownerPercentage: 3.8,
    socialBuzz: 85,
    chain: "Solana",
    price: 0.25,
    priceChange24h: 8.7
  },
  {
    id: "3",
    symbol: "BONK",
    name: "Bonk",
    score: 88,
    volume24h: 28000000,
    liquidity: 12000000,
    ownerPercentage: 4.1,
    socialBuzz: 82,
    chain: "Solana",
    price: 0.000014,
    priceChange24h: -2.1
  },
  {
    id: "4",
    symbol: "SHIB",
    name: "Shiba Inu",
    score: 85,
    volume24h: 22000000,
    liquidity: 10000000,
    ownerPercentage: 6.5,
    socialBuzz: 79,
    chain: "Ethereum",
    price: 0.0000098,
    priceChange24h: 5.4
  },
  {
    id: "5",
    symbol: "FLOKI",
    name: "Floki",
    score: 82,
    volume24h: 18000000,
    liquidity: 8000000,
    ownerPercentage: 7.2,
    socialBuzz: 76,
    chain: "Ethereum",
    price: 0.00015,
    priceChange24h: 12.1
  }
]

const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
  if (num >= 1000) return (num / 1000).toFixed(1) + "K"
  return num.toFixed(2)
}

const formatCurrency = (num: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: num < 1 ? 6 : 2,
    maximumFractionDigits: num < 1 ? 8 : 2
  }).format(num)
}

const DashboardContent: React.FC = () => {
  const [notifications, setNotifications] = useState<string[]>([])

  const handleSimulateTrade = (token: TokenData) => {
    const notification = `✅ Simulación de trade para ${token.symbol} (${token.name}) iniciada. Monto: $100, Stop-loss: -10%, Take-profit: +25%`
    setNotifications(prev => [notification, ...prev.slice(0, 4)]) // Mantener solo las últimas 5 notificaciones
    
    // Hacer scroll automático a las notificaciones
    setTimeout(() => {
      const notificationElement = document.querySelector('.notification-container')
      if (notificationElement) {
        notificationElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    }, 100)
  }

  const handleBuyToken = (token: TokenData) => {
    const notification = `⚠️ Solicitud de compra para ${token.symbol} (${token.name}). Esta es una simulación - en modo real requeriría confirmación adicional.`
    setNotifications(prev => [notification, ...prev.slice(0, 4)])
    
    // Hacer scroll automático a las notificaciones
    setTimeout(() => {
      const notificationElement = document.querySelector('.notification-container')
      if (notificationElement) {
        notificationElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    }, 100)
  }

  const clearNotifications = () => {
    setNotifications([])
  }

  return (
    <div className="space-y-6">
      {/* Notificaciones */}
      {notifications.length > 0 && (
        <Card className="card-modern border-cyan-500/20 bg-slate-900/80 notification-container">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-cyan-400 flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 animate-pulse-glow" />
                Notificaciones ({notifications.length})
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={clearNotifications} className="text-cyan-400 hover:text-cyan-300">
                Limpiar todas
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {notifications.map((notification, index) => (
                <div key={index} className="text-sm text-slate-200 bg-slate-800/60 p-4 rounded-xl border-l-4 border-cyan-500 backdrop-blur-sm">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-cyan-500 rounded-full mt-2 flex-shrink-0 animate-pulse"></div>
                    <div className="flex-1">{notification}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tarjetas de métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="card-modern">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-slate-300">Tokens Monitoreados</CardTitle>
            <Activity className="h-4 w-4 text-cyan-400 animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gradient">247</div>
            <p className="text-xs text-slate-400 mt-1">
              <span className="text-green-400">+12</span> desde la última hora
            </p>
          </CardContent>
        </Card>
        
        <Card className="card-modern">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-slate-300">Volumen 24h</CardTitle>
            <DollarSign className="h-4 w-4 text-cyan-400 animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gradient">$45.2M</div>
            <p className="text-xs text-slate-400 mt-1">
              <span className="text-green-400">+20.1%</span> vs ayer
            </p>
          </CardContent>
        </Card>
        
        <Card className="card-modern">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-slate-300">Trades Simulados</CardTitle>
            <BarChart3 className="h-4 w-4 text-cyan-400 animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gradient">1,234</div>
            <p className="text-xs text-slate-400 mt-1">
              Tasa de éxito: <span className="text-green-400">68.5%</span>
            </p>
          </CardContent>
        </Card>
        
        <Card className="card-modern">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-slate-300">Snipers Activos</CardTitle>
            <Users className="h-4 w-4 text-cyan-400 animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gradient">12</div>
            <p className="text-xs text-slate-400 mt-1">
              <span className="text-green-400">+3</span> esta semana
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Ranking TOP10 */}
      <Card className="card-modern">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <TrendingUp className="h-6 w-6 text-cyan-400 animate-pulse-glow" />
            <span className="text-xl font-semibold text-slate-200">Ranking TOP10 Memecoins</span>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-xs bg-cyan-500/10">
              Actualizado en tiempo real
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700/50">
                  <TableHead className="w-12 text-slate-400 font-medium">#</TableHead>
                  <TableHead className="text-slate-400 font-medium">Token</TableHead>
                  <TableHead className="text-slate-400 font-medium">Puntuación</TableHead>
                  <TableHead className="text-slate-400 font-medium">Volumen 24h</TableHead>
                  <TableHead className="text-slate-400 font-medium">Liquidez</TableHead>
                  <TableHead className="text-slate-400 font-medium">Dueño %</TableHead>
                  <TableHead className="text-slate-400 font-medium">Social</TableHead>
                  <TableHead className="text-slate-400 font-medium">Precio</TableHead>
                  <TableHead className="text-slate-400 font-medium">24h %</TableHead>
                  <TableHead className="text-right text-slate-400 font-medium">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTokens.map((token, index) => (
                  <TableRow key={token.id} className="border-slate-700/30 hover:bg-slate-800/30 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-bold text-gradient">{index + 1}</span>
                        {index < 3 && <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 animate-pulse" />}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-green-500/20 rounded-full flex items-center justify-center border border-cyan-500/30">
                          <span className="text-sm font-bold text-cyan-400">{token.symbol.charAt(0)}</span>
                        </div>
                        <div>
                          <div className="font-semibold text-slate-200">{token.symbol}</div>
                          <div className="text-xs text-slate-500">{token.chain}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Progress value={token.score} className="w-20 h-2 bg-slate-700" />
                        <span className="text-sm font-medium text-slate-300">{token.score}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300 font-medium">${formatNumber(token.volume24h)}</TableCell>
                    <TableCell className="text-slate-300 font-medium">${formatNumber(token.liquidity)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <span className={`font-medium ${token.ownerPercentage > 10 ? "text-red-400" : "text-green-400"}`}>
                          {token.ownerPercentage}%
                        </span>
                        {token.ownerPercentage > 10 && <Shield className="w-3 h-3 text-red-400 animate-pulse" />}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Progress value={token.socialBuzz} className="w-16 h-2 bg-slate-700" />
                        <span className="text-xs text-slate-400">{token.socialBuzz}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300 font-medium">{formatCurrency(token.price)}</TableCell>
                    <TableCell>
                      <div className={`flex items-center space-x-2 font-medium ${
                        token.priceChange24h > 0 ? "text-green-400" : "text-red-400"
                      }`}>
                        {token.priceChange24h > 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        <span>
                          {Math.abs(token.priceChange24h).toFixed(1)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-xs border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300 transition-all"
                          onClick={() => handleSimulateTrade(token)}
                        >
                          Simular
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm" 
                          className="text-xs btn-modern text-slate-900"
                          onClick={() => handleBuyToken(token)}
                        >
                          Comprar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DashboardContent;