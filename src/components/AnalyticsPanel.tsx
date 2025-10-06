"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select-safe'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity, 
  BarChart3, 
  PieChart,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Zap,
  Download
} from 'lucide-react'
import { ReportEvent, ReportMetrics } from '@/types/logging'

interface AnalyticsPanelProps {
  className?: string
}

interface ChartData {
  name: string
  value: number
  change?: number
  color?: string
}

interface TimeSeriesData {
  timestamp: string
  value: number
  label: string
}

// Datos mock para demostración
const mockReportMetrics: ReportMetrics = {
  totalTrades: 342,
  successfulTrades: 298,
  failedTrades: 44,
  winRate: 87.1,
  totalVolume: 2840000,
  totalProfitLoss: 156000,
  averageProfitLoss: 456.14,
  maxProfit: 8500,
  maxLoss: -2800,
  sharpeRatio: 2.34,
  maxDrawdown: -12.5,
  bestToken: 'WIF',
  worstToken: 'BONK'
}

const mockChartData: ChartData[] = [
  { name: 'WIF', value: 85000, change: 15.2, color: '#10B981' },
  { name: 'BONK', value: 67000, change: -8.5, color: '#EF4444' },
  { name: 'JTO', value: 45000, change: 22.1, color: '#3B82F6' },
  { name: 'PYTH', value: 38000, change: 5.8, color: '#F59E0B' },
  { name: 'RNDR', value: 21000, change: -3.2, color: '#8B5CF6' }
]

const mockTimeSeriesData: TimeSeriesData[] = [
  { timestamp: '2024-01-01', value: 1000, label: 'Ene' },
  { timestamp: '2024-02-01', value: 1200, label: 'Feb' },
  { timestamp: '2024-03-01', value: 1100, label: 'Mar' },
  { timestamp: '2024-04-01', value: 1400, label: 'Abr' },
  { timestamp: '2024-05-01', value: 1600, label: 'May' },
  { timestamp: '2024-06-01', value: 1800, label: 'Jun' }
]

function MetricCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  format = 'number', 
  color = 'text-blue-600' 
}: {
  title: string
  value: number | string
  change?: number
  icon: any
  format?: 'number' | 'currency' | 'percentage'
  color?: string
}) {
  const formatValue = (val: number | string) => {
    if (typeof val === 'string') return val
    
    switch (format) {
      case 'currency':
        return `$${val.toLocaleString()}`
      case 'percentage':
        return `${val.toFixed(1)}%`
      default:
        return val.toLocaleString()
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatValue(value)}</div>
        {change !== undefined && (
          <p className="text-xs text-muted-foreground">
            {change > 0 ? (
              <span className="text-green-600">+{change.toFixed(1)}%</span>
            ) : (
              <span className="text-red-600">{change.toFixed(1)}%</span>
            )}{' '}
            desde el último período
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function SimpleChart({ data, type = 'bar' }: { data: ChartData[]; type?: 'bar' | 'pie' }) {
  const maxValue = Math.max(...data.map(d => d.value))
  
  return (
    <div className="space-y-4">
      {type === 'bar' ? (
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span className="font-medium">${item.value.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${(item.value / maxValue) * 100}%`,
                    backgroundColor: item.color || '#3B82F6'
                  }}
                />
              </div>
              {item.change !== undefined && (
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Cambio:</span>
                  <span className={item.change > 0 ? 'text-green-600' : 'text-red-600'}>
                    {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {data.map((item, index) => (
            <div key={index} className="text-center">
              <div
                className="w-16 h-16 rounded-full mx-auto mb-2 flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: item.color || '#3B82F6' }}
              >
                {((item.value / data.reduce((sum, d) => sum + d.value, 0)) * 100).toFixed(0)}%
              </div>
              <p className="text-sm font-medium">{item.name}</p>
              <p className="text-xs text-muted-foreground">${item.value.toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function TimeSeriesChart({ data }: { data: TimeSeriesData[] }) {
  const maxValue = Math.max(...data.map(d => d.value))
  const minValue = Math.min(...data.map(d => d.value))
  const range = maxValue - minValue
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Max: ${maxValue.toLocaleString()}</span>
        <span>Min: ${minValue.toLocaleString()}</span>
      </div>
      
      <div className="relative h-40">
        {/* Línea del gráfico */}
        <div className="absolute inset-0 flex items-end justify-between">
          {data.map((point, index) => {
            const height = ((point.value - minValue) / range) * 100
            return (
              <div key={index} className="flex flex-col items-center flex-1">
                <div
                  className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                  style={{ height: `${height}%` }}
                />
                <span className="text-xs mt-2">{point.label}</span>
              </div>
            )
          })}
        </div>
        
        {/* Línea de tendencia */}
        <div className="absolute inset-0 flex items-end">
          <div
            className="w-full h-0.5 bg-gray-300"
            style={{
              transform: `rotate(${data.length > 1 ? (data[data.length - 1].value - data[0].value) / data[0].value * 10 : 0}deg)`,
              transformOrigin: 'left center'
            }}
          />
        </div>
      </div>
    </div>
  )
}

const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ className }: AnalyticsPanelProps) => {
  const [metrics] = useState<ReportMetrics>(mockReportMetrics)
  const [timeRange, setTimeRange] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('profit')

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Operaciones Totales"
          value={metrics.totalTrades}
          change={5.2}
          icon={Activity}
          color="text-blue-600"
        />
        <MetricCard
          title="Tasa de Éxito"
          value={metrics.winRate}
          change={2.1}
          icon={CheckCircle}
          format="percentage"
          color="text-green-600"
        />
        <MetricCard
          title="Volumen Total"
          value={metrics.totalVolume}
          change={12.8}
          icon={DollarSign}
          format="currency"
          color="text-purple-600"
        />
        <MetricCard
          title="P&L Total"
          value={metrics.totalProfitLoss}
          change={8.5}
          icon={TrendingUp}
          format="currency"
          color={metrics.totalProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}
        />
      </div>

      {/* Métricas Avanzadas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="P&L Promedio"
          value={metrics.averageProfitLoss}
          icon={BarChart3}
          format="currency"
          color="text-orange-600"
        />
        <MetricCard
          title="Máxima Ganancia"
          value={metrics.maxProfit}
          icon={TrendingUp}
          format="currency"
          color="text-green-600"
        />
        <MetricCard
          title="Máxima Pérdida"
          value={metrics.maxLoss}
          icon={TrendingDown}
          format="currency"
          color="text-red-600"
        />
        <MetricCard
          title="Ratio Sharpe"
          value={metrics.sharpeRatio || 0}
          icon={Target}
          format="number"
          color="text-indigo-600"
        />
      </div>

      {/* Gráficos y Análisis */}
      <Tabs defaultValue="performance" className="w-full">
        <div className="flex justify-between items-center mb-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="performance">Rendimiento</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="time">Tendencias</TabsTrigger>
          </TabsList>
          
          <div className="flex items-center space-x-2">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 días</SelectItem>
                <SelectItem value="30d">30 días</SelectItem>
                <SelectItem value="90d">90 días</SelectItem>
                <SelectItem value="1y">1 año</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Rendimiento por Token
                </CardTitle>
                <CardDescription>
                  Ganancias y pérdidas por token en el período seleccionado
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SimpleChart data={mockChartData} type="bar" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="h-5 w-5 mr-2" />
                  Distribución por Token
                </CardTitle>
                <CardDescription>
                  Proporción del volumen total por token
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SimpleChart data={mockChartData} type="pie" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Métricas de Riesgo
              </CardTitle>
              <CardDescription>
                Indicadores de riesgo y volatilidad
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{Math.abs(metrics.maxDrawdown).toFixed(1)}%</div>
                  <div className="text-sm text-muted-foreground">Max Drawdown</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{(metrics.winRate).toFixed(1)}%</div>
                  <div className="text-sm text-muted-foreground">Tasa de Éxito</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{(metrics.sharpeRatio || 0).toFixed(2)}</div>
                  <div className="text-sm text-muted-foreground">Ratio Sharpe</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tokens" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Análisis Detallado por Token</CardTitle>
              <CardDescription>
                Rendimiento individual de cada token operado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockChartData.map((token, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: token.color }}
                      />
                      <div>
                        <h4 className="font-medium">{token.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {(token.change || 0) > 0 ? 'Positivo' : 'Negativo'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${token.value.toLocaleString()}</p>
                      <p className={`text-sm ${(token.change || 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {(token.change || 0) > 0 ? '+' : ''}{(token.change || 0).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="time" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Evolución Temporal
              </CardTitle>
              <CardDescription>
                Tendencia del rendimiento a lo largo del tiempo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TimeSeriesChart data={mockTimeSeriesData} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resumen del Período</CardTitle>
              <CardDescription>
                Estadísticas clave para el período seleccionado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-lg font-bold">{metrics.totalTrades}</div>
                  <div className="text-sm text-muted-foreground">Operaciones</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold">${metrics.totalVolume.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Volumen</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">+${metrics.totalProfitLoss.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">P&L Total</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold">{metrics.winRate.toFixed(1)}%</div>
                  <div className="text-sm text-muted-foreground">Tasa Éxito</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AnalyticsPanel;