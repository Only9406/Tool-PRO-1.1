import { NextRequest, NextResponse } from 'next/server';
import { geminiService } from '@/lib/gemini-service';
import { coinGeckoService } from '@/lib/coingecko-service';

export async function POST(request: NextRequest) {
  try {
    const { prompt, context } = await request.json();
    
    if (!prompt) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Si no se proporciona contexto, obtener datos del mercado
    let enhancedContext = context || {};
    
    if (!enhancedContext.marketData) {
      try {
        const marketData = await coinGeckoService.getMarketData();
        enhancedContext.marketData = {
          total_market_cap_usd: marketData.total_market_cap_usd,
          total_volume_usd: marketData.total_volume_usd,
          btc_dominance: marketData.btc_dominance,
          trending: marketData.tokens.slice(0, 4).map(t => t.symbol)
        };
      } catch (error) {
        console.error('Error fetching market data for context:', error);
      }
    }

    const response = await geminiService.generateResponse(prompt, enhancedContext);
    
    return NextResponse.json({ 
      success: true, 
      data: response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Gemini API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate AI response' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    
    if (!action) {
      return NextResponse.json(
        { success: false, error: 'Action parameter is required' },
        { status: 400 }
      );
    }

    let result;
    
    switch (action) {
      case 'marketSummary':
        try {
          const tokens = await coinGeckoService.getTopTokens(20);
          result = await geminiService.generateMarketSummary(tokens);
        } catch (error) {
          console.error('Error generating market summary:', error);
          result = {
            text: 'No pude generar el resumen del mercado en este momento.',
            category: 'insight'
          };
        }
        break;
        
      case 'tradingStrategy':
        const riskTolerance = searchParams.get('riskTolerance') || 'medium';
        const budget = parseFloat(searchParams.get('budget') || '1000');
        const timeline = searchParams.get('timeline') || 'medium';
        
        result = await geminiService.generateTradingStrategy(
          riskTolerance as 'low' | 'medium' | 'high',
          budget,
          timeline as 'short' | 'medium' | 'long'
        );
        break;
        
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
    
    return NextResponse.json({ 
      success: true, 
      data: result,
      action,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Gemini GET API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process request' },
      { status: 500 }
    );
  }
}