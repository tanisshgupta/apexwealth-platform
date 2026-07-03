import { Asset, Liability, Transaction, RiskProfile } from '@prisma/client';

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
  debtToIncomeRatio: number; // %
  monthlySavings: number;
  monthlySavingsRate: number; // %
  emergencyFundMonths: number;
  financialHealthScore: number; // 0 to 100
  riskScore: number; // 0 to 100
  expectedRetirementCorpus: number;
  assetAllocation: AssetAllocationItem[];
}

export interface CashFlowItem {
  date: string;
  amount: number; // Negative for outflows (investments/purchases), positive for inflows (sales/current value)
}

export class FinancialEngineService {
  /**
   * Calculate complete portfolio metrics and financial health score
   */
  public static calculatePortfolioSummary(
    assets: Asset[],
    liabilities: Liability[],
    riskProfile: RiskProfile | null
  ): PortfolioSummary {
    // 1. Calculate Total Assets and Total Invested
    let totalAssets = 0;
    let totalInvested = 0;
    let cashBalance = 0;
    let todaysGainLoss = 0;

    const categoryMap: { [key: string]: number } = {};

    assets.forEach((asset) => {
      const value = asset.quantity * asset.currentPrice;
      const invested = asset.quantity * asset.buyPrice;
      totalAssets += value;
      totalInvested += invested;

      // Simulate a daily gain/loss (roughly +/- 0.8% of equity/MF/crypto value for live realism)
      if (['Stocks', 'Mutual Funds', 'Crypto', 'Gold', 'Silver'].includes(asset.category)) {
        // Deterministic daily change simulation based on asset symbol length / char code
        const hash = asset.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const dailyPercent = ((hash % 30) - 12) / 10; // between -1.2% and +1.8%
        todaysGainLoss += value * (dailyPercent / 100);
      }

      if (['Cash', 'Bank Accounts', 'Fixed Deposit'].includes(asset.category)) {
        cashBalance += value;
      }

      categoryMap[asset.category] = (categoryMap[asset.category] || 0) + value;
    });

    // 2. Calculate Total Liabilities and Monthly EMIs
    let totalLiabilities = 0;
    let totalMonthlyEmi = 0;

    liabilities.forEach((lib) => {
      totalLiabilities += lib.outstandingAmount;
      totalMonthlyEmi += lib.monthlyEmi;
    });

    // 3. Net Worth & Gain/Loss
    const netWorth = totalAssets - totalLiabilities;
    const totalGainLoss = totalAssets - totalInvested;
    const totalGainLossPercentage = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;
    const todaysGainLossPercentage = totalAssets > 0 ? (todaysGainLoss / totalAssets) * 100 : 0;

    // 4. Income, Savings, and Debt-to-Income
    const annualIncome = riskProfile?.annualIncome || 1200000; // Default 12 LPA if no profile
    const monthlyIncome = annualIncome / 12;
    const monthlyExpenses = riskProfile?.monthlyExpenses || 50000;

    const debtToIncomeRatio = monthlyIncome > 0 ? ((totalMonthlyEmi) / monthlyIncome) * 100 : 0;
    const monthlySavings = Math.max(0, monthlyIncome - monthlyExpenses - totalMonthlyEmi);
    const monthlySavingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

    // 5. Emergency Fund Coverage (Months)
    const monthlyOutflow = monthlyExpenses + totalMonthlyEmi;
    const emergencyFundMonths = monthlyOutflow > 0 ? Math.round((cashBalance / monthlyOutflow) * 10) / 10 : 0;

    // 6. Financial Health Score (0 - 100)
    let healthScore = 50; // Base score

    // Savings Rate Bonus (up to +20)
    if (monthlySavingsRate >= 30) healthScore += 20;
    else if (monthlySavingsRate >= 20) healthScore += 15;
    else if (monthlySavingsRate >= 10) healthScore += 10;

    // Emergency Fund Bonus (up to +20)
    if (emergencyFundMonths >= 6) healthScore += 20;
    else if (emergencyFundMonths >= 3) healthScore += 12;
    else if (emergencyFundMonths >= 1) healthScore += 5;

    // Debt to Income Penalty/Bonus (up to +15 or -20)
    if (debtToIncomeRatio === 0) healthScore += 15;
    else if (debtToIncomeRatio < 20) healthScore += 10;
    else if (debtToIncomeRatio > 50) healthScore -= 20;
    else if (debtToIncomeRatio > 35) healthScore -= 10;

    // Diversification Bonus (up to +15)
    const activeCategories = Object.keys(categoryMap).length;
    if (activeCategories >= 5) healthScore += 15;
    else if (activeCategories >= 3) healthScore += 10;
    else if (activeCategories >= 2) healthScore += 5;

    healthScore = Math.min(100, Math.max(0, healthScore));

    // 7. Expected Retirement Corpus (Future Value at Age 60)
    const age = riskProfile?.age || 30;
    const yearsToRetire = Math.max(1, 60 - age);
    const expectedReturnRate = (riskProfile?.expectedReturns || 12) / 100;
    const monthlyRate = expectedReturnRate / 12;
    const totalMonths = yearsToRetire * 12;

    // FV of existing assets growing at expectedReturnRate
    const fvExisting = totalAssets * Math.pow(1 + expectedReturnRate, yearsToRetire);
    // FV of monthly savings invested via SIP
    const fvSip = monthlyRate > 0 
      ? monthlySavings * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate)
      : monthlySavings * totalMonths;

    const expectedRetirementCorpus = Math.round(fvExisting + fvSip);

    // 8. Asset Allocation breakdown with colors
    const categoryColors: { [key: string]: string } = {
      'Stocks': 'hsl(217, 91%, 60%)',
      'Mutual Funds': 'hsl(142, 71%, 45%)',
      'Real Estate': 'hsl(38, 92%, 50%)',
      'Gold': 'hsl(48, 96%, 53%)',
      'Silver': 'hsl(200, 18%, 70%)',
      'Fixed Deposit': 'hsl(280, 67%, 60%)',
      'PPF': 'hsl(190, 90%, 50%)',
      'EPF': 'hsl(170, 80%, 45%)',
      'NPS': 'hsl(330, 80%, 60%)',
      'Crypto': 'hsl(15, 90%, 60%)',
      'Cash': 'hsl(120, 40%, 60%)',
      'Bank Accounts': 'hsl(210, 80%, 55%)',
      'Bonds': 'hsl(260, 60%, 65%)',
      'Other': 'hsl(0, 0%, 50%)'
    };

    const assetAllocation: AssetAllocationItem[] = Object.keys(categoryMap).map((cat) => ({
      category: cat,
      value: categoryMap[cat],
      percentage: totalAssets > 0 ? Math.round((categoryMap[cat] / totalAssets) * 1000) / 10 : 0,
      color: categoryColors[cat] || 'hsl(220, 20%, 50%)'
    })).sort((a, b) => b.value - a.value);

    return {
      totalAssets,
      totalLiabilities,
      netWorth,
      totalInvested,
      todaysGainLoss,
      todaysGainLossPercentage,
      totalGainLoss,
      totalGainLossPercentage,
      cashBalance,
      debtToIncomeRatio: Math.round(debtToIncomeRatio * 10) / 10,
      monthlySavings: Math.round(monthlySavings),
      monthlySavingsRate: Math.round(monthlySavingsRate * 10) / 10,
      emergencyFundMonths,
      financialHealthScore: Math.round(healthScore),
      riskScore: riskProfile?.riskScore || 65,
      expectedRetirementCorpus,
      assetAllocation
    };
  }

  /**
   * Calculate CAGR (Compound Annual Growth Rate)
   */
  public static calculateCAGR(beginningValue: number, endingValue: number, years: number): number {
    if (beginningValue <= 0 || endingValue <= 0 || years <= 0) return 0;
    const cagr = (Math.pow(endingValue / beginningValue, 1 / years) - 1) * 100;
    return Math.round(cagr * 100) / 100;
  }

  /**
   * Calculate XIRR (Extended Internal Rate of Return) using Newton-Raphson method
   */
  public static calculateXIRR(cashFlows: CashFlowItem[]): number {
    if (cashFlows.length < 2) return 0;

    // Sort cash flows by date
    const sortedFlows = [...cashFlows].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const t0 = new Date(sortedFlows[0].date).getTime();

    // Convert dates to fraction of years from start
    const flows = sortedFlows.map(cf => ({
      amount: cf.amount,
      years: (new Date(cf.date).getTime() - t0) / (1000 * 60 * 60 * 24 * 365.25)
    }));

    // Check if there is at least one positive and one negative cash flow
    const hasPositive = flows.some(f => f.amount > 0);
    const hasNegative = flows.some(f => f.amount < 0);
    if (!hasPositive || !hasNegative) return 0;

    // Newton-Raphson iteration
    let rate = 0.10; // Initial guess 10%
    const maxIterations = 50;
    const tolerance = 1e-6;

    for (let i = 0; i < maxIterations; i++) {
      let npv = 0;
      let dNpv = 0;

      for (const flow of flows) {
        const factor = Math.pow(1 + rate, flow.years);
        npv += flow.amount / factor;
        if (flow.years !== 0) {
          dNpv -= (flow.years * flow.amount) / (factor * (1 + rate));
        }
      }

      if (Math.abs(npv) < tolerance) {
        return Math.round(rate * 10000) / 100; // Return as percentage e.g., 14.52%
      }

      if (dNpv === 0) break;
      const nextRate = rate - npv / dNpv;

      // Prevent rate from dropping below -99%
      if (nextRate <= -0.99) {
        rate = -0.99;
      } else {
        rate = nextRate;
      }
    }

    return Math.round(rate * 10000) / 100;
  }

  /**
   * Calculate Required Monthly SIP for a Goal
   */
  public static calculateRequiredSIP(
    targetAmount: number,
    currentAmount: number,
    targetDate: Date,
    annualReturnRate: number = 12,
    inflationRate: number = 6
  ): { monthlySipRequired: number; inflationAdjustedTarget: number; monthsRemaining: number } {
    const now = new Date();
    const monthsRemaining = Math.max(1, Math.round((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.44)));
    const yearsRemaining = monthsRemaining / 12;

    // Adjust target amount for inflation
    const inflationAdjustedTarget = Math.round(targetAmount * Math.pow(1 + (inflationRate / 100), yearsRemaining));

    // Future value of current savings growing at annualReturnRate
    const rMonthly = (annualReturnRate / 100) / 12;
    const fvCurrent = currentAmount * Math.pow(1 + rMonthly, monthsRemaining);

    const shortfall = Math.max(0, inflationAdjustedTarget - fvCurrent);
    if (shortfall === 0 || rMonthly === 0) {
      return { monthlySipRequired: 0, inflationAdjustedTarget, monthsRemaining };
    }

    // PMT formula: PMT = (FV * r) / ((1 + r)^n - 1) / (1 + r)
    const monthlySipRequired = Math.round(
      (shortfall * rMonthly) / ((Math.pow(1 + rMonthly, monthsRemaining) - 1) * (1 + rMonthly))
    );

    return {
      monthlySipRequired,
      inflationAdjustedTarget,
      monthsRemaining
    };
  }
}
