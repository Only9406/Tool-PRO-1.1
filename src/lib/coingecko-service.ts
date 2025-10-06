import API_CONFIG from './api-config';

export interface CoinGeckoToken {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation?: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply?: number;
  max_supply?: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi?: null;
  last_updated: string;
}

export interface CoinGeckoMarketData {
  tokens: CoinGeckoToken[];
  total_market_cap_usd: number;
  total_volume_usd: number;
  btc_dominance: number;
  active_cryptocurrencies: number;
}

export class CoinGeckoService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = API_CONFIG.coingecko.apiKey;
    this.baseUrl = API_CONFIG.coingecko.baseUrl;
  }

  async getTopTokens(limit: number = 50, currency: string = 'usd'): Promise<CoinGeckoToken[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h&x_cg_demo_api_key=${this.apiKey}`,
        {
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching top tokens:', error);
      throw error;
    }
  }

  async getTokenData(contractAddress: string, platform: string = 'solana'): Promise<CoinGeckoToken | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/${platform}/contract/${contractAddress}?x_cg_demo_api_key=${this.apiKey}`,
        {
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          return null; // Token no encontrado
        }
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching token data for ${contractAddress}:`, error);
      throw error;
    }
  }

  async getTokenPrice(tokenId: string, currency: string = 'usd'): Promise<number> {
    try {
      const response = await fetch(
        `${this.baseUrl}/simple/price?ids=${tokenId}&vs_currencies=${currency}&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true&include_last_updated_at=true&x_cg_demo_api_key=${this.apiKey}`,
        {
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data[tokenId][currency];
    } catch (error) {
      console.error(`Error fetching price for ${tokenId}:`, error);
      throw error;
    }
  }

  async getMarketData(): Promise<CoinGeckoMarketData> {
    try {
      const [tokens, global] = await Promise.all([
        this.getTopTokens(100),
        this.getGlobalData()
      ]);

      return {
        tokens,
        total_market_cap_usd: global.total_market_cap_usd,
        total_volume_usd: global.total_volume_usd,
        btc_dominance: global.btc_dominance_percentage,
        active_cryptocurrencies: global.active_cryptocurrencies
      };
    } catch (error) {
      console.error('Error fetching market data:', error);
      throw error;
    }
  }

  private async getGlobalData() {
    try {
      const response = await fetch(
        `${this.baseUrl}/global?x_cg_demo_api_key=${this.apiKey}`,
        {
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching global data:', error);
      throw error;
    }
  }

  async searchTokens(query: string): Promise<CoinGeckoToken[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search?query=${encodeURIComponent(query)}&x_cg_demo_api_key=${this.apiKey}`,
        {
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.coins?.slice(0, 10) || [];
    } catch (error) {
      console.error(`Error searching tokens for ${query}:`, error);
      throw error;
    }
  }

  async getTrendingTokens(): Promise<CoinGeckoToken[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search/trending?x_cg_demo_api_key=${this.apiKey}`,
        {
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Convertir trending coins a formato CoinGeckoToken
      return data.coins.map((coin: any) => ({
        id: coin.item.id,
        symbol: coin.item.symbol,
        name: coin.item.name,
        image: coin.item.large,
        current_price: 0, // Los trending no tienen precio en esta respuesta
        market_cap: 0,
        market_cap_rank: coin.item.market_cap_rank,
        total_volume: 0,
        high_24h: 0,
        low_24h: 0,
        price_change_24h: 0,
        price_change_percentage_24h: coin.item.price_btc_percentage_24h || 0,
        market_cap_change_24h: 0,
        market_cap_change_percentage_24h: 0,
        circulating_supply: 0,
        ath: 0,
        ath_change_percentage: 0,
        ath_date: '',
        atl: 0,
        atl_change_percentage: 0,
        atl_date: '',
        last_updated: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error fetching trending tokens:', error);
      throw error;
    }
  }
}

export const coinGeckoService = new CoinGeckoService();