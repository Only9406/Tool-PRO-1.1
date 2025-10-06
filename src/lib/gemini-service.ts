import API_CONFIG from './api-config';
import { CoinGeckoToken } from './coingecko-service';

export interface GeminiMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface GeminiResponse {
  text: string;
  category: 'analysis' | 'recommendation' | 'warning' | 'insight' | 'trading';
  confidence?: number;
  data?: any;
}

export class GeminiService {
  private apiKey: string;
  private baseUrl: string;
  private model: string;
  private isDemoMode: boolean;

  constructor() {
    this.apiKey = API_CONFIG.gemini.apiKey;
    this.baseUrl = API_CONFIG.gemini.baseUrl;
    this.model = API_CONFIG.gemini.model;
    // Modo demo solo si no hay API key válida
    this.isDemoMode = !this.apiKey || this.apiKey === 'demo-key' || this.apiKey.includes('demo');
    
    if (this.isDemoMode) {
      console.log('Gemini Service running in demo mode - using simulated responses');
    } else {
      console.log('Gemini Service running with real API key');
    }
  }

  async generateResponse(
    prompt: string, 
    context?: {
      marketData?: any;
      portfolio?: any;
      recentSignals?: any;
      userHistory?: GeminiMessage[];
    }
  ): Promise<GeminiResponse> {
    try {
      // Si estamos en modo demo, devolver una respuesta simulada
      if (this.isDemoMode) {
        return this.generateDemoResponse(prompt, context);
      }

      // Construir el contexto completo
      let fullPrompt = prompt;
      
      if (context) {
        fullPrompt = this.buildContextualPrompt(prompt, context);
      }

      const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;
      console.log('Gemini API URL:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: fullPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_NONE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH", 
              threshold: "BLOCK_NONE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_NONE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_NONE"
            }
          ]
        })
      });

      console.log('Gemini API Response status:', response.status);
      console.log('Gemini API Response statusText:', response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Gemini API Error Response:', errorText);
        // Si falla la API real, intentar con modo demo
        return this.generateDemoResponse(prompt, context);
      }

      const data = await response.json();
      console.log('Gemini API Success Response:', data);
      
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts || !data.candidates[0].content.parts[0]) {
        console.error('Invalid Gemini API response structure, falling back to demo mode');
        return this.generateDemoResponse(prompt, context);
      }
      
      const text = data.candidates[0].content.parts[0].text;
      
      return {
        text,
        category: this.categorizeResponse(text, prompt),
        confidence: this.calculateConfidence(text)
      };
    } catch (error) {
      console.error('Error generating Gemini response:', error);
      // Si hay un error, intentar con modo demo
      return this.generateDemoResponse(prompt, context);
    }
  }

  private generateDemoResponse(prompt: string, context?: any): GeminiResponse {
    console.log('Generating demo response for prompt:', prompt);
    
    // Respuestas simuladas basadas en el tipo de pregunta
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('mercado') || lowerPrompt.includes('precio') || lowerPrompt.includes('tendencia')) {
      const responses = [
        'Basado en el análisis actual del mercado, observo una tendencia alcista moderada en los memecoins de Solana. El volumen ha aumentado un 15% en las últimas 24 horas y hay varias señales de compra con alta confianza. Sin embargo, recomiendo precaución debido a la alta volatilidad característica de estos activos.',
        'El mercado de criptomonedas muestra señales de fortaleza con BTC liderando el movimiento. Los memecoins están siguiendo la tendencia con un aumento del 12% en volumen. Los niveles técnicos sugieren que podría haber una corrección soon, pero el sentimiento general sigue siendo positivo.',
        'Análisis técnico actual: El mercado muestra señales mixtas. Por un lado, el volumen increasing indica interés comprador, pero el RSI en varios tokens está sobrecomprado. Recomiendo esperar a una corrección antes de entrar en nuevas posiciones.'
      ];
      return {
        text: responses[Math.floor(Math.random() * responses.length)],
        category: 'analysis',
        confidence: 75 + Math.floor(Math.random() * 15)
      };
    }
    
    if (lowerPrompt.includes('comprar') || lowerPrompt.includes('venta') || lowerPrompt.includes('trading')) {
      const responses = [
        'Para trading de memecoins, recomiendo: 1) Diversificar en 3-5 tokens diferentes, 2) Establecer stop-loss del 10%, 3) Tomar ganancias en incrementos del 20%, 4) Mantener solo el 5% del portafolio en memecoins. Los tokens con mayor potencial actual son PEPE, WIF y BONK basado en volumen y actividad social.',
        'Estrategia de trading sugerida: Enfócate en tokens con alta liquidez y comunidad activa. Entrada en escalas (3 compras separadas), stop-loss en -8%, take profit en +25%. Monitorea el volumen y el sentimiento social como indicadores principales.',
        'Recomendación de trading: Busca tokens que hayan corregido 15-20% desde sus máximos recientes pero mantengan volumen fuerte. Evita tokens con menos de $1M en liquidez. Considera PEPE, WIF y BONK como opciones potenciales.'
      ];
      return {
        text: responses[Math.floor(Math.random() * responses.length)],
        category: 'trading',
        confidence: 80 + Math.floor(Math.random() * 15)
      };
    }
    
    if (lowerPrompt.includes('riesgo') || lowerPrompt.includes('peligro') || lowerPrompt.includes('seguro')) {
      const responses = [
        '⚠️ ADVERTENCIA: Los memecoins son extremadamente arriesgados. Principales riesgos: 1) Volatilidad extrema (pérdidas del 50-100% en horas), 2) Posibles rug-pulls, 3) Manipulación de mercado, 4) Liquidez baja. Nunca inviertas más de lo que puedes permitirte perder. Siempre verifica: contrato auditado, liquidez bloqueada, y actividad social real.',
        '⚠️ RIESGO ALTO: Los memecoins pueden perder el 80-100% de su valor en 24 horas. Verifica siempre: 1) Liquidez bloqueada (en tools like Bubblemaps), 2) Contrato auditado, 3) Actividad social real, 4) Volumen consistente. Si falta alguno de estos, es una señal de alerta máxima.',
        '🚨 ADVERTENCIA CRÍTICA: El 90% de los memecoins fracasan. Señales de peligro: 1) Liquidez baja (<$500K), 2) Contrato no auditado, 3) Comunidad artificial (bots), 4) Desarrolladores anónimos sin historial. Invierte solo dinero que estés dispuesto a perder completamente.'
      ];
      return {
        text: responses[Math.floor(Math.random() * responses.length)],
        category: 'warning',
        confidence: 90 + Math.floor(Math.random() * 10)
      };
    }
    
    if (lowerPrompt.includes('análisis') || lowerPrompt.includes('analizar')) {
      const responses = [
        'Análisis técnico actual: El mercado muestra señales mixtas. Por un lado, el volumen increasing indica interés comprador, pero el RSI en varios tokens está sobrecomprado. Recomiendo esperar a una corrección antes de entrar en nuevas posiciones. Los soportes clave están en los niveles actuales y la resistencia está un 15% arriba.',
        'Análisis fundamental: Los memecoins con mejor potencial son aquellos con: 1) Comunidad activa y orgánica, 2) Liquidez sólida (> $2M), 3) Equipo transparente, 4) Utilidad real o meme viral. PEPE, WIF y BONK muestran estos indicadores positivamente.',
        'Análisis de sentimiento: El mercado está en modo "risk-on" con interés creciente en memecoins. El volumen social ha aumentado un 30% y las menciones positivas superan a las negativas en 2:1. Sin embargo, el funding rate en futures sugiere que podría haber una corrección soon.'
      ];
      return {
        text: responses[Math.floor(Math.random() * responses.length)],
        category: 'analysis',
        confidence: 70 + Math.floor(Math.random() * 20)
      };
    }
    
    if (lowerPrompt.includes('portafolio')) {
      const responses = [
        'Análisis de portafolio sugerido: 60% en BTC/ETH estables, 25% en altcoins establecidas (SOL, AVAX, etc.), 10% en memecoins de alta convicción, 5% en experimentos de alto riesgo. Rebalancea semanalmente y toma ganancias cuando un token suba más del 30%.',
        'Recomendación de portafolio: Mantén la mayoría en blue chips (BTC, ETH, SOL), 20% en mid-caps con utilidad real, 10% en memecoins de alta calidad. Nunca pongas más del 5% en un solo memecoin. Usa stop-loss automáticos y toma ganancias parciales.',
        'Gestión de portafolio: Diversificación es clave. Sugerencia: 50% BTC/ETH, 30% Solana ecosystem tokens, 15% memecoins establecidos (PEPE, WIF, BONK), 5% high-risk gambits. Revisa y ajusta quincenalmente basado en rendimiento.'
      ];
      return {
        text: responses[Math.floor(Math.random() * responses.length)],
        category: 'recommendation',
        confidence: 75 + Math.floor(Math.random() * 15)
      };
    }
    
    if (lowerPrompt.includes('señal') || lowerPrompt.includes('senales')) {
      return {
        text: 'Señales activas detectadas:\n🟢 COMPRA - PEPE: Alto volumen, ruptura de resistencia, RSI normalizando\n🟡 ESPERAR - WIF: En consolidación, esperar confirmación\n🔴 VENDER - BONK: Sobrecomprado, volumen decreciente\n\nRecuerda: Las señales son solo indicadores, siempre haz tu propia investigación (DYOR) y gestiona el riesgo adecuadamente.',
        category: 'analysis',
        confidence: 85
      };
    }
    
    // Respuesta por defecto
    const defaultResponses = [
      'Entiendo tu consulta sobre el mercado de criptomonedas. Como asistente de trading, puedo ayudarte con análisis de mercado, evaluación de riesgos, estrategias de trading y interpretación de señales. ¿Podrías ser más específico sobre qué aspecto te gustaría analizar? Recuerda siempre hacer tu propia investigación (DYOR) antes de tomar decisiones de inversión.',
      '¡Hola! Soy tu asistente de IA especializado en trading de criptomonedas. Puedo ayudarte con:\n• Análisis técnico y fundamental\n• Evaluación de riesgos\n• Estrategias de trading\n• Interpretación de señales del mercado\n• Gestión de portafolio\n\n¿En qué te gustaría que te ayude hoy?',
      'Gracias por tu consulta. Para proporcionarte la mejor asistencia, necesito saber más específicamente qué aspecto del trading te interesa: ¿Análisis de mercado, evaluación de un token específico, gestión de riesgos, o quizás estrategia de entrada/salida?'
    ];
    
    return {
      text: defaultResponses[Math.floor(Math.random() * defaultResponses.length)],
      category: 'insight',
      confidence: 60 + Math.floor(Math.random() * 20)
    };
  }

  private buildContextualPrompt(prompt: string, context: any): string {
    let contextualPrompt = `Eres un asistente experto en trading de criptomonedas y análisis de mercado. Tu objetivo es proporcionar información precisa, útil y segura para el trading de memecoins en Solana y EVM.

CONTEXTO ACTUAL:
`;

    if (context.marketData) {
      const totalMarketCap = context.marketData.totalMarketCap || context.marketData.total_market_cap_usd || 0;
      const volume24h = context.marketData.volume24h || context.marketData.total_volume_usd || 0;
      const btcDominance = context.marketData.btcDominance || context.marketData.btc_dominance || 0;
      
      contextualPrompt += `
Datos de Mercado:
- Cap. de mercado total: $${(totalMarketCap / 1e9).toFixed(2)}B
- Volumen 24h: $${(volume24h / 1e9).toFixed(2)}B
- Dominancia BTC: ${btcDominance.toFixed(2)}%
`;
    }

    if (context.portfolio) {
      contextualPrompt += `
Portafolio del Usuario:
- Valor total: $${context.portfolio.totalValue || 0}
- Cambio 24h: ${context.portfolio.dailyChange > 0 ? '+' : ''}${context.portfolio.dailyChange || 0}%
- Nivel de riesgo: ${context.portfolio.riskLevel || 'medium'}
`;
    }

    if (context.recentSignals) {
      contextualPrompt += `
Señales Recientes:
${context.recentSignals.map((signal: any, index: number) => 
  `${index + 1}. ${signal.token} - ${signal.type} (${signal.confidence || 0}% confianza)`
).join('\n')}
`;
    }

    contextualPrompt += `\nCONSULTA DEL USUARIO: ${prompt}\n\n`;
    
    contextualPrompt += `INSTRUCCIONES ESPECÍFICAS:
1. Proporciona análisis basado en datos reales y tendencias del mercado
2. Sé específico y concreto en tus recomendaciones
3. Incluye métricas y datos cuando sea posible
4. Advertir sobre riesgos de manera clara
5. Mantén un tono profesional pero accesible
6. Sé conciso pero completo

RESPONDE EN ESPAÑOL:`;

    return contextualPrompt;
  }

  private categorizeResponse(text: string, prompt: string): GeminiResponse['category'] {
    const lowerText = text.toLowerCase();
    const lowerPrompt = prompt.toLowerCase();

    if (lowerPrompt.includes('peligro') || lowerPrompt.includes('riesgo') || lowerText.includes('advertencia')) {
      return 'warning';
    }

    if (lowerPrompt.includes('comprar') || lowerPrompt.includes('vender') || lowerPrompt.includes('trading') || lowerText.includes('recomiendo')) {
      return 'trading';
    }

    if (lowerPrompt.includes('analizar') || lowerPrompt.includes('análisis') || lowerText.includes('datos') || lowerText.includes('métricas')) {
      return 'analysis';
    }

    if (lowerPrompt.includes('recomienda') || lowerPrompt.includes('qué harías') || lowerText.includes('deberías')) {
      return 'recommendation';
    }

    return 'insight';
  }

  private calculateConfidence(text: string): number {
    // Simple confidence calculation based on response characteristics
    let confidence = 70; // Base confidence

    // Increase confidence if response contains specific data points
    if (text.includes('$') || text.includes('%') || text.includes('BTC') || text.includes('SOL')) {
      confidence += 10;
    }

    // Increase confidence if response has actionable advice
    if (text.toLowerCase().includes('recomiendo') || text.toLowerCase().includes('deberías')) {
      confidence += 10;
    }

    // Decrease confidence if response is vague
    if (text.toLowerCase().includes('podría') || text.toLowerCase().includes('quizás')) {
      confidence -= 15;
    }

    return Math.min(100, Math.max(0, confidence));
  }

  async analyzeToken(token: CoinGeckoToken): Promise<GeminiResponse> {
    const prompt = `Analiza el siguiente token para trading:

Token: ${token.name} (${token.symbol})
Precio: $${token.current_price}
Cambio 24h: ${token.price_change_percentage_24h.toFixed(2)}%
Volumen 24h: $${(token.total_volume / 1e6).toFixed(2)}M
Market Cap: $${(token.market_cap / 1e9).toFixed(2)}B
Rank: #${token.market_cap_rank}

Proporciona un análisis completo incluyendo:
1. Tendencia actual
2. Potencial de corto plazo
3. Nivel de riesgo
4. Recomendación de trading`;

    return this.generateResponse(prompt);
  }

  async generateMarketSummary(tokens: CoinGeckoToken[]): Promise<GeminiResponse> {
    const topGainers = tokens
      .filter(t => t.price_change_percentage_24h > 0)
      .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
      .slice(0, 5);

    const topLosers = tokens
      .filter(t => t.price_change_percentage_24h < 0)
      .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
      .slice(0, 5);

    const prompt = `Genera un resumen del mercado basado en los siguientes datos:

TOP GAINERS 24h:
${topGainers.map((t, i) => `${i + 1}. ${t.name} (+${t.price_change_percentage_24h.toFixed(2)}%)`).join('\n')}

TOP LOSERS 24h:
${topLosers.map((t, i) => `${i + 1}. ${t.name} (${t.price_change_percentage_24h.toFixed(2)}%)`).join('\n')}

Proporciona:
1. Análisis de sentimiento del mercado
2. Tendencias identificadas
3. Oportunidades potenciales
4. Advertencias de riesgo`;

    return this.generateResponse(prompt);
  }

  async generateTradingStrategy(
    riskTolerance: 'low' | 'medium' | 'high',
    budget: number,
    timeline: 'short' | 'medium' | 'long'
  ): Promise<GeminiResponse> {
    const prompt = `Genera una estrategia de trading personalizada:

Perfil de Riesgo: ${riskTolerance}
Presupuesto: $${budget}
Horizonte Temporal: ${timeline}

Proporciona:
1. Estrategia de asignación de activos
2. Gestión de riesgo recomendada
3. Indicadores a monitorear
4. Plan de entrada y salida`;

    return this.generateResponse(prompt);
  }
}

export const geminiService = new GeminiService();