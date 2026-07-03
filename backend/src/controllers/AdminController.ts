import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { FinancialEngineService } from '../services/FinancialEngineService';

const prisma = new PrismaClient();

export class AdminController {
  /**
   * Get all users with summary metrics
   */
  public static async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        include: {
          assets: true,
          liabilities: true,
          riskProfile: true
        },
        orderBy: { createdAt: 'desc' }
      });

      const formattedUsers = users.map(user => {
        const summary = FinancialEngineService.calculatePortfolioSummary(user.assets, user.liabilities, user.riskProfile);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          preferredCurrency: user.preferredCurrency,
          createdAt: user.createdAt,
          netWorth: summary.netWorth,
          totalAssets: summary.totalAssets,
          totalLiabilities: summary.totalLiabilities,
          riskCategory: user.riskProfile?.riskCategory || 'Not Profiled',
          healthScore: summary.financialHealthScore
        };
      });

      res.status(200).json(formattedUsers);
    } catch (err: any) {
      console.error('Get all users error:', err);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  }

  /**
   * Delete a user by ID
   */
  public static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      if (!userId) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      await prisma.user.delete({
        where: { id: userId }
      });

      res.status(200).json({ message: 'User and associated portfolio deleted successfully' });
    } catch (err: any) {
      console.error('Delete user error:', err);
      res.status(500).json({ error: 'Failed to delete user' });
    }
  }

  /**
   * Update user role or status
   */
  public static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { role, name, preferredCurrency } = req.body;

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(role && { role }),
          ...(name && { name }),
          ...(preferredCurrency && { preferredCurrency })
        }
      });

      res.status(200).json({ message: 'User updated successfully', user: updatedUser });
    } catch (err: any) {
      console.error('Update user error:', err);
      res.status(500).json({ error: 'Failed to update user' });
    }
  }

  /**
   * Get Platform Analytics & Aggregated Statistics
   */
  public static async getPlatformAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        include: { assets: true, liabilities: true, riskProfile: true }
      });
      const allAssets = await prisma.asset.findMany();
      const allTransactions = await prisma.transaction.findMany();
      const allRecommendations = await prisma.recommendation.findMany();

      const totalUsers = users.length;
      let totalAssetsManaged = 0;
      let totalInvestments = 0;
      let totalLiabilitiesManaged = 0;

      const riskDistribution: { [key: string]: number } = {
        'Conservative': 0,
        'Moderate': 0,
        'Aggressive': 0,
        'Very Aggressive': 0,
        'Unprofiled': 0
      };

      const assetCategoryDistribution: { [key: string]: number } = {};
      const stockFrequency: { [symbol: string]: { name: string; count: number; totalValue: number } } = {};
      const mfFrequency: { [symbol: string]: { name: string; count: number; totalValue: number } } = {};

      users.forEach(user => {
        const summary = FinancialEngineService.calculatePortfolioSummary(user.assets, user.liabilities, user.riskProfile);
        totalAssetsManaged += summary.totalAssets;
        totalInvestments += summary.totalInvested;
        totalLiabilitiesManaged += summary.totalLiabilities;

        const rCat = user.riskProfile?.riskCategory || 'Unprofiled';
        riskDistribution[rCat] = (riskDistribution[rCat] || 0) + 1;
      });

      allAssets.forEach(asset => {
        const val = asset.quantity * asset.currentPrice;
        assetCategoryDistribution[asset.category] = (assetCategoryDistribution[asset.category] || 0) + val;

        if (asset.category === 'Stocks' && asset.symbol) {
          if (!stockFrequency[asset.symbol]) stockFrequency[asset.symbol] = { name: asset.name, count: 0, totalValue: 0 };
          stockFrequency[asset.symbol].count += 1;
          stockFrequency[asset.symbol].totalValue += val;
        }
        if (asset.category === 'Mutual Funds' && asset.symbol) {
          if (!mfFrequency[asset.symbol]) mfFrequency[asset.symbol] = { name: asset.name, count: 0, totalValue: 0 };
          mfFrequency[asset.symbol].count += 1;
          mfFrequency[asset.symbol].totalValue += val;
        }
      });

      const averageNetWorth = totalUsers > 0 ? (totalAssetsManaged - totalLiabilitiesManaged) / totalUsers : 0;

      const mostPopularStocks = Object.entries(stockFrequency)
        .map(([symbol, data]) => ({ symbol, ...data }))
        .sort((a, b) => b.totalValue - a.totalValue)
        .slice(0, 5);

      const mostPopularMutualFunds = Object.entries(mfFrequency)
        .map(([symbol, data]) => ({ symbol, ...data }))
        .sort((a, b) => b.totalValue - a.totalValue)
        .slice(0, 5);

      // System Health metrics simulation
      const systemHealth = {
        databaseStatus: 'OPERATIONAL',
        databaseLatencyMs: 14,
        apiUptimePercentage: 99.98,
        aiEngineStatus: 'OPERATIONAL (Heuristic & OpenAI Ready)',
        activeWebSocketConnections: Math.max(12, Math.round(totalUsers * 1.8)),
        memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        lastBackupTimestamp: new Date(Date.now() - 3600000 * 4).toISOString()
      };

      // Simulated Revenue Analytics (e.g. 0.25% Advisory Fee + Premium Subscriptions)
      const annualAdvisoryRevenue = Math.round(totalAssetsManaged * 0.0025);
      const monthlyRecurringRevenue = Math.round((totalUsers * 499) + (annualAdvisoryRevenue / 12));

      res.status(200).json({
        totalUsers,
        totalAssetsManaged: Math.round(totalAssetsManaged),
        totalInvestments: Math.round(totalInvestments),
        totalLiabilitiesManaged: Math.round(totalLiabilitiesManaged),
        averageNetWorth: Math.round(averageNetWorth),
        riskDistribution,
        assetCategoryDistribution,
        mostPopularStocks,
        mostPopularMutualFunds,
        dailyActiveUsers: Math.round(totalUsers * 0.75),
        revenueAnalytics: {
          monthlyRecurringRevenue,
          annualAdvisoryRevenue,
          premiumSubscribers: Math.round(totalUsers * 0.65),
          averageRevenuePerUser: Math.round(monthlyRecurringRevenue / Math.max(1, totalUsers))
        },
        systemHealth,
        recommendationsCount: allRecommendations.length,
        transactionsCount: allTransactions.length
      });
    } catch (err: any) {
      console.error('Get platform analytics error:', err);
      res.status(500).json({ error: 'Failed to fetch platform analytics' });
    }
  }

  /**
   * Manage AI Recommendations (CRUD)
   */
  public static async createRecommendation(req: Request, res: Response): Promise<void> {
    try {
      const {
        assetClass, title, symbol, whyRecommended, riskLevel,
        expectedReturn, volatility, investmentHorizon, pros, cons,
        suggestedAllocationPercent, confidenceScore, alternativeOptions, currentPrice, targetPrice
      } = req.body;

      const newReco = await prisma.recommendation.create({
        data: {
          assetClass,
          title,
          symbol: symbol || null,
          whyRecommended,
          riskLevel,
          expectedReturn: Number(expectedReturn),
          volatility,
          investmentHorizon,
          pros: JSON.stringify(pros || []),
          cons: JSON.stringify(cons || []),
          suggestedAllocationPercent: Number(suggestedAllocationPercent),
          confidenceScore: Number(confidenceScore || 85),
          alternativeOptions: JSON.stringify(alternativeOptions || []),
          currentPrice: currentPrice ? Number(currentPrice) : null,
          targetPrice: targetPrice ? Number(targetPrice) : null
        }
      });

      res.status(201).json(newReco);
    } catch (err: any) {
      console.error('Create recommendation error:', err);
      res.status(500).json({ error: 'Failed to create recommendation' });
    }
  }

  public static async deleteRecommendation(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await prisma.recommendation.delete({ where: { id } });
      res.status(200).json({ message: 'Recommendation deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to delete recommendation' });
    }
  }
}
