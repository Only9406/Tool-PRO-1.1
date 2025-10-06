import { NextRequest, NextResponse } from 'next/server';
import { simpleWebAnalyzer } from '@/lib/web-analyzer-simple';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');
    
    if (url) {
      // Analyze specific URL
      const result = await simpleWebAnalyzer.analyzeSpecificUrl(url);
      return NextResponse.json({ success: true, data: result });
    } else {
      // Analyze default crypto sites
      const results = await simpleWebAnalyzer.analyzeCryptoSites();
      const report = await simpleWebAnalyzer.generateAnalysisReport(results);
      
      return NextResponse.json({ 
        success: true, 
        data: { 
          results, 
          report 
        } 
      });
    }
  } catch (error) {
    console.error('Web analysis API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to perform web analysis' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }
    
    const result = await simpleWebAnalyzer.analyzeSpecificUrl(url);
    
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Web analysis POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to analyze URL' },
      { status: 500 }
    );
  }
}