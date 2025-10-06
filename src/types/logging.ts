export interface LogEntry {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'error' | 'success' | 'debug'
  category: 'system' | 'trading' | 'wallet' | 'api' | 'scanner' | 'simulation'
  message: string
  details?: LogDetails
  metadata?: Record<string, any>
}

export interface LogDetails {
  title?: string
  description?: string
  data?: any
  links?: LogLink[]
  actions?: LogAction[]
  stack?: string
  context?: Record<string, any>
}

export interface LogLink {
  text: string
  url: string
  type: 'transaction' | 'wallet' | 'token' | 'explorer' | 'external'
  chain?: 'solana' | 'ethereum' | 'bsc' | 'polygon'
}

export interface LogAction {
  text: string
  action: () => void
  type: 'button' | 'refresh' | 'copy' | 'export'
}

export interface WalletTrackingEvent {
  id: string
  walletAddress: string
  walletName?: string
  timestamp: string
  eventType: 'transaction' | 'balance_change' | 'new_position' | 'position_closed'
  tokenSymbol?: string
  tokenAddress?: string
  amount?: number
  price?: number
  valueUsd?: number
  transactionHash?: string
  blockNumber?: number
  chain: string
  confidence: number
  isSuccessful: boolean
  message: string
  details: WalletTrackingDetails
}

export interface WalletTrackingDetails {
  previousBalance?: number
  newBalance?: number
  tokenPrice?: number
  priceChange24h?: number
  volume24h?: number
  liquidity?: number
  marketCap?: number
  holderCount?: number
  socialScore?: number
  riskLevel: 'low' | 'medium' | 'high'
  tags: string[]
  relatedTransactions: string[]
  analysis: {
    sentiment: 'bullish' | 'bearish' | 'neutral'
    volumeAnomaly: boolean
    priceAnomaly: boolean
    whaleActivity: boolean
  }
}

export interface TradingEvent {
  id: string
  timestamp: string
  type: 'buy' | 'sell' | 'scan' | 'analysis'
  tokenSymbol: string
  tokenAddress: string
  chain: string
  amount: number
  price: number
  valueUsd: number
  isSimulation: boolean
  transactionHash?: string
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  message: string
  details: TradingDetails
}

export interface TradingDetails {
  gasUsed?: number
  gasPrice?: number
  slippage?: number
  fee?: number
  profitLoss?: number
  profitLossPercentage?: number
  duration?: number
  strategy: string
  confidence: number
  riskLevel: 'low' | 'medium' | 'high'
  marketConditions: {
    volume24h: number
    priceChange24h: number
    liquidity: number
    volatility: number
  }
  indicators: {
    rsi?: number
    macd?: number
    volume?: number
    sentiment?: number
  }
  links: {
    transaction?: string
    token?: string
    chart?: string
    dex?: string
  }
}

export interface ScannerEvent {
  id: string
  timestamp: string
  scannerType: 'token' | 'wallet' | 'liquidity' | 'social'
  target: string
  chain: string
  severity: 'info' | 'warning' | 'danger' | 'success'
  title: string
  message: string
  details: ScannerDetails
}

export interface ScannerDetails {
  score: number
  riskFactors: string[]
  metrics: {
    liquidity?: number
    volume24h?: number
    holders?: number
    age?: number
    social?: number
  }
  flags: {
    honeypot: boolean
    rugpull: boolean
    low_liquidity: boolean
    high_tax: boolean
    suspicious: boolean
  }
  recommendations: string[]
  links: {
    token?: string
    chart?: string
    liquidity?: string
    holders?: string
  }
}

export interface ReportEvent {
  id: string
  timestamp: string
  reportType: 'daily' | 'weekly' | 'monthly' | 'custom'
  title: string
  summary: string
  metrics: ReportMetrics
  details: ReportDetails
}

export interface ReportMetrics {
  totalTrades: number
  successfulTrades: number
  failedTrades: number
  winRate: number
  totalVolume: number
  totalProfitLoss: number
  averageProfitLoss: number
  maxProfit: number
  maxLoss: number
  sharpeRatio?: number
  maxDrawdown: number
  bestToken?: string
  worstToken?: string
}

export interface ReportDetails {
  period: {
    start: string
    end: string
  }
  breakdown: {
    byToken: Array<{
      symbol: string
      trades: number
      profitLoss: number
      winRate: number
    }>
    byChain: Array<{
      chain: string
      trades: number
      profitLoss: number
      volume: number
    }>
    byStrategy: Array<{
      strategy: string
      trades: number
      profitLoss: number
      winRate: number
    }>
  }
  insights: string[]
  recommendations: string[]
  links: {
    export?: string
    details?: string
  }
}