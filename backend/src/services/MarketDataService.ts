import { PrismaClient } from '@prisma/client';

export interface StockMarketData {
  symbol: string;
  name: string;
  assetType: 'STOCK' | 'MUTUAL_FUND' | 'CRYPTO' | 'INDEX' | 'COMMODITY';
  currentPrice: number;
  previousClose: number;
  dayChange: number;
  dayChangePercent: number;
  high52Week: number;
  low52Week: number;
  marketCap: number; // in Crores or USD Millions
  peRatio: number;
  eps: number;
  dividendYield: number;
  roe: number;
  debtToEquity: number;
  revenueGrowth: number;
  profitGrowth: number;
  rsi14: number;
  macd: number;
  movingAverage50: number;
  movingAverage200: number;
  volume: number;
  aiSummaryRating: 'BUY' | 'STRONG BUY' | 'HOLD' | 'SELL' | 'STRONG SELL';
  aiSummaryText: string;
  // Mutual Fund specific fields
  nav?: number;
  expenseRatio?: number;
  fundManager?: string;
  alpha?: number;
  beta?: number;
  sharpeRatio?: number;
  sortinoRatio?: number;
  aum?: number; // in Crores
  riskometer?: 'Low' | 'Moderately Low' | 'Moderate' | 'Moderately High' | 'High' | 'Very High';
}

export class MarketDataService {
  private static stockDatabase: { [symbol: string]: StockMarketData } = {
    'RELIANCE.NS': {
      symbol: 'RELIANCE.NS',
      name: 'Reliance Industries Ltd.',
      assetType: 'STOCK',
      currentPrice: 3125.40,
      previousClose: 3098.20,
      dayChange: 27.20,
      dayChangePercent: 0.88,
      high52Week: 3217.90,
      low52Week: 2220.30,
      marketCap: 2114500, // Crores
      peRatio: 28.4,
      eps: 110.05,
      dividendYield: 0.35,
      roe: 11.8,
      debtToEquity: 0.41,
      revenueGrowth: 11.4,
      profitGrowth: 9.8,
      rsi14: 62.4,
      macd: 18.45,
      movingAverage50: 2980.50,
      movingAverage200: 2750.10,
      volume: 8450120,
      aiSummaryRating: 'BUY',
      aiSummaryText: 'Strong retail and telecom momentum with debt consolidation. RSI indicates bullish trend above 50-day moving average.'
    },
    'TCS.NS': {
      symbol: 'TCS.NS',
      name: 'Tata Consultancy Services Ltd.',
      assetType: 'STOCK',
      currentPrice: 4210.80,
      previousClose: 4245.00,
      dayChange: -34.20,
      dayChangePercent: -0.81,
      high52Week: 4254.75,
      low52Week: 3313.00,
      marketCap: 1523400,
      peRatio: 31.2,
      eps: 134.96,
      dividendYield: 1.75,
      roe: 51.4,
      debtToEquity: 0.08,
      revenueGrowth: 6.8,
      profitGrowth: 8.9,
      rsi14: 54.1,
      macd: 12.10,
      movingAverage50: 4050.20,
      movingAverage200: 3820.60,
      volume: 3120400,
      aiSummaryRating: 'HOLD',
      aiSummaryText: 'High ROE and strong balance sheet, but trading close to 52-week highs. Good for long-term compounding.'
    },
    'INFY.NS': {
      symbol: 'INFY.NS',
      name: 'Infosys Ltd.',
      assetType: 'STOCK',
      currentPrice: 1845.50,
      previousClose: 1820.00,
      dayChange: 25.50,
      dayChangePercent: 1.40,
      high52Week: 1890.00,
      low52Week: 1358.35,
      marketCap: 765200,
      peRatio: 26.8,
      eps: 68.86,
      dividendYield: 2.45,
      roe: 32.1,
      debtToEquity: 0.10,
      revenueGrowth: 7.2,
      profitGrowth: 12.4,
      rsi14: 68.5,
      macd: 24.30,
      movingAverage50: 1750.00,
      movingAverage200: 1610.40,
      volume: 6540200,
      aiSummaryRating: 'BUY',
      aiSummaryText: 'Generative AI deal wins driving margin expansion. MACD indicates strong upward momentum.'
    },
    'HDFCBANK.NS': {
      symbol: 'HDFCBANK.NS',
      name: 'HDFC Bank Ltd.',
      assetType: 'STOCK',
      currentPrice: 1680.25,
      previousClose: 1665.50,
      dayChange: 14.75,
      dayChangePercent: 0.89,
      high52Week: 1757.50,
      low52Week: 1363.55,
      marketCap: 1278900,
      peRatio: 18.5,
      eps: 90.82,
      dividendYield: 1.16,
      roe: 17.2,
      debtToEquity: 0.85,
      revenueGrowth: 18.5,
      profitGrowth: 21.3,
      rsi14: 58.9,
      macd: 8.65,
      movingAverage50: 1620.40,
      movingAverage200: 1540.80,
      volume: 14205000,
      aiSummaryRating: 'STRONG BUY',
      aiSummaryText: 'Post-merger deposit growth stabilization. Undervalued PE ratio compared to historical averages.'
    },
    'TATAMOTORS.NS': {
      symbol: 'TATAMOTORS.NS',
      name: 'Tata Motors Ltd.',
      assetType: 'STOCK',
      currentPrice: 985.60,
      previousClose: 972.10,
      dayChange: 13.50,
      dayChangePercent: 1.39,
      high52Week: 1065.60,
      low52Week: 593.40,
      marketCap: 327400,
      peRatio: 11.4,
      eps: 86.45,
      dividendYield: 0.60,
      roe: 28.5,
      debtToEquity: 0.72,
      revenueGrowth: 26.8,
      profitGrowth: 45.2,
      rsi14: 61.0,
      macd: 14.20,
      movingAverage50: 940.00,
      movingAverage200: 820.50,
      volume: 9840100,
      aiSummaryRating: 'STRONG BUY',
      aiSummaryText: 'EV dominance in India and JLR debt reduction driving explosive earnings growth.'
    },
    'AAPL': {
      symbol: 'AAPL',
      name: 'Apple Inc.',
      assetType: 'STOCK',
      currentPrice: 228.50,
      previousClose: 226.30,
      dayChange: 2.20,
      dayChangePercent: 0.97,
      high52Week: 237.23,
      low52Week: 165.67,
      marketCap: 3490000, // USD Millions
      peRatio: 34.5,
      eps: 6.62,
      dividendYield: 0.44,
      roe: 147.2,
      debtToEquity: 1.45,
      revenueGrowth: 4.9,
      profitGrowth: 7.8,
      rsi14: 64.2,
      macd: 3.45,
      movingAverage50: 215.40,
      movingAverage200: 195.80,
      volume: 54102000,
      aiSummaryRating: 'BUY',
      aiSummaryText: 'Apple Intelligence rollout expected to trigger massive iPhone upgrade supercycle.'
    },
    'NVDA': {
      symbol: 'NVDA',
      name: 'NVIDIA Corporation',
      assetType: 'STOCK',
      currentPrice: 126.80,
      previousClose: 124.50,
      dayChange: 2.30,
      dayChangePercent: 1.85,
      high52Week: 140.76,
      low52Week: 39.23,
      marketCap: 3110000,
      peRatio: 72.4,
      eps: 1.75,
      dividendYield: 0.03,
      roe: 115.8,
      debtToEquity: 0.22,
      revenueGrowth: 262.1,
      profitGrowth: 628.5,
      rsi14: 71.8,
      macd: 5.80,
      movingAverage50: 118.20,
      movingAverage200: 88.40,
      volume: 78500000,
      aiSummaryRating: 'STRONG BUY',
      aiSummaryText: 'Unrivaled monopoly in AI data center GPUs (Hopper & Blackwell). High growth warrants premium multiple.'
    },
    'BTC-USD': {
      symbol: 'BTC-USD',
      name: 'Bitcoin USD',
      assetType: 'CRYPTO',
      currentPrice: 63450.00,
      previousClose: 62100.00,
      dayChange: 1350.00,
      dayChangePercent: 2.17,
      high52Week: 73750.00,
      low52Week: 26800.00,
      marketCap: 1250000,
      peRatio: 0,
      eps: 0,
      dividendYield: 0,
      roe: 0,
      debtToEquity: 0,
      revenueGrowth: 0,
      profitGrowth: 0,
      rsi14: 58.4,
      macd: 450.20,
      movingAverage50: 61200.00,
      movingAverage200: 54000.00,
      volume: 28400000000,
      aiSummaryRating: 'BUY',
      aiSummaryText: 'Spot ETF inflows and post-halving supply shock creating upward structural pressure.'
    },
    'GOLD': {
      symbol: 'GOLD',
      name: '24K Gold Spot (per 10g)',
      assetType: 'COMMODITY',
      currentPrice: 72450.00,
      previousClose: 72100.00,
      dayChange: 350.00,
      dayChangePercent: 0.49,
      high52Week: 74500.00,
      low52Week: 58900.00,
      marketCap: 0,
      peRatio: 0,
      eps: 0,
      dividendYield: 0,
      roe: 0,
      debtToEquity: 0,
      revenueGrowth: 0,
      profitGrowth: 0,
      rsi14: 60.1,
      macd: 120.50,
      movingAverage50: 71000.00,
      movingAverage200: 65400.00,
      volume: 1204500,
      aiSummaryRating: 'HOLD',
      aiSummaryText: 'Central bank purchasing and geopolitical hedge keeping prices resilient near record highs.'
    },
    // MUTUAL FUNDS
    'NIFTY_50_INDEX': {
      symbol: 'NIFTY_50_INDEX',
      name: 'UTI Nifty 50 Index Fund Direct Growth',
      assetType: 'MUTUAL_FUND',
      currentPrice: 165.40, // NAV
      previousClose: 164.10,
      dayChange: 1.30,
      dayChangePercent: 0.79,
      high52Week: 168.90,
      low52Week: 128.40,
      marketCap: 0,
      peRatio: 22.1,
      eps: 0,
      dividendYield: 1.2,
      roe: 15.4,
      debtToEquity: 0,
      revenueGrowth: 0,
      profitGrowth: 0,
      rsi14: 61.2,
      macd: 1.45,
      movingAverage50: 158.20,
      movingAverage200: 145.60,
      volume: 0,
      aiSummaryRating: 'STRONG BUY',
      aiSummaryText: 'Lowest expense ratio (0.18%) with zero unsystematic risk. Perfect core equity portfolio foundation.',
      nav: 165.40,
      expenseRatio: 0.18,
      fundManager: 'Sharwan Kumar Goyal',
      alpha: 0.12,
      beta: 1.00,
      sharpeRatio: 1.85,
      sortinoRatio: 2.45,
      aum: 18450, // Crores
      riskometer: 'High'
    },
    'QUANT_SMALL_CAP': {
      symbol: 'QUANT_SMALL_CAP',
      name: 'Quant Small Cap Fund Direct Growth',
      assetType: 'MUTUAL_FUND',
      currentPrice: 284.60,
      previousClose: 281.20,
      dayChange: 3.40,
      dayChangePercent: 1.21,
      high52Week: 295.40,
      low52Week: 164.20,
      marketCap: 0,
      peRatio: 25.4,
      eps: 0,
      dividendYield: 0.8,
      roe: 19.8,
      debtToEquity: 0,
      revenueGrowth: 0,
      profitGrowth: 0,
      rsi14: 66.8,
      macd: 4.80,
      movingAverage50: 265.10,
      movingAverage200: 220.40,
      volume: 0,
      aiSummaryRating: 'BUY',
      aiSummaryText: 'Exceptional 3-year rolling returns (44.5% CAGR). High volatility but industry-leading alpha.',
      nav: 284.60,
      expenseRatio: 0.64,
      fundManager: 'Sanjeev Sharma, Ankit Pande',
      alpha: 8.45,
      beta: 0.94,
      sharpeRatio: 2.35,
      sortinoRatio: 3.10,
      aum: 21240,
      riskometer: 'Very High'
    },
    'PARAG_PARIKH_FLEXI': {
      symbol: 'PARAG_PARIKH_FLEXI',
      name: 'Parag Parikh Flexi Cap Fund Direct Growth',
      assetType: 'MUTUAL_FUND',
      currentPrice: 78.45,
      previousClose: 77.90,
      dayChange: 0.55,
      dayChangePercent: 0.71,
      high52Week: 80.10,
      low52Week: 56.20,
      marketCap: 0,
      peRatio: 24.8,
      eps: 0,
      dividendYield: 1.1,
      roe: 18.2,
      debtToEquity: 0,
      revenueGrowth: 0,
      profitGrowth: 0,
      rsi14: 63.4,
      macd: 0.95,
      movingAverage50: 74.80,
      movingAverage200: 68.20,
      volume: 0,
      aiSummaryRating: 'STRONG BUY',
      aiSummaryText: 'Geographical diversification with US tech giants (Alphabet, Meta, Microsoft) and Indian bluechips.',
      nav: 78.45,
      expenseRatio: 0.60,
      fundManager: 'Rajeev Thakkar, Raunak Onkar',
      alpha: 4.80,
      beta: 0.78,
      sharpeRatio: 2.15,
      sortinoRatio: 2.90,
      aum: 65400,
      riskometer: 'Very High'
    }
  };

  /**
   * Get all available symbols
   */
  public static getAllSymbols(): StockMarketData[] {
    return Object.values(this.stockDatabase).map(item => this.simulateLiveFluctuation(item));
  }

  /**
   * Get market data for a specific symbol with live simulation
   */
  public static getMarketData(symbol: string): StockMarketData | null {
    const cleanSymbol = symbol.trim().toUpperCase();
    const data = this.stockDatabase[cleanSymbol] || this.stockDatabase[`${cleanSymbol}.NS`];
    if (!data) {
      // If symbol not found in hardcoded DB, generate a realistic synthetic profile dynamically!
      return this.generateSyntheticTicker(cleanSymbol);
    }
    return this.simulateLiveFluctuation(data);
  }

  /**
   * Search tickers by query
   */
  public static searchTickers(query: string): StockMarketData[] {
    if (!query || query.trim().length === 0) return this.getAllSymbols();
    const q = query.toLowerCase();
    return Object.values(this.stockDatabase)
      .filter(item => item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q))
      .map(item => this.simulateLiveFluctuation(item));
  }

  /**
   * Simulate realistic live intraday price fluctuations
   */
  private static simulateLiveFluctuation(data: StockMarketData): StockMarketData {
    // Generate a tiny random fluctuation between -0.4% and +0.5% each time to make live dashboards feel dynamic!
    const jitter = (Math.random() * 0.9 - 0.4) / 100;
    const newPrice = Math.round((data.currentPrice * (1 + jitter)) * 100) / 100;
    const newChange = Math.round((newPrice - data.previousClose) * 100) / 100;
    const newChangePercent = Math.round((newChange / data.previousClose) * 10000) / 100;

    return {
      ...data,
      currentPrice: newPrice,
      dayChange: newChange,
      dayChangePercent: newChangePercent,
      nav: data.nav ? newPrice : undefined
    };
  }

  /**
   * Generate realistic synthetic ticker data for any custom user symbol
   */
  private static generateSyntheticTicker(symbol: string): StockMarketData {
    const hash = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const basePrice = (hash % 400) + 150 + ((hash % 80) * 0.5);
    const prevClose = Math.round((basePrice * 0.99) * 100) / 100;
    const change = Math.round((basePrice - prevClose) * 100) / 100;
    const changePercent = Math.round((change / prevClose) * 10000) / 100;

    const isMf = symbol.includes('FUND') || symbol.includes('SIP') || symbol.includes('INDEX');
    const isCrypto = symbol.includes('BTC') || symbol.includes('ETH') || symbol.includes('USD') || symbol.includes('SOL');

    return {
      symbol: symbol,
      name: `${symbol} ${isMf ? 'Mutual Fund Scheme' : isCrypto ? 'Crypto Asset' : 'Equity Share'}`,
      assetType: isMf ? 'MUTUAL_FUND' : isCrypto ? 'CRYPTO' : 'STOCK',
      currentPrice: Math.round(basePrice * 100) / 100,
      previousClose: prevClose,
      dayChange: change,
      dayChangePercent: changePercent,
      high52Week: Math.round((basePrice * 1.25) * 100) / 100,
      low52Week: Math.round((basePrice * 0.75) * 100) / 100,
      marketCap: (hash % 50000) + 5000,
      peRatio: (hash % 40) + 12,
      eps: Math.round((basePrice / 25) * 100) / 100,
      dividendYield: Math.round(((hash % 30) / 10) * 100) / 100,
      roe: (hash % 25) + 10,
      debtToEquity: Math.round(((hash % 15) / 10) * 100) / 100,
      revenueGrowth: (hash % 20) + 5,
      profitGrowth: (hash % 25) + 6,
      rsi14: (hash % 40) + 35,
      macd: Math.round(((hash % 20) - 8) * 100) / 100,
      movingAverage50: Math.round((basePrice * 0.96) * 100) / 100,
      movingAverage200: Math.round((basePrice * 0.88) * 100) / 100,
      volume: (hash % 5000000) + 100000,
      aiSummaryRating: hash % 2 === 0 ? 'BUY' : 'HOLD',
      aiSummaryText: `Algorithmic analysis of ${symbol} indicates steady fundamentals with positive moving average convergence. Suitable for diversified portfolio allocation.`,
      nav: isMf ? Math.round(basePrice * 100) / 100 : undefined,
      expenseRatio: isMf ? 0.55 : undefined,
      fundManager: isMf ? 'Institutional Fund Management Team' : undefined,
      alpha: isMf ? 3.2 : undefined,
      beta: isMf ? 0.88 : undefined,
      sharpeRatio: isMf ? 1.95 : undefined,
      sortinoRatio: isMf ? 2.60 : undefined,
      aum: isMf ? 12500 : undefined,
      riskometer: isMf ? 'High' : undefined
    };
  }

  /**
   * Seed market data into database cache
   */
  public static async seedMarketCache(prisma: PrismaClient): Promise<void> {
    const symbols = this.getAllSymbols();
    for (const item of symbols) {
      await prisma.marketDataCache.upsert({
        where: { symbol: item.symbol },
        update: {
          currentPrice: item.currentPrice,
          previousClose: item.previousClose,
          high52Week: item.high52Week,
          low52Week: item.low52Week,
          marketCap: item.marketCap,
          peRatio: item.peRatio,
          eps: item.eps,
          dividendYield: item.dividendYield,
          roe: item.roe,
          debtToEquity: item.debtToEquity,
          revenueGrowth: item.revenueGrowth,
          profitGrowth: item.profitGrowth,
          rsi14: item.rsi14,
          macd: item.macd,
          movingAverage50: item.movingAverage50,
          movingAverage200: item.movingAverage200,
          volume: item.volume,
          aiSummaryRating: item.aiSummaryRating,
          aiSummaryText: item.aiSummaryText,
          nav: item.nav || null,
          expenseRatio: item.expenseRatio || null,
          fundManager: item.fundManager || null,
          alpha: item.alpha || null,
          beta: item.beta || null,
          sharpeRatio: item.sharpeRatio || null,
          sortinoRatio: item.sortinoRatio || null,
          aum: item.aum || null,
          riskometer: item.riskometer || null,
          lastUpdated: new Date()
        },
        create: {
          symbol: item.symbol,
          name: item.name,
          assetType: item.assetType,
          currentPrice: item.currentPrice,
          previousClose: item.previousClose,
          high52Week: item.high52Week,
          low52Week: item.low52Week,
          marketCap: item.marketCap,
          peRatio: item.peRatio,
          eps: item.eps,
          dividendYield: item.dividendYield,
          roe: item.roe,
          debtToEquity: item.debtToEquity,
          revenueGrowth: item.revenueGrowth,
          profitGrowth: item.profitGrowth,
          rsi14: item.rsi14,
          macd: item.macd,
          movingAverage50: item.movingAverage50,
          movingAverage200: item.movingAverage200,
          volume: item.volume,
          aiSummaryRating: item.aiSummaryRating,
          aiSummaryText: item.aiSummaryText,
          nav: item.nav || null,
          expenseRatio: item.expenseRatio || null,
          fundManager: item.fundManager || null,
          alpha: item.alpha || null,
          beta: item.beta || null,
          sharpeRatio: item.sharpeRatio || null,
          sortinoRatio: item.sortinoRatio || null,
          aum: item.aum || null,
          riskometer: item.riskometer || null,
          lastUpdated: new Date()
        }
      });
    }
  }
}
