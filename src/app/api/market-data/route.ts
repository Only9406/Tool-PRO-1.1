import { NextRequest, NextResponse } from 'next/server';
import { coinGeckoService } from '@/lib/coingecko-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit') as string) : 50;
    const currency = searchParams.get('currency') || 'usd';

    // Obtener datos del mercado
    const marketData = await coinGeckoService.getMarketData();
    
    // Obtener tokens trending
    const trendingTokens = await coinGeckoService.getTrendingTokens();

    return NextResponse.json({ 
      success: true, 
      data: {
        marketData,
        trendingTokens,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Market data API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, params } = await request.json();
    
    let result;
    
    switch (action) {
      case 'search':
        result = await coinGeckoService.searchTokens(params.query);
        break;
      case 'tokenData':
        result = await coinGeckoService.getTokenData(params.contractAddress, params.platform);
        break;
      case 'tokenPrice':
        result = await coinGeckoService.getTokenPrice(params.tokenId, params.currency);
        break;
      default:
        throw new Error('Invalid action');
    }
    
    return NextResponse.json({ 
      success: true, 
      data: result,
      action
    });
  } catch (error) {
    console.error('Market data POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process request' },
      { status: 500 }
    );
  }
}