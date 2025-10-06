"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  ExternalLink, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  BarChart3,
  Eye
} from 'lucide-react'
import { WalletTrackingEvent, WalletTrackingDetails } from '@/types/logging'

interface WalletTrackingProps {
  className?: string
}

interface WalletPerformance {
  walletAddress: string
  walletName?: string
  totalTrades: number
  successfulTrades: number
  successRate: number
  totalVolume: number
  totalProfitLoss: number
  avgProfitLoss: number
  bestTrade: number
  worstTrade: number
  lastActivity: string
  riskLevel: 'low' | 'medium' | 'high'
  isActive: boolean
}

const mockWalletEvents: WalletTrackingEvent[] = [
  {
    id: '1',
    walletAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
    walletName: 'Whale Master',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    eventType: 'transaction',
    tokenSymbol: 'BONK',
    tokenAddress: 'DezXAZ8c7P32dF2g9fFZR6gSuusqC3g5v6cBQZ1nBkY',
    amount: 50000000,
    price: 0.00001234,
    valueUsd: 617,
    transactionHash: '5x7e8d9c0b1a2f3e4d5c6b7a8f9e0d1c2b3a4f5e6d7c8b9a0f1e2d3c4b5a6',
    blockNumber: 123456789,
    chain: 'solana',
    confidence: 0.95,
    isSuccessful: true,
    message: 'Large BONK purchase detected',
    details: {
      previousBalance: 10000,
      newBalance: 15000,
      tokenPrice: 0.00001234,
      priceChange24h: 15.2,
      volume24h: 50000000,
      liquidity: 1000000,
      marketCap: 500000000,
      holderCount: 50000,
      socialScore: 85,
      riskLevel: 'medium',
      tags: ['whale', 'early_adopter', 'high_volume'],
      relatedTransactions: ['tx1', 'tx2', 'tx3'],
      analysis: {
        sentiment: 'bullish',
        volumeAnomaly: true,
        priceAnomaly: false,
        whaleActivity: true
      }
    }
  },
  {
    id: '2',
    walletAddress: '7xKcXWZ6jZ7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
    walletName: 'Sniper Pro',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    eventType: 'new_position',
    tokenSymbol: 'WIF',
    tokenAddress: 'EKpQZsJuJ8q9C8sL6q2Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
    amount: 1000000,
    price: 0.1234,
    valueUsd: 123400,
    transactionHash: '3x2e1d4c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3',
    blockNumber: 123456788,
    chain: 'solana',
    confidence: 0.88,
    isSuccessful: true,
    message: 'New WIF position opened by sniper',
    details: {
      previousBalance: 50000,
      newBalance: 60000,
      tokenPrice: 0.1234,
      priceChange24h: 23.5,
      volume24h: 10000000,
      liquidity: 5000000,
      marketCap: 100000000,
      holderCount: 100000,
      socialScore: 92,
      riskLevel: 'low',
      tags: ['sniper', 'high_confidence', 'trending'],
      relatedTransactions: ['tx4', 'tx5'],
      analysis: {
        sentiment: 'bullish',
        volumeAnomaly: false,
        priceAnomaly: true,
        whaleActivity: false
      }
    }
  }
]

const mockWalletPerformance: WalletPerformance[] = [
  {
    walletAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
    walletName: 'Whale Master',
    totalTrades: 156,
    successfulTrades: 142,
    successRate: 91.0,
    totalVolume: 2450000,
    totalProfitLoss: 185000,
    avgProfitLoss: 1185.90,
    bestTrade: 15000,
    worstTrade: -2500,
    lastActivity: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    riskLevel: 'medium',
    isActive: true
  },
  {
    walletAddress: '7xKcXWZ6jZ7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2',
    walletName: 'Sniper Pro',
    totalTrades: 89,
    successfulTrades: 78,
    successRate: 87.6,
    totalVolume: 1250000,
    totalProfitLoss: 98000,
    avgProfitLoss: 1101.12,
    bestTrade: 8500,
    worstTrade: -1800,
    lastActivity: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    riskLevel: 'low',
    isActive: true
  }
]

function WalletEventCard({ event }: { event: WalletTrackingEvent }) {
  const [showDetails, setShowDetails] = useState(false)

  const getExplorerUrl = (type: 'tx' | 'wallet' | 'token', address: string) => {
    const base = 'https://solscan.io'
    return `${base}/${type}/${address}`
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'high': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'bg-green-100 text-green-800'
      case 'bearish': return 'bg-red-100 text-red-800'
      case 'neutral': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {event.isSuccessful ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
            )}
            <div>
              <CardTitle className="text-lg">{event.walletName || event.walletAddress}</CardTitle>
              <CardDescription>
                {event.eventType} - {event.tokenSymbol} - {new Date(event.timestamp).toLocaleString()}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={getRiskColor(event.details.riskLevel)}>
              {event.details.riskLevel.toUpperCase()}
            </Badge>
            <Badge variant="outline">{event.chain.toUpperCase()}</Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Cantidad</p>
            <p className="font-medium">{event.amount?.toLocaleString()} {event.tokenSymbol}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Precio</p>
            <p className="font-medium">${event.price?.toFixed(8)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Valor USD</p>
            <p className="font-medium">${event.valueUsd?.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Confianza</p>
            <p className="font-medium">{(event.confidence * 100).toFixed(1)}%</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-2" />
                Ver Detalles
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Detalles de la Operación</DialogTitle>
                <DialogDescription>
                  {event.eventType} de {event.walletName || event.walletAddress}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Información Principal */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Información de la Wallet</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Dirección:</span> {event.walletAddress}</p>
                      <p><span className="font-medium">Nombre:</span> {event.walletName || 'N/A'}</p>
                      <p><span className="font-medium">Chain:</span> {event.chain.toUpperCase()}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Información del Token</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Símbolo:</span> {event.tokenSymbol}</p>
                      <p><span className="font-medium">Dirección:</span> {event.tokenAddress}</p>
                      <p><span className="font-medium">Precio:</span> ${event.price?.toFixed(8)}</p>
                    </div>
                  </div>
                </div>

                {/* Métricas de Mercado */}
                <div>
                  <h4 className="font-medium mb-2">Métricas de Mercado</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Precio 24h</p>
                      <p className={event.details.priceChange24h && event.details.priceChange24h > 0 ? 'text-green-600' : 'text-red-600'}>
                        {event.details.priceChange24h?.toFixed(2)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Volumen 24h</p>
                      <p>${(event.details.volume24h || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Liquidez</p>
                      <p>${(event.details.liquidity || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Market Cap</p>
                      <p>${(event.details.marketCap || 0).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Análisis */}
                <div>
                  <h4 className="font-medium mb-2">Análisis</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Sentimiento</p>
                      <Badge className={getSentimentColor(event.details.analysis.sentiment)}>
                        {event.details.analysis.sentiment.toUpperCase()}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Actividad de Ballenas</p>
                      <Badge variant={event.details.analysis.whaleActivity ? 'default' : 'secondary'}>
                        {event.details.analysis.whaleActivity ? 'Detectada' : 'No detectada'}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Anomalía de Volumen</p>
                      <Badge variant={event.details.analysis.volumeAnomaly ? 'destructive' : 'secondary'}>
                        {event.details.analysis.volumeAnomaly ? 'Sí' : 'No'}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Anomalía de Precio</p>
                      <Badge variant={event.details.analysis.priceAnomaly ? 'destructive' : 'secondary'}>
                        {event.details.analysis.priceAnomaly ? 'Sí' : 'No'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Enlaces */}
                <div>
                  <h4 className="font-medium mb-2">Enlaces de Verificación</h4>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(getExplorerUrl('tx', event.transactionHash!), '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Ver Transacción
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(getExplorerUrl('wallet', event.walletAddress), '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Ver Wallet
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(getExplorerUrl('token', event.tokenAddress!), '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Ver Token
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`https://dexscreener.com/${event.chain}/${event.tokenAddress}`, '_blank')}
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Ver en DexScreener
                    </Button>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <h4 className="font-medium mb-2">Etiquetas</h4>
                  <div className="flex flex-wrap gap-2">
                    {event.details.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(getExplorerUrl('tx', event.transactionHash!), '_blank')}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Ver Transacción
          </Button>
        </div>

        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Activity className="h-4 w-4 mr-1" />
            <span>Confianza: {(event.confidence * 100).toFixed(1)}%</span>
          </div>
          <div className="flex items-center">
            <Target className="h-4 w-4 mr-1" />
            <span>Riesgo: {event.details.riskLevel}</span>
          </div>
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>Hace {Math.floor((Date.now() - new Date(event.timestamp).getTime()) / 60000)} min</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const AdvancedWalletTracking: React.FC<WalletTrackingProps> = ({ className }: WalletTrackingProps) => {
  const [events] = useState<WalletTrackingEvent[]>(mockWalletEvents)
  const [performance] = useState<WalletPerformance[]>(mockWalletPerformance)
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null)

  const getWalletEvents = (walletAddress: string) => {
    return events.filter(event => event.walletAddress === walletAddress)
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600'
      case 'medium': return 'text-yellow-600'
      case 'high': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <Tabs defaultValue="performance" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="performance">Rendimiento de Wallets</TabsTrigger>
          <TabsTrigger value="events">Eventos Recientes</TabsTrigger>
        </TabsList>
        
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rendimiento General de Wallets Seguidas</CardTitle>
              <CardDescription>
                Estadísticas detalladas del rendimiento de cada wallet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Wallet</TableHead>
                    <TableHead>Operaciones</TableHead>
                    <TableHead>Tasa Éxito</TableHead>
                    <TableHead>Volumen Total</TableHead>
                    <TableHead>P&L Total</TableHead>
                    <TableHead>P&L Promedio</TableHead>
                    <TableHead>Riesgo</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {performance.map((wallet) => (
                    <TableRow key={wallet.walletAddress}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{wallet.walletName}</p>
                          <p className="text-sm text-muted-foreground">
                            {wallet.walletAddress.slice(0, 6)}...{wallet.walletAddress.slice(-4)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{wallet.totalTrades}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <span className={wallet.successRate > 85 ? 'text-green-600' : wallet.successRate > 70 ? 'text-yellow-600' : 'text-red-600'}>
                            {wallet.successRate.toFixed(1)}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>${wallet.totalVolume.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {wallet.totalProfitLoss >= 0 ? (
                            <TrendingUp className="h-4 w-4 mr-1 text-green-600" />
                          ) : (
                            <TrendingDown className="h-4 w-4 mr-1 text-red-600" />
                          )}
                          <span className={wallet.totalProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}>
                            ${wallet.totalProfitLoss.toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>${wallet.avgProfitLoss.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge className={getRiskColor(wallet.riskLevel)}>
                          {wallet.riskLevel.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedWallet(wallet.walletAddress)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Eventos de Wallet en Tiempo Real</CardTitle>
              <CardDescription>
                Seguimiento detallado de operaciones y actividades de wallets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                {events.length > 0 ? (
                  <div className="space-y-4">
                    {events.map((event) => (
                      <WalletEventCard key={event.id} event={event} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No hay eventos recientes</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AdvancedWalletTracking;