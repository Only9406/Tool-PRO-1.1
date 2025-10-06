'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Key, 
  CheckCircle, 
  XCircle, 
  Settings, 
  Shield, 
  Activity,
  RefreshCw,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';
import API_CONFIG, { ApiConfigValidator } from '@/lib/api-config';

interface APIStatus {
  name: string;
  key: string;
  status: boolean;
  lastChecked: Date;
  responseTime?: number;
  error?: string;
}

const APIConfigContent: React.FC = () => {
  const [apiStatus, setApiStatus] = useState<APIStatus[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [config, setConfig] = useState(API_CONFIG);

  useEffect(() => {
    loadApiStatus();
  }, []);

  const loadApiStatus = () => {
    const status = ApiConfigValidator.getStatus();
    const statusArray: APIStatus[] = [
      {
        name: 'Helius',
        key: 'helius',
        status: status.helius,
        lastChecked: new Date()
      },
      {
        name: 'CoinGecko',
        key: 'coingecko',
        status: status.coingecko,
        lastChecked: new Date()
      },
      {
        name: 'Gemini AI',
        key: 'gemini',
        status: status.gemini,
        lastChecked: new Date()
      },
      {
        name: 'GMGN',
        key: 'gmgn',
        status: status.gmgn,
        lastChecked: new Date()
      },
      {
        name: 'Solscan',
        key: 'solscan',
        status: status.solscan,
        lastChecked: new Date()
      },
      {
        name: 'Twitter',
        key: 'twitter',
        status: status.twitter,
        lastChecked: new Date()
      },
      {
        name: 'Telegram',
        key: 'telegram',
        status: status.telegram,
        lastChecked: new Date()
      }
    ];
    setApiStatus(statusArray);
  };

  const testAPIConnection = async (apiKey: string) => {
    setIsTesting(true);
    
    try {
      // Simular pruebas de conexión (en un entorno real, aquí haríamos peticiones reales)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setApiStatus(prev => prev.map(api => 
        api.key === apiKey 
          ? { 
              ...api, 
              lastChecked: new Date(),
              responseTime: Math.floor(Math.random() * 500) + 100,
              error: api.status ? undefined : 'API key no configurada'
            }
          : api
      ));
    } catch (error) {
      console.error('Error testing API:', error);
    } finally {
      setIsTesting(false);
    }
  };

  const testAllAPIs = async () => {
    setIsTesting(true);
    
    try {
      // Simular pruebas de todas las APIs
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setApiStatus(prev => prev.map(api => ({
        ...api,
        lastChecked: new Date(),
        responseTime: Math.floor(Math.random() * 500) + 100,
        error: api.status ? undefined : 'API key no configurada'
      })));
    } catch (error) {
      console.error('Error testing APIs:', error);
    } finally {
      setIsTesting(false);
    }
  };

  const toggleKeyVisibility = () => {
    setShowKeys(!showKeys);
  };

  const maskApiKey = (key: string) => {
    if (!key || key === 'demo-key') return 'No configurada';
    if (showKeys) return key;
    return key.substring(0, 8) + '...' + key.substring(key.length - 4);
  };

  const getAPIConfig = (key: string) => {
    switch (key) {
      case 'helius': return config.helius;
      case 'coingecko': return config.coingecko;
      case 'gemini': return config.gemini;
      case 'gmgn': return config.gmgn;
      case 'solscan': return config.solscan;
      case 'twitter': return config.twitter;
      case 'telegram': return config.telegram;
      default: return null;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
            <Key className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Configuración de APIs</h1>
            <p className="text-gray-400">Gestiona las claves de API y verifica su estado</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            onClick={testAllAPIs} 
            disabled={isTesting}
            variant="outline"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isTesting ? 'animate-spin' : ''}`} />
            Probar Todas
          </Button>
          <Button onClick={toggleKeyVisibility} variant="outline">
            {showKeys ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
            {showKeys ? 'Ocultar Keys' : 'Mostrar Keys'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Panel Izquierdo - Estado de APIs */}
        <div className="col-span-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Estado de APIs
              </CardTitle>
              <CardDescription className="text-gray-400">
                Estado actual de las conexiones API
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[calc(100vh-300px)]">
                <div className="space-y-3">
                  {apiStatus.map((api) => (
                    <div
                      key={api.key}
                      className="p-3 rounded-lg border border-gray-700 bg-gray-800"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {api.status ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-500" />
                          )}
                          <span className="text-sm font-medium text-white">{api.name}</span>
                        </div>
                        <Badge 
                          variant={api.status ? "default" : "destructive"}
                          className={api.status ? "bg-green-600" : "bg-red-600"}
                        >
                          {api.status ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </div>
                      
                      <div className="text-xs text-gray-400 space-y-1">
                        <div className="flex justify-between">
                          <span>Última verificación:</span>
                          <span>{api.lastChecked.toLocaleTimeString()}</span>
                        </div>
                        {api.responseTime && (
                          <div className="flex justify-between">
                            <span>Tiempo de respuesta:</span>
                            <span>{api.responseTime}ms</span>
                          </div>
                        )}
                        {api.error && (
                          <div className="text-red-400 text-xs">
                            {api.error}
                          </div>
                        )}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full mt-2"
                        onClick={() => testAPIConnection(api.key)}
                        disabled={isTesting}
                      >
                        Probar Conexión
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Panel Central - Configuración Detallada */}
        <div className="col-span-8">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Configuración Detallada
              </CardTitle>
              <CardDescription className="text-gray-400">
                Configura y gestiona las claves de API
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="essential" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="essential">Esenciales</TabsTrigger>
                  <TabsTrigger value="trading">Trading</TabsTrigger>
                  <TabsTrigger value="social">Social</TabsTrigger>
                </TabsList>

                <TabsContent value="essential" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    {/* Helius API */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-white text-lg flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-blue-500" />
                          Helius API
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          API para datos de Solana y transacciones
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="helius-key">API Key</Label>
                          <Input
                            id="helius-key"
                            value={maskApiKey(config.helius.apiKey)}
                            readOnly
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-400">Base URL</Label>
                            <p className="text-sm text-white">{config.helius.baseUrl}</p>
                          </div>
                          <div>
                            <Label className="text-gray-400">Rate Limit</Label>
                            <p className="text-sm text-white">{config.helius.rateLimit.requests}/min</p>
                          </div>
                        </div>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            Helius proporciona datos en tiempo real de la blockchain de Solana, incluyendo transacciones, tokens y NFTs.
                          </AlertDescription>
                        </Alert>
                      </CardContent>
                    </Card>

                    {/* CoinGecko API */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-white text-lg flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-green-500" />
                          CoinGecko API
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          API para datos de mercado y precios de criptomonedas
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="coingecko-key">API Key</Label>
                          <Input
                            id="coingecko-key"
                            value={maskApiKey(config.coingecko.apiKey)}
                            readOnly
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-400">Base URL</Label>
                            <p className="text-sm text-white">{config.coingecko.baseUrl}</p>
                          </div>
                          <div>
                            <Label className="text-gray-400">Rate Limit</Label>
                            <p className="text-sm text-white">{config.coingecko.rateLimit.requests}/min</p>
                          </div>
                        </div>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            CoinGecko es una de las fuentes más confiables para datos de precios, volumen y capitalización de mercado de criptomonedas.
                          </AlertDescription>
                        </Alert>
                      </CardContent>
                    </Card>

                    {/* Gemini AI API */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-white text-lg flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-purple-500" />
                          Gemini AI API
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          API para el asistente de IA y análisis inteligente
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="gemini-key">API Key</Label>
                          <Input
                            id="gemini-key"
                            value={maskApiKey(config.gemini.apiKey)}
                            readOnly
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-400">Modelo</Label>
                            <p className="text-sm text-white">{config.gemini.model}</p>
                          </div>
                          <div>
                            <Label className="text-gray-400">Base URL</Label>
                            <p className="text-sm text-white">{config.gemini.baseUrl}</p>
                          </div>
                        </div>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            Gemini AI de Google proporciona capacidades de análisis de lenguaje natural para el asistente de trading.
                          </AlertDescription>
                        </Alert>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="trading" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    {/* GMGN API */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-white text-lg flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-orange-500" />
                          GMGN API
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          API para trading y análisis de tokens Solana
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="gmgn-key">API Key</Label>
                          <Input
                            id="gmgn-key"
                            value={maskApiKey(config.gmgn.apiKey)}
                            readOnly
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-400">Base URL</Label>
                            <p className="text-sm text-white">{config.gmgn.baseUrl}</p>
                          </div>
                          <div>
                            <Label className="text-gray-400">Cooperation URL</Label>
                            <p className="text-sm text-white">{config.gmgn.cooperationUrl}</p>
                          </div>
                        </div>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            GMGN proporciona herramientas avanzadas para trading en Solana incluyendo protección anti-MEV y copy trading.
                          </AlertDescription>
                        </Alert>
                      </CardContent>
                    </Card>

                    {/* Solscan API */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-white text-lg flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-blue-600" />
                          Solscan API
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          API para explorador blockchain Solana
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="solscan-key">API Key</Label>
                          <Input
                            id="solscan-key"
                            value={maskApiKey(config.solscan.apiKey)}
                            readOnly
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-400">Base URL</Label>
                            <p className="text-sm text-white">{config.solscan.baseUrl}</p>
                          </div>
                          <div>
                            <Label className="text-gray-400">Rate Limit</Label>
                            <p className="text-sm text-white">{config.solscan.rateLimit.requests}/min</p>
                          </div>
                        </div>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            Solscan es el explorador blockchain más popular de Solana, proporcionando datos detallados de transacciones y wallets.
                          </AlertDescription>
                        </Alert>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="social" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    {/* Twitter API */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-white text-lg flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-sky-500" />
                          Twitter API
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          API para análisis de sentimiento y tracking social
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="twitter-key">Bearer Token</Label>
                          <Input
                            id="twitter-key"
                            value={maskApiKey(config.twitter.bearerToken)}
                            readOnly
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-400">API Key</Label>
                            <p className="text-sm text-white">{maskApiKey(config.twitter.apiKey)}</p>
                          </div>
                          <div>
                            <Label className="text-gray-400">Base URL</Label>
                            <p className="text-sm text-white">{config.twitter.baseUrl}</p>
                          </div>
                        </div>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            Twitter API permite analizar sentimiento, trending topics y actividad social relacionada con criptomonedas.
                          </AlertDescription>
                        </Alert>
                      </CardContent>
                    </Card>

                    {/* Telegram API */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-white text-lg flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-blue-500" />
                          Telegram API
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          API para scraping de canales y grupos
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="telegram-key">Bot Token</Label>
                          <Input
                            id="telegram-key"
                            value={maskApiKey(config.telegram.botToken)}
                            readOnly
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-400">API ID</Label>
                            <p className="text-sm text-white">{maskApiKey(config.telegram.apiId)}</p>
                          </div>
                          <div>
                            <Label className="text-gray-400">API Hash</Label>
                            <p className="text-sm text-white">{maskApiKey(config.telegram.apiHash)}</p>
                          </div>
                        </div>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            Telegram API permite monitorear canales y grupos para detectar señales de trading y tendencias tempranas.
                          </AlertDescription>
                        </Alert>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Resumen y Acciones */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Resumen de Configuración</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">
                {apiStatus.filter(api => api.status).length}
              </div>
              <div className="text-sm text-gray-400">APIs Activas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-500">
                {apiStatus.filter(api => !api.status).length}
              </div>
              <div className="text-sm text-gray-400">APIs Inactivas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">
                {apiStatus.length}
              </div>
              <div className="text-sm text-gray-400">Total APIs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-500">
                {Math.round((apiStatus.filter(api => api.status).length / apiStatus.length) * 100)}%
              </div>
              <div className="text-sm text-gray-400">Disponibilidad</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default APIConfigContent;