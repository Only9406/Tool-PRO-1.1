"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  Filter,
  Plus,
  Trash2
} from "lucide-react"
import { useLogging } from "@/lib/logging-service"

interface LogEntry {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'error' | 'success' | 'debug'
  category: 'system' | 'trading' | 'wallet' | 'api' | 'scanner' | 'simulation'
  message: string
  details?: any
}

export default function AdvancedLogsContent() {
  const { logs, getLogs, clearLogs, exportLogs, stats, addLog } = useLogging()
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")

  useEffect(() => {
    // Filtrar logs basado en búsqueda y filtros
    let filtered = getLogs()

    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (levelFilter !== "all") {
      filtered = filtered.filter(log => log.level === levelFilter)
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter(log => log.category === categoryFilter)
    }

    setFilteredLogs(filtered)
  }, [logs, searchTerm, levelFilter, categoryFilter, getLogs])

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
      case 'debug':
        return <Info className="w-4 h-4 text-gray-500" />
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
      case 'debug':
        return 'text-gray-500'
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

  const handleExport = (format: 'json' | 'csv') => {
    const data = exportLogs(format)
    const blob = new Blob([data], { 
      type: format === 'json' ? 'application/json' : 'text/csv' 
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `trading-logs-${new Date().toISOString().split('T')[0]}.${format}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const generateTestLogs = () => {
    // Generar diferentes tipos de logs para probar
    addLog('info', 'system', 'Sistema iniciado correctamente', {
      title: 'Inicio del Sistema',
      description: 'CryptoBot Pro se ha iniciado exitosamente',
      data: { version: '1.0.0', environment: 'development' }
    })

    addLog('success', 'trading', 'Operación completada con éxito', {
      title: 'Trade Exitoso',
      description: 'Compra de PEPE completada',
      data: { token: 'PEPE', amount: 1000, price: 0.000012, profit: 15.50 }
    })

    addLog('warning', 'api', 'Tasa límite de API alcanzada', {
      title: 'Rate Limit Warning',
      description: 'Acercándose al límite de solicitudes a CoinGecko',
      data: { api: 'CoinGecko', requests: 95, limit: 100 }
    })

    addLog('error', 'scanner', 'Error al analizar contrato', {
      title: 'Error de Análisis',
      description: 'No se pudo verificar el contrato del token',
      data: { token: '0x123...', error: 'Contract verification failed' },
      stack: 'Error: Contract verification failed\n    at Scanner.verifyContract (scanner.js:45:11)'
    })

    addLog('debug', 'wallet', 'Balance actualizado', {
      title: 'Actualización de Balance',
      description: 'Balance de wallet actualizado',
      data: { wallet: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', oldBalance: 1000, newBalance: 1050 }
    })
  }

  const clearTestLogs = () => {
    clearLogs()
  }

  const levels = ['info', 'success', 'warning', 'error', 'debug']
  const categories = ['system', 'trading', 'wallet', 'api', 'scanner', 'simulation']

  return (
    <div className="space-y-6">
      {/* Generador de Logs de Prueba */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Generador de Logs de Prueba</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <Button onClick={generateTestLogs}>
              <Plus className="w-4 h-4 mr-2" />
              Generar Logs de Prueba
            </Button>
            <Button variant="outline" onClick={clearTestLogs}>
              <Trash2 className="w-4 h-4 mr-2" />
              Limpiar Logs
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Genera logs de ejemplo para probar el sistema de logging avanzado
          </p>
        </CardContent>
      </Card>

      {/* Métricas y controles */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Logs Avanzados</h2>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>Total: {stats.total} logs</span>
            <span>•</span>
            <span>Filtrados: {filteredLogs.length}</span>
            <span>•</span>
            <span>Errores: {stats.errors.length}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => handleExport('json')}>
            <Download className="w-4 h-4 mr-1" />
            Exportar JSON
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('csv')}>
            <Download className="w-4 h-4 mr-1" />
            Exportar CSV
          </Button>
          <Button variant="outline" size="sm" onClick={clearLogs}>
            <FileText className="w-4 h-4 mr-1" />
            Limpiar
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600">Errores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.errors.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-600">Warnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.warnings.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Éxitos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.byLevel.success || 0}
            </div>
          </CardContent>
        </Card>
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
                <input
                  placeholder="Buscar en logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Nivel</label>
              <select 
                value={levelFilter} 
                onChange={(e) => setLevelFilter(e.target.value)}
                className="w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <option value="all">Todos los niveles</option>
                {levels.map(level => (
                  <option key={`level-${level}`} value={level}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Categoría</label>
              <select 
                value={categoryFilter} 
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <option value="all">Todas las categorías</option>
                {categories.map(category => (
                  <option key={`category-${category}`} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de logs */}
      <Card>
        <CardHeader>
          <CardTitle>Eventos Recientes ({filteredLogs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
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
                          <Badge variant={log.level === 'error' ? 'destructive' : 'secondary'}>
                            {log.level.toUpperCase()}
                          </Badge>
                          <Badge variant="outline">
                            {log.category.charAt(0).toUpperCase() + log.category.slice(1)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatTimestamp(log.timestamp)}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm">{log.message}</p>
                      {log.details && (
                        <details className="text-xs text-muted-foreground">
                          <summary className="cursor-pointer hover:text-foreground">Ver detalles</summary>
                          <pre className="mt-1 pl-4 border-l-2 border-border bg-muted p-2 rounded text-xs overflow-auto">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}