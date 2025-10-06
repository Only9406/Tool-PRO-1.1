'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  TrendingUp, 
  AlertTriangle,
  Lightbulb,
  Brain,
  RefreshCw,
  Save,
  FileText,
  Sparkles,
  Settings
} from 'lucide-react';
import { geminiService, GeminiMessage, GeminiResponse } from '@/lib/gemini-service';
import { coinGeckoService, CoinGeckoToken } from '@/lib/coingecko-service';

interface ExtendedMessage extends GeminiMessage {
  id: string;
  category?: 'analysis' | 'recommendation' | 'warning' | 'insight' | 'trading';
  confidence?: number;
}

interface AnalysisData {
  marketData: {
    totalMarketCap: number;
    volume24h: number;
    btcDominance: number;
    trending: string[];
  };
  portfolio: {
    totalValue: number;
    dailyChange: number;
    topPerformers: string[];
    riskLevel: 'low' | 'medium' | 'high';
  };
  signals: {
    active: number;
    highConfidence: number;
    recent: Array<{
      token: string;
      type: 'buy' | 'sell';
      confidence: number;
      reason: string;
    }>;
  };
}

const mockMessages: ExtendedMessage[] = [
  {
    id: '1',
    role: 'assistant',
    content: '¡Hola! Soy tu asistente de IA para CryptoBot Pro. Estoy aquí para ayudarte a analizar el mercado, interpretar señales y tomar mejores decisiones de trading. ¿En qué puedo ayudarte hoy?',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    category: 'insight'
  },
  {
    id: '2',
    role: 'user',
    content: '¿Cómo está el mercado de memecoins hoy?',
    timestamp: new Date(Date.now() - 4 * 60 * 1000)
  },
  {
    id: '3',
    role: 'assistant',
    content: 'Basado en el análisis actual, el mercado de memecoins muestra una alta volatilidad con una tendencia alcista moderada. He detectado 3 señales de alta confianza en los últimos 30 minutos. El volumen de trading ha aumentado un 15% en comparación con ayer. Recomiendo precaución pero hay oportunidades interesantes en tokens nuevos con buena liquidez.',
    timestamp: new Date(Date.now() - 3 * 60 * 1000),
    category: 'analysis',
    confidence: 85
  }
];

const mockAnalysisData: AnalysisData = {
  marketData: {
    totalMarketCap: 2.1e12,
    volume24h: 85e9,
    btcDominance: 52.3,
    trending: ['PEPE', 'WIF', 'BONK', 'FLOKI']
  },
  portfolio: {
    totalValue: 12500,
    dailyChange: 3.2,
    topPerformers: ['PEPE (+12%)', 'WIF (+8%)'],
    riskLevel: 'medium'
  },
  signals: {
    active: 8,
    highConfidence: 3,
    recent: [
      { token: 'PEPE', type: 'buy', confidence: 85, reason: 'Alto volumen y ruptura de resistencia' },
      { token: 'WIF', type: 'buy', confidence: 78, reason: 'Aumento de seguidores en Twitter' },
      { token: 'BONK', type: 'sell', confidence: 72, reason: 'Sobrecomprado en RSI' }
    ]
  }
};

const quickActions = [
  {
    label: 'Analizar portafolio',
    action: 'Analiza mi portafolio actual y dame recomendaciones',
    icon: TrendingUp,
    function: () => 'Analizando tu portafolio actual...'
  },
  {
    label: 'Revisar señales',
    action: 'Muestrame las señales más recientes y su confiabilidad',
    icon: AlertTriangle,
    function: () => 'Revisando las señales de trading más recientes...'
  },
  {
    label: 'Oportunidades',
    action: '¿Cuáles son las mejores oportunidades de trading ahora?',
    icon: Lightbulb,
    function: () => 'Buscando las mejores oportunidades de trading...'
  },
  {
    label: 'Gestión de riesgo',
    action: 'Evalúa el nivel de riesgo de mi estrategia actual',
    icon: Brain,
    function: () => 'Evaluando el nivel de riesgo de tu estrategia...'
  }
];

const IAAssistantContent: React.FC = () => {
  const [messages, setMessages] = useState<ExtendedMessage[]>(mockMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisData>(mockAnalysisData);
  const [marketTokens, setMarketTokens] = useState<CoinGeckoToken[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    loadMarketData();
  }, [messages]);

  const loadMarketData = async () => {
    try {
      const tokens = await coinGeckoService.getTopTokens(20);
      setMarketTokens(tokens);
      
      // Actualizar datos de análisis con datos reales
      const marketData = {
        totalMarketCap: tokens.reduce((sum, token) => sum + (token.market_cap || 0), 0),
        volume24h: tokens.reduce((sum, token) => sum + (token.total_volume || 0), 0),
        btcDominance: 52.3, // Esto debería venir de una API global
        trending: tokens.slice(0, 4).map(t => t.symbol)
      };
      
      setAnalysisData(prev => ({
        ...prev,
        marketData
      }));
    } catch (error) {
      console.error('Error loading market data:', error);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: ExtendedMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Preparar contexto para Gemini
      const context = {
        marketData: analysisData.marketData,
        portfolio: analysisData.portfolio,
        recentSignals: analysisData.signals.recent,
        userHistory: messages.slice(-5) // Últimos 5 mensajes para contexto
      };

      const response: GeminiResponse = await geminiService.generateResponse(content, context);
      
      const assistantMessage: ExtendedMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text,
        timestamp: new Date(),
        category: response.category,
        confidence: response.confidence
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: ExtendedMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Lo siento, no p generar una respuesta en este momento. Por favor, intenta nuevamente.',
        timestamp: new Date(),
        category: 'insight',
        confidence: 0
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    // Enviar directamente el mensaje en lugar de solo ponerlo en el input
    handleSendMessage(action);
  };

  const handleClearChat = () => {
    setMessages([mockMessages[0]]); // Mantener solo el mensaje de bienvenida
  };

  const handleSaveConversation = () => {
    const conversationData = {
      messages: messages,
      timestamp: new Date().toISOString(),
      analysisData: analysisData
    };
    
    const blob = new Blob([JSON.stringify(conversationData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conversation-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRefreshData = async () => {
    setIsLoading(true);
    try {
      await loadMarketData();
      // Añadir mensaje de sistema
      const systemMessage: ExtendedMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: '✅ Datos de mercado actualizados correctamente. Puedo proporcionar análisis con la información más reciente.',
        timestamp: new Date(),
        category: 'insight',
        confidence: 100
      };
      setMessages(prev => [...prev, systemMessage]);
    } catch (error) {
      const errorMessage: ExtendedMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: '❌ No pude actualizar los datos de mercado. Por favor, intenta nuevamente más tarde.',
        timestamp: new Date(),
        category: 'warning',
        confidence: 0
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'analysis': return 'bg-blue-500';
      case 'recommendation': return 'bg-green-500';
      case 'warning': return 'bg-red-500';
      case 'trading': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryText = (category?: string) => {
    switch (category) {
      case 'analysis': return 'Análisis';
      case 'recommendation': return 'Recomendación';
      case 'warning': return 'Advertencia';
      case 'trading': return 'Trading';
      default: return 'Insight';
    }
  };

  const formatConfidence = (confidence?: number) => {
    if (!confidence) return '';
    return `${confidence}% confianza`;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Asistente de IA</h1>
            <p className="text-gray-400">Potenciado por Gemini AI para análisis de trading</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="bg-green-600 text-white">
            <Bot className="w-3 h-3 mr-1" />
            Activo
          </Badge>
          <Badge variant="outline">
            Gemini Pro
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-200px)]">
        {/* Panel Izquierdo - Chat */}
        <div className="col-span-8 flex flex-col">
          <Card className="bg-gray-900 border-gray-800 flex-1 flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center">
                <MessageSquare className="w-5 h-5 mr-2" />
                Conversación
              </CardTitle>
              <CardDescription className="text-gray-400">
                Chatea con el asistente de IA para análisis y recomendaciones
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-4 ${
                          message.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-800 text-gray-100'
                        }`}
                      >
                        <div className="flex items-center space-x-2 mb-2">
                          {message.role === 'assistant' && (
                            <>
                              <Bot className="w-4 h-4" />
                              {message.category && (
                                <Badge variant="secondary" className={`${getCategoryColor(message.category)} text-white border-0 text-xs`}>
                                  {getCategoryText(message.category)}
                                </Badge>
                              )}
                              {message.confidence && (
                                <Badge variant="outline" className="text-xs border-gray-600">
                                  {formatConfidence(message.confidence)}
                                </Badge>
                              )}
                            </>
                          )}
                          {message.role === 'user' && (
                            <>
                              <User className="w-4 h-4" />
                              <Badge variant="outline" className="text-xs border-blue-400">
                                Tú
                              </Badge>
                            </>
                          )}
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <p className="text-xs opacity-70 mt-2">
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-800 text-gray-100 rounded-lg p-4 max-w-[80%]">
                        <div className="flex items-center space-x-2 mb-2">
                          <Bot className="w-4 h-4" />
                          <Badge variant="secondary" className="bg-gray-600 text-white text-xs">
                            Pensando...
                          </Badge>
                        </div>
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
              <div className="p-4 border-t border-gray-800">
                <div className="flex space-x-2">
                  <Input
                    name="chat-input"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Escribe tu pregunta sobre trading, análisis o..."
                    className="flex-1 bg-gray-800 border-gray-700 text-white"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(inputValue);
                      }
                    }}
                  />
                  <Button 
                    onClick={() => handleSendMessage(inputValue)}
                    disabled={isLoading || !inputValue.trim()}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Panel Derecho - Acciones Rápidas y Datos */}
        <div className="col-span-4 space-y-4">
          {/* Acciones Rápidas */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center">
                <Lightbulb className="w-5 h-5 mr-2" />
                Acciones Rápidas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left bg-gray-800 border-gray-700 hover:bg-gray-700"
                  onClick={() => handleQuickAction(action.action)}
                >
                  <action.icon className="w-4 h-4 mr-2" />
                  {action.label}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Datos del Mercado */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Datos del Mercado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Cap. Mercado</p>
                  <p className="text-sm font-bold text-white">
                    ${(analysisData.marketData.totalMarketCap / 1e12).toFixed(2)}T
                  </p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Volumen 24h</p>
                  <p className="text-sm font-bold text-white">
                    ${(analysisData.marketData.volume24h / 1e9).toFixed(2)}B
                  </p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Dominancia BTC</p>
                  <p className="text-sm font-bold text-white">
                    {analysisData.marketData.btcDominance.toFixed(1)}%
                  </p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Señales Activas</p>
                  <p className="text-sm font-bold text-white">
                    {analysisData.signals.active}
                  </p>
                </div>
              </div>
              
              <div>
                <p className="text-xs text-gray-400 mb-2">Trending</p>
                <div className="flex flex-wrap gap-1">
                  {analysisData.marketData.trending.map((token, index) => (
                    <Badge key={index} variant="secondary" className="bg-green-600 text-white text-xs">
                      {token}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Herramientas */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Herramientas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-left bg-gray-800 border-gray-700 hover:bg-gray-700"
                onClick={handleClearChat}
              >
                <FileText className="w-4 h-4 mr-2" />
                Limpiar Conversación
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-left bg-gray-800 border-gray-700 hover:bg-gray-700"
                onClick={handleSaveConversation}
              >
                <Save className="w-4 h-4 mr-2" />
                Guardar Conversación
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-left bg-gray-800 border-gray-700 hover:bg-gray-700"
                onClick={handleRefreshData}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Actualizar Datos
              </Button>
            </CardContent>
          </Card>

          {/* Alertas y Estado */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Alertas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  Alta volatilidad detectada en memecoins
                </AlertDescription>
              </Alert>
              <Alert>
                <Brain className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  Asistente de IA funcionando correctamente
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Tokens Populares */}
          {marketTokens.length > 0 && (
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-white flex items-center">
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Tokens Populares
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {marketTokens.slice(0, 5).map((token, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <img src={token.image} alt={token.symbol} className="w-5 h-5 rounded-full" />
                        <span className="text-sm text-white">{token.symbol}</span>
                      </div>
                      <Badge 
                        variant={token.price_change_percentage_24h > 0 ? "default" : "destructive"}
                        className={token.price_change_percentage_24h > 0 ? "bg-green-600" : "bg-red-600"}
                      >
                        {token.price_change_percentage_24h > 0 ? '+' : ''}{token.price_change_percentage_24h.toFixed(2)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default IAAssistantContent;