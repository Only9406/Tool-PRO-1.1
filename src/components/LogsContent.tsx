"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select-safe"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  FileText, 
  Search, 
  Download, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Info,
  XCircle,
  Clock,
  Filter
} from "lucide-react"

interface LogEntry {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'error' | 'success'
  message: string
  source: string
  details?: string
  userId?: string
}

const mockLogs: LogEntry[] = [
  {
    id: "1",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    level: "info",
    message: "Bot iniciado en modo simulación",
    source: "system",
    details: "CryptoBot Pro v1.0.0 iniciado correctamente"
  },
  {
    id: "2",
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    level: "success",
    message: "Trade simulado ejecutado: PEPE buy 1000 @ $0.000012",
    source: "trading",
    details: "Simulación: Compra de 1000 PEPE a $0.000012, profit estimado: $15.30"
  },
  {
    id: "3",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    level: "warning",
    message: "Liquidez baja detectada en token: XYZ",
    source: "scanner",
    details: "Token XYZ tiene liquidez inferior a $10,000, considerado de alto riesgo"
  },
  {
    id: "4",
    timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    level: "error",
    message: "Error al conectar con API de CoinGecko",
    source: "api",
    details: "Timeout al intentar conectar con api.coingecko.com, reintentando en 30 segundos"
  },
  {
    id: "5",
    timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    level: "info",
    message: "Nuevo sniper agregado: Alpha Sniper",
    source: "sniper",
    details: "Sniper 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU agregado para seguimiento"
  },
  {
    id: "6",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    level: "success",
    message: "Reporte diario generado exitosamente",
    source: "reports",
    details: "Reporte CSV generado con 156 trades simulados, profit total: $245.30"
  },
  {
    id: "7",
    timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    level: "warning",
    message: "Wallet principal con bajo balance",
    source: "wallet",
    details: "Wallet 'Main Trading Wallet' tiene balance inferior a $100"
  },
  {
    id: "8",
    timestamp: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    level: "info",
    message: "Análisis de mercado completado",
    source: "analysis",
    details: "Analizados 50 tokens, 15 pasaron el filtro de volumen y liquidez"
  }
]

const LogsContent: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>(mockLogs)
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>(mockLogs)
  const [searchTerm, setSearchTerm] = useState("")
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [sourceFilter, setSourceFilter] = useState<string>("all")
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    // Filtrar logs basado en búsqueda y filtros
    let filtered = logs

    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.source.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (levelFilter !== "all") {
      filtered = filtered.filter(log => log.level === levelFilter)
    }

    if (sourceFilter !== "all") {
      filtered = filtered.filter(log => log.source === sourceFilter)
    }

    setFilteredLogs(filtered)
  }, [logs, searchTerm, levelFilter, sourceFilter])

  useEffect(() => {
    // Simular llegada de nuevos logs
    if (!autoRefresh) return

    const interval = setInterval(() => {
      const newLog: LogEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        level: ["info", "success", "warning", "error"][Math.floor(Math.random() * 4)] as any,
        message: `Evento aleatorio ${Math.floor(Math.random() * 1000)}`,
        source: ["system", "trading", "scanner", "api"][Math.floor(Math.random() * 4)]
      }
      
      setLogs(prev => [newLog, ...prev].slice(0, 100)) // Mantener últimos 100 logs
    }, 5000)

    return () => clearInterval(interval)
  }, [autoRefresh])

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'info':
        return <Info className="w-4 h-4 text-blue-500" />
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <Info className="w-4 h-4 text-gray-500" />
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'info':
        return 'text-blue-500'
      case 'success':
        return 'text-green-500'
      case 'warning':
        return 'text-yellow-500'
      case 'error':
        return 'text-red-500'
      default:
        return 'text-gray-500'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'Level', 'Source', 'Message', 'Details'],
      ...filteredLogs.map(log => [
        formatTimestamp(log.timestamp),
        log.level,
        log.source,
        log.message,
        log.details || ''
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cryptobot_logs_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const clearLogs = () => {
    setLogs([])
  }

  const sources = Array.from(new Set(logs.map(log => log.source)))

  return (
    <div className="space-y-6">
      {/* Métricas y controles */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Logs del Sistema</h2>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>Total: {logs.length} logs</span>
            <span>•</span>
            <span>Filtrados: {filteredLogs.length}</span>
            <span>•</span>
            <span>Auto-refresh: {autoRefresh ? 'Activo' : 'Inactivo'}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? 'Detener' : 'Iniciar'}
          </Button>
          <Button variant="outline" size="sm" onClick={exportLogs}>
            <Download className="w-4 h-4 mr-1" />
            Exportar
          </Button>
          <Button variant="outline" size="sm" onClick={clearLogs}>
            <FileText className="w-4 h-4 mr-1" />
            Limpiar
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Buscar</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar en logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Nivel</label>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los niveles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los niveles</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Fuente</label>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas las fuentes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem key="all" value="all">Todas las fuentes</SelectItem>
                  {sources.map(source => (
                    <SelectItem key={`source-${source}`} value={source}>
                      {source.charAt(0).toUpperCase() + source.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de logs */}
      <Card>
        <CardHeader>
          <CardTitle>Actividad Reciente</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px]">
            <div className="space-y-2">
              {filteredLogs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No se encontraron logs que coincidan con los filtros
                </div>
              ) : (
                filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      {getLevelIcon(log.level)}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant={log.level === 'error' ? 'destructive' : log.level === 'warning' ? 'default' : 'secondary'}>
                              {log.level.toUpperCase()}
                            </Badge>
                            <span className="text-sm font-medium">{log.source}</span>
                            <span className="text-xs text-muted-foreground">
                              {formatTimestamp(log.timestamp)}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm">{log.message}</p>
                        {log.details && (
                          <details className="text-xs text-muted-foreground">
                            <summary className="cursor-pointer hover:text-foreground">Ver detalles</summary>
                            <p className="mt-1 pl-4 border-l-2 border-border">{log.details}</p>
                          </details>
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
    </div>
  )
}

export default LogsContent;