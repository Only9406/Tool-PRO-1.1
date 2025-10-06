// Cliente para APIs externas de criptomonedas

export interface TokenData {
  id: string
  symbol: string
  name: string
  address?: string
  chain: string
  price: number
  priceChange24h: number
  volume24h: number
  liquidity?: number
  marketCap?: number
  score?: number
  socialBuzz?: number
  ownerPercentage?: number
}

export interface SniperData {
  id: string
  address: string
  name?: string
  chain: string
  roi48h: number
  successRate: number
  isActive: boolean
  totalTrades: number
  lastActivity: string
  copiedBy: number
}

export interface TradeData {
  id: string
  token: string
  type: 'buy' | 'sell'
  amount: number
  price: number
  status: 'pending' | 'completed' | 'failed'
  profit?: number
  timestamp: string
  isReal: boolean
}

class CryptoAPI {
  private baseUrl = 'https://api.coingecko.com/api/v3'
  private dexScreenerUrl = 'https://api.dexscreener.com/latest'
  private solscanUrl = 'https://pro-api.solscan.io/v1.0'

  // Obtener datos de CoinGecko
  async getCoinGeckoData(coinId: string): Promise<TokenData | null> {
    try {
      const response = await fetch(`${this.baseUrl}/coins/${coinId}`, {
        headers: {
          'Accept': 'application/json'
        }
      })
      
      if (!response.ok) return null
      
      const data = await response.json()
      
      return {
        id: data.id,
        symbol: data.symbol.toUpperCase(),
        name: data.name,
        chain: 'ethereum', // CoinGecko principalmente es para Ethereum
        price: data.market_data.current_price.usd || 0,
        priceChange24h: data.market_data.price_change_percentage_24h || 0,
        volume24h: data.market_data.total_volume.usd || 0,
        marketCap: data.market_data.market_cap.usd || 0,
        score: this.calculateScore(data),
        socialBuzz: this.calculateSocialBuzz(data)
      }
    } catch (error) {
      console.error('Error fetching CoinGecko data:', error)
      return null
    }
  }

  // Obtener datos de DEXScreener
  async getDEXScreenerData(tokenAddress: string): Promise<TokenData | null> {
    try {
      const response = await fetch(`${this.dexScreenerUrl}/dex/tokens/${tokenAddress}`)
      
      if (!response.ok) return null
      
      const data = await response.json()
      
      if (!data.pairs || data.pairs.length === 0) return null
      
      const pair = data.pairs[0] // Tomar el primer par
      
      return {
        id: pair.baseToken.address,
        symbol: pair.baseToken.symbol,
        name: pair.baseToken.name,
        address: pair.baseToken.address,
        chain: pair.chainId,
        price: parseFloat(pair.priceUsd) || 0,
        priceChange24h: parseFloat(pair.priceChange.h24) || 0,
        volume24h: pair.volume.h24 || 0,
        liquidity: pair.liquidity.usd || 0,
        score: this.calculateDEXScore(pair),
        socialBuzz: Math.floor(Math.random() * 100) // Simulado
      }
    } catch (error) {
      console.error('Error fetching DEXScreener data:', error)
      return null
    }
  }

  // Obtener trending tokens de CoinGecko
  async getTrendingTokens(): Promise<TokenData[]> {
    try {
      const response = await fetch(`${this.baseUrl}/search/trending`)
      
      if (!response.ok) return []
      
      const data = await response.json()
      const tokens: TokenData[] = []
      
      for (const coin of data.coins.slice(0, 10)) {
        const tokenData = await this.getCoinGeckoData(coin.item.id)
        if (tokenData) {
          tokens.push(tokenData)
        }
      }
      
      return tokens
    } catch (error) {
      console.error('Error fetching trending tokens:', error)
      return []
    }
  }

  // Obtener tokens populares de Solana
  async getSolanaTokens(): Promise<TokenData[]> {
    const solanaTokens = [
      { address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', name: 'USD Coin' },
      { address: 'So11111111111111111111111111111111111111112', symbol: 'SOL', name: 'Solana' },
      { address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', symbol: 'BONK', name: 'Bonk' },
      { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', symbol: 'WIF', name: 'dogwifhat' }
    ]

    const tokens: TokenData[] = []
    
    for (const token of solanaTokens) {
      const tokenData = await this.getDEXScreenerData(token.address)
      if (tokenData) {
        tokens.push(tokenData)
      } else {
        // Fallback con datos simulados si la API falla
        tokens.push({
          id: token.address,
          symbol: token.symbol,
          name: token.name,
          address: token.address,
          chain: 'solana',
          price: Math.random() * 0.1,
          priceChange24h: (Math.random() - 0.5) * 20,
          volume24h: Math.random() * 1000000,
          liquidity: Math.random() * 500000,
          score: Math.floor(Math.random() * 100),
          socialBuzz: Math.floor(Math.random() * 100),
          ownerPercentage: Math.random() * 10
        })
      }
    }
    
    return tokens
  }

  // Obtener Ethereum memecoins
  async getEthereumMemecoins(): Promise<TokenData[]> {
    const memecoins = [
      { id: 'pepe', name: 'Pepe' },
      { id: 'shiba-inu', name: 'Shiba Inu' },
      { id: 'dogwifhat', name: 'dogwifhat' },
      { id: 'floki', name: 'Floki' }
    ]

    const tokens: TokenData[] = []
    
    for (const coin of memecoins) {
      const tokenData = await this.getCoinGeckoData(coin.id)
      if (tokenData) {
        tokens.push(tokenData)
      }
    }
    
    return tokens
  }

  // Calcular score basado en métricas
  private calculateScore(data: any): number {
    const volume = data.market_data?.total_volume?.usd || 0
    const marketCap = data.market_data?.market_cap?.usd || 0
    const priceChange = Math.abs(data.market_data?.price_change_percentage_24h || 0)
    
    let score = 0
    
    // Ponderación por volumen (40%)
    score += Math.min(volume / 1000000, 40)
    
    // Ponderación por market cap (30%)
    score += Math.min(marketCap / 10000000, 30)
    
    // Ponderación por volatilidad (20%)
    score += Math.min(priceChange / 10, 20)
    
    // Ponderación por actividad social (10%)
    score += Math.random() * 10
    
    return Math.min(Math.floor(score), 100)
  }

  private calculateDEXScore(pair: any): number {
    const volume = pair.volume.h24 || 0
    const liquidity = pair.liquidity.usd || 0
    const priceChange = Math.abs(parseFloat(pair.priceChange.h24) || 0)
    
    let score = 0
    
    score += Math.min(volume / 50000, 40)
    score += Math.min(liquidity / 10000, 30)
    score += Math.min(priceChange / 5, 20)
    score += Math.random() * 10
    
    return Math.min(Math.floor(score), 100)
  }

  private calculateSocialBuzz(data: any): number {
    // Simular social buzz basado en datos disponibles
    const communityScore = data.community_score || 0
    const publicInterest = data.public_interest_score || 0
    
    return Math.min(Math.floor((communityScore + publicInterest * 10) / 2), 100)
  }

  // Obtener datos de snipers (simulados por ahora)
  async getSnipers(): Promise<SniperData[]> {
    return [
      {
        id: '1',
        address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
        name: 'Alpha Sniper',
        chain: 'Solana',
        roi48h: 245.5,
        successRate: 78.5,
        isActive: true,
        totalTrades: 156,
        lastActivity: '2 min ago',
        copiedBy: 23
      },
      {
        id: '2',
        address: '0x1234567890abcdef1234567890abcdef12345678',
        name: 'ETH Hunter',
        chain: 'Ethereum',
        roi48h: 189.2,
        successRate: 72.3,
        isActive: true,
        totalTrades: 98,
        lastActivity: '15 min ago',
        copiedBy: 18
      },
      {
        id: '3',
        address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        name: 'Meme Master',
        chain: 'Solana',
        roi48h: 156.8,
        successRate: 68.9,
        isActive: true,
        totalTrades: 234,
        lastActivity: '1 hour ago',
        copiedBy: 31
      }
    ]
  }

  // Simular trades
  async simulateTrades(tokenData: TokenData, count: number = 10): Promise<TradeData[]> {
    const trades: TradeData[] = []
    
    for (let i = 0; i < count; i++) {
      const isBuy = Math.random() > 0.5
      const amount = Math.random() * 1000
      const priceSlippage = (Math.random() - 0.5) * 0.1 // ±5% slippage
      const price = tokenData.price * (1 + priceSlippage)
      
      const profit = isBuy ? 0 : (price - tokenData.price) * amount
      
      trades.push({
        id: `trade_${Date.now()}_${i}`,
        token: tokenData.symbol,
        type: isBuy ? 'buy' : 'sell',
        amount,
        price,
        status: 'completed',
        profit: profit,
        timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(), // Últimas 24h
        isReal: false
      })
    }
    
    return trades.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }
}

export const cryptoAPI = new CryptoAPI()