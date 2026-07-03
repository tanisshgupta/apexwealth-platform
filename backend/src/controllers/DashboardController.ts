import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { FinancialEngineService } from '../services/FinancialEngineService';
import { MarketDataService } from '../services/MarketDataService';

const prisma = new PrismaClient();

export class DashboardController {
  /**
   * Get complete dashboard summary and analytics
   */
  public static async getSummary(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { riskProfile: true }
      });

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      const assets = await prisma.asset.findMany({ where: { userId } });
      const liabilities = await prisma.liability.findMany({ where: { userId } });
      const transactions = await prisma.transaction.findMany({
        where: { userId },
        orderBy: { transactionDate: 'desc' },
        take: 50
      });

      // Update asset prices from simulated/live market data
      const updatedAssets = assets.map(asset => {
        if (asset.symbol) {
          const liveData = MarketDataService.getMarketData(asset.symbol);
          if (liveData) {
            return {
              ...asset,
              currentPrice: liveData.currentPrice,
              currentValue: asset.quantity * liveData.currentPrice
            };
          }
        }
        return asset;
      });

      const summary = FinancialEngineService.calculatePortfolioSummary(updatedAssets, liabilities, user.riskProfile);

      // Calculate XIRR from historical transactions + current portfolio value
      const cashFlows = transactions.map(t => ({
        date: t.transactionDate.toISOString(),
        amount: (t.type === 'BUY' || t.type === 'EXPENSE') ? -t.amount : t.amount
      }));
      // Add current portfolio ending value as positive cash flow today
      if (summary.totalAssets > 0) {
        cashFlows.push({ date: new Date().toISOString(), amount: summary.totalAssets });
      }
      const xirr = FinancialEngineService.calculateXIRR(cashFlows);
      const cagr = FinancialEngineService.calculateCAGR(summary.totalInvested, summary.totalAssets, 3); // Assume 3 yrs avg tenure

      // Generate 12-Month Historical Net Worth Growth Simulation for Area/Bar charts
      const monthlyGrowth: { month: string; netWorth: number; assets: number; liabilities: number }[] = [];
      const monthsList = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      const baseNetWorth = Math.max(100000, summary.netWorth * 0.78);
      const step = (summary.netWorth - baseNetWorth) / 11;

      monthsList.forEach((m, idx) => {
        const val = Math.round(baseNetWorth + (step * idx));
        monthlyGrowth.push({
          month: m,
          netWorth: val,
          assets: Math.round(val + summary.totalLiabilities),
          liabilities: Math.round(summary.totalLiabilities * (1 - idx * 0.015))
        });
      });

      // Sector / Sub-category Allocation
      const sectorMap: { [key: string]: number } = {};
      updatedAssets.forEach(a => {
        const sec = a.subCategory || a.category;
        sectorMap[sec] = (sectorMap[sec] || 0) + (a.quantity * a.currentPrice);
      });
      const sectorAllocation = Object.entries(sectorMap).map(([sector, value]) => ({
        sector,
        value,
        percentage: summary.totalAssets > 0 ? Math.round((value / summary.totalAssets) * 1000) / 10 : 0
      })).sort((a, b) => b.value - a.value);

      res.status(200).json({
        user: {
          name: user.name,
          email: user.email,
          preferredCurrency: user.preferredCurrency,
          theme: user.theme
        },
        summary: {
          ...summary,
          xirr,
          cagr
        },
        monthlyGrowth,
        sectorAllocation,
        recentTransactions: transactions.slice(0, 7)
      });
    } catch (err: any) {
      console.error('Get summary error:', err);
      res.status(500).json({ error: 'Failed to fetch dashboard summary' });
    }
  }

  /**
   * Get Live Market Tickers & Market Watch
   */
  public static async getMarketWatch(req: Request, res: Response): Promise<void> {
    try {
      const { query, symbol } = req.query;
      if (symbol) {
        const data = MarketDataService.getMarketData(String(symbol));
        res.status(200).json(data || {});
        return;
      }
      if (query) {
        const results = MarketDataService.searchTickers(String(query));
        res.status(200).json(results);
        return;
      }
      const all = MarketDataService.getAllSymbols();
      res.status(200).json(all);
    } catch (err: any) {
      console.error('Get market watch error:', err);
      res.status(500).json({ error: 'Failed to fetch market data' });
    }
  }
}
