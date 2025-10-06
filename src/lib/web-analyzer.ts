import ZAI from 'z-ai-web-dev-sdk';

export interface WebAnalysisResult {
  url: string;
  name: string;
  snippet: string;
  hostName: string;
  rank: number;
  date: string;
  favicon: string;
  analysis: {
    relevance: number;
    sentiment: 'positive' | 'neutral' | 'negative';
    keyPoints: string[];
    riskFactors: string[];
    opportunities: string[];
  };
}

export class WebAnalyzer {
  private zai: any;

  constructor() {
    this.zai = null;
  }

  async initialize() {
    try {
      this.zai = await ZAI.create();
      console.log('Web Analyzer initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Web Analyzer:', error);
      throw error;
    }
  }

  async analyzeCryptoSites(): Promise<WebAnalysisResult[]> {
    if (!this.zai) {
      await this.initialize();
    }

    const sites = [
      {
        name: 'GMGN',
        url: 'docs.gmgn.ai',
        query: 'GMGN API trading bot documentation Solana'
      },
      {
        name: 'Solscan',
        url: 'pro-api.solscan.io',
        query: 'Solscan API blockchain explorer Solana transactions'
      },
      {
        name: 'DEXScreener',
        url: 'docs.dexscreener.com',
        query: 'DEXScreener API token data liquidity volume'
      },
      {
        name: 'CoinGecko',
        url: 'api.coingecko.com',
        query: 'CoinGecko API cryptocurrency market data prices'
      }
    ];

    const results: WebAnalysisResult[] = [];

    for (const site of sites) {
      try {
        console.log(`Analyzing ${site.name}...`);
        const searchResult = await this.zai.functions.invoke("web_search", {
          query: site.query,
          num: 5
        });

        if (searchResult && Array.isArray(searchResult)) {
          const relevantResult = searchResult.find((result: any) => 
            result.host_name.includes(site.url.replace('docs.', '').replace('pro-api.', '').replace('api.', ''))
          ) || searchResult[0];

          if (relevantResult) {
            const analysis = await this.analyzeContent(relevantResult.snippet, site.name);
            results.push({
              ...relevantResult,
              analysis
            });
          }
        }
      } catch (error) {
        console.error(`Error analyzing ${site.name}:`, error);
      }
    }

    return results;
  }

  async analyzeSpecificUrl(url: string): Promise<WebAnalysisResult | null> {
    if (!this.zai) {
      await this.initialize();
    }

    try {
      console.log(`Analyzing specific URL: ${url}`);
      const searchResult = await this.zai.functions.invoke("web_search", {
        query: `site:${url} documentation API`,
        num: 3
      });

      if (searchResult && Array.isArray(searchResult) && searchResult.length > 0) {
        const result = searchResult[0];
        const analysis = await this.analyzeContent(result.snippet, url);
        return {
          ...result,
          analysis
        };
      }
    } catch (error) {
      console.error(`Error analyzing URL ${url}:`, error);
    }

    return null;
  }

  private async analyzeContent(snippet: string, siteName: string): Promise<any> {
    try {
      const analysisPrompt = `
        Analiza el siguiente contenido sobre ${siteName} y proporciona:
        1. Relevancia para un bot de trading de criptomonedas (0-100)
        2. Sentimiento general (positive/neutral/negative)
        3. Puntos clave (máximo 3)
        4. Factores de riesgo potenciales (máximo 2)
        5. Oportunidades identificadas (máximo 2)

        Contenido: "${snippet}"

        Responde en formato JSON con las claves: relevance, sentiment, keyPoints, riskFactors, opportunities
      `;

      const response = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Eres un analista especializado en APIs de trading de criptomonedas. Proporciona análisis concisos y objetivos.'
          },
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      });

      const analysisText = response.choices[0]?.message?.content || '{}';
      
      try {
        return JSON.parse(analysisText);
      } catch (parseError) {
        console.error('Error parsing analysis response:', parseError);
        return {
          relevance: 50,
          sentiment: 'neutral',
          keyPoints: ['Análisis no disponible'],
          riskFactors: ['No se pudo analizar'],
          opportunities: ['Requiere revisión manual']
        };
      }
    } catch (error) {
      console.error('Error in content analysis:', error);
      return {
        relevance: 50,
        sentiment: 'neutral',
        keyPoints: ['Error en el análisis'],
        riskFactors: ['Fallo en el procesamiento'],
        opportunities: ['Intentar nuevamente']
      };
    }
  }

  async generateAnalysisReport(results: WebAnalysisResult[]): Promise<string> {
    const reportPrompt = `
      Genera un informe de análisis de los siguientes sitios web para un bot de trading de criptomonedas:

      ${results.map(r => `
      Sitio: ${r.name}
      URL: ${r.url}
      Relevancia: ${r.analysis.relevance}/100
      Sentimiento: ${r.analysis.sentiment}
      Puntos clave: ${r.analysis.keyPoints.join(', ')}
      Factores de riesgo: ${r.analysis.riskFactors.join(', ')}
      Oportunidades: ${r.analysis.opportunities.join(', ')}
      `).join('\n')}

      Proporciona un resumen ejecutivo en español que incluya:
      1. Recomendaciones generales
      2. Sitios más prometedores
      3. Precauciones importantes
      4. Próximos pasos sugeridos
    `;

    try {
      const response = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Eres un consultor experto en integración de APIs para bots de trading de criptomonedas.'
          },
          {
            role: 'user',
            content: reportPrompt
          }
        ],
        max_tokens: 800,
        temperature: 0.4
      });

      return response.choices[0]?.message?.content || 'No se pudo generar el informe';
    } catch (error) {
      console.error('Error generating report:', error);
      return 'Error al generar el informe de análisis';
    }
  }
}

export const webAnalyzer = new WebAnalyzer();