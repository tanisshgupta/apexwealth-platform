import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

export interface AssetAllocationItem {
  category: string;
  value: number;
  percentage: number;
  color: string;
}

export interface PortfolioSummary {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  totalInvested: number;
  todaysGainLoss: number;
  todaysGainLossPercentage: number;
  totalGainLoss: number;
  totalGainLossPercentage: number;
  cashBalance: number;
  debtToIncomeRatio: number;
  monthlySavings: number;
  monthlySavingsRate: number;
  emergencyFundMonths: number;
  financialHealthScore: number;
  riskScore: number;
  expectedRetirementCorpus: number;
  assetAllocation: AssetAllocationItem[];
  xirr: number;
  cagr: number;
}

interface PortfolioContextType {
  summary: PortfolioSummary | null;
  monthlyGrowth: any[];
  sectorAllocation: any[];
  recentTransactions: any[];
  marketWatch: any[];
  isLoading: boolean;
  currencySymbol: string;
  formatCurrency: (amount: number) => string;
  refreshPortfolio: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [monthlyGrowth, setMonthlyGrowth] = useState<any[]>([]);
  const [sectorAllocation, setSectorAllocation] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [marketWatch, setMarketWatch] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const currencySymbol = user?.preferredCurrency === 'USD' ? '$' : '₹';

  const formatCurrency = useCallback((amount: number): string => {
    if (amount === undefined || amount === null || isNaN(amount)) return `${currencySymbol}0`;
    const val = user?.preferredCurrency === 'USD' ? amount / 83.5 : amount;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: user?.preferredCurrency === 'USD' ? 'USD' : 'INR',
      maximumFractionDigits: 0
    }).format(Math.round(val)).replace('INR', '₹').replace('USD', '$');
  }, [user?.preferredCurrency, currencySymbol]);

  const refreshPortfolio = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const [summaryRes, marketRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/market-watch')
      ]);

      setSummary(summaryRes.data.summary);
      setMonthlyGrowth(summaryRes.data.monthlyGrowth || []);
      setSectorAllocation(summaryRes.data.sectorAllocation || []);
      setRecentTransactions(summaryRes.data.recentTransactions || []);
      setMarketWatch(marketRes.data || []);
    } catch (err) {
      console.error('Failed to refresh portfolio data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshPortfolio();
    // Auto-refresh market data every 45 seconds
    const interval = setInterval(() => {
      if (isAuthenticated) refreshPortfolio();
    }, 45000);
    return () => clearInterval(interval);
  }, [refreshPortfolio, isAuthenticated]);

  return (
    <PortfolioContext.Provider
      value={{
        summary,
        monthlyGrowth,
        sectorAllocation,
        recentTransactions,
        marketWatch,
        isLoading,
        currencySymbol,
        formatCurrency,
        refreshPortfolio
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) throw new Error('usePortfolio must be used within a PortfolioProvider');
  return context;
};
