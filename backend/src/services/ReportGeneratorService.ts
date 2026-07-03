import { Asset, Liability, Transaction, User, RiskProfile } from '@prisma/client';
import { FinancialEngineService } from './FinancialEngineService';

export interface GeneratedReport {
  title: string;
  reportType: string;
  format: 'PDF' | 'EXCEL' | 'CSV' | 'JSON';
  generatedAt: Date;
  content: string; // Formatted CSV string or JSON string or HTML string
  fileName: string;
}

export class ReportGeneratorService {
  /**
   * Generate CSV/JSON Report for Net Worth Summary
   */
  public static generateNetWorthReport(
    user: User,
    assets: Asset[],
    liabilities: Liability[],
    riskProfile: RiskProfile | null,
    format: 'CSV' | 'JSON' | 'PDF' = 'CSV'
  ): GeneratedReport {
    const summary = FinancialEngineService.calculatePortfolioSummary(assets, liabilities, riskProfile);
    const dateStr = new Date().toISOString().split('T')[0];

    if (format === 'JSON') {
      return {
        title: `Net Worth Report - ${user.name}`,
        reportType: 'Net Worth',
        format: 'JSON',
        generatedAt: new Date(),
        content: JSON.stringify({ user: user.name, generatedDate: dateStr, summary, assetsCount: assets.length, liabilitiesCount: liabilities.length }, null, 2),
        fileName: `net_worth_report_${dateStr}.json`
      };
    }

    // CSV format
    let csv = `ApexWealth Portfolio Report - Net Worth Statement\n`;
    csv += `User:,${user.name},Email:,${user.email},Date:,${dateStr}\n\n`;
    csv += `EXECUTIVE SUMMARY\n`;
    csv += `Metric,Value (INR)\n`;
    csv += `Total Assets,${summary.totalAssets.toFixed(2)}\n`;
    csv += `Total Liabilities,${summary.totalLiabilities.toFixed(2)}\n`;
    csv += `Net Worth,${summary.netWorth.toFixed(2)}\n`;
    csv += `Total Invested Principal,${summary.totalInvested.toFixed(2)}\n`;
    csv += `Total Unrealized Gain/Loss,${summary.totalGainLoss.toFixed(2)} (${summary.totalGainLossPercentage.toFixed(2)}%)\n`;
    csv += `Cash & Bank Balance,${summary.cashBalance.toFixed(2)}\n`;
    csv += `Monthly Savings Rate,${summary.monthlySavingsRate}%\n`;
    csv += `Debt to Income Ratio,${summary.debtToIncomeRatio}%\n`;
    csv += `Emergency Fund Coverage,${summary.emergencyFundMonths} Months\n`;
    csv += `Financial Health Score,${summary.financialHealthScore} / 100\n\n`;

    csv += `ASSET ALLOCATION BREAKDOWN\n`;
    csv += `Category,Value (INR),Percentage (%)\n`;
    summary.assetAllocation.forEach(a => {
      csv += `"${a.category}",${a.value.toFixed(2)},${a.percentage}%\n`;
    });
    csv += `\n`;

    csv += `DETAILED ASSETS LIST\n`;
    csv += `Category,Name,Symbol,Quantity,Buy Price,Current Price,Total Value,Gain/Loss\n`;
    assets.forEach(asset => {
      const val = asset.quantity * asset.currentPrice;
      const inv = asset.quantity * asset.buyPrice;
      const gain = val - inv;
      csv += `"${asset.category}","${asset.name}","${asset.symbol || ''}",${asset.quantity},${asset.buyPrice},${asset.currentPrice},${val.toFixed(2)},${gain.toFixed(2)}\n`;
    });
    csv += `\n`;

    csv += `DETAILED LIABILITIES LIST\n`;
    csv += `Category,Name,Lender,Original Amount,Outstanding Amount,Interest Rate (%),Monthly EMI\n`;
    liabilities.forEach(lib => {
      csv += `"${lib.category}","${lib.name}","${lib.lenderName}",${lib.originalAmount},${lib.outstandingAmount},${lib.interestRate}%,${lib.monthlyEmi}\n`;
    });

    return {
      title: `Net Worth Report - ${user.name}`,
      reportType: 'Net Worth',
      format: format === 'PDF' ? 'PDF' : 'CSV',
      generatedAt: new Date(),
      content: csv,
      fileName: `net_worth_report_${dateStr}.${format === 'PDF' ? 'csv' : 'csv'}`
    };
  }

  /**
   * Generate Tax & Capital Gains Report
   */
  public static generateTaxReport(user: User, transactions: Transaction[], assets: Asset[]): GeneratedReport {
    const dateStr = new Date().toISOString().split('T')[0];
    let csv = `ApexWealth Tax & Capital Gains Statement (FY 2026-27)\n`;
    csv += `User:,${user.name},Date:,${dateStr}\n\n`;

    csv += `SECTION 80C & ELSS INVESTMENTS\n`;
    csv += `Date,Asset Name,Category,Amount Invested (INR)\n`;
    let total80c = 0;
    assets.filter(a => a.category === 'PPF' || a.category === 'EPF' || a.name.toLowerCase().includes('tax') || a.name.toLowerCase().includes('elss')).forEach(a => {
      const val = a.quantity * a.buyPrice;
      total80c += val;
      csv += `${a.purchaseDate.toISOString().split('T')[0]},"${a.name}","${a.category}",${val.toFixed(2)}\n`;
    });
    csv += `Total Eligible Section 80C Invested:,${total80c.toFixed(2)} (Max Limit: 150000.00)\n\n`;

    csv += `REALIZED CAPITAL GAINS FROM TRANSACTIONS\n`;
    csv += `Date,Type,Category,Amount (INR),Description\n`;
    let totalSales = 0;
    let totalDividends = 0;
    transactions.filter(t => t.type === 'SELL' || t.type === 'DIVIDEND' || t.type === 'INTEREST').forEach(t => {
      if (t.type === 'SELL') totalSales += t.amount;
      if (t.type === 'DIVIDEND' || t.type === 'INTEREST') totalDividends += t.amount;
      csv += `${t.transactionDate.toISOString().split('T')[0]},${t.type},"${t.category}",${t.amount.toFixed(2)},"${t.description || ''}"\n`;
    });
    csv += `\nTotal Realized Sales Inflows:,${totalSales.toFixed(2)}\n`;
    csv += `Total Dividends & Interest Income:,${totalDividends.toFixed(2)}\n`;

    return {
      title: `Tax Report - ${user.name}`,
      reportType: 'Tax Report',
      format: 'CSV',
      generatedAt: new Date(),
      content: csv,
      fileName: `tax_report_${dateStr}.csv`
    };
  }
}
