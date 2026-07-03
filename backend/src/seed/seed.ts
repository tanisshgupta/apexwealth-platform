import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { MarketDataService } from '../services/MarketDataService';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting ApexWealth database seeding...');

  // 1. Clear existing data
  await prisma.aIChat.deleteMany();
  await prisma.report.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.recommendation.deleteMany();
  await prisma.riskProfile.deleteMany();
  await prisma.liability.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.user.deleteMany();
  await prisma.marketDataCache.deleteMany();

  // 2. Seed Market Data Cache
  console.log('📊 Seeding Market Data Cache...');
  await MarketDataService.seedMarketCache(prisma);

  // 3. Create Admin Account
  console.log('👑 Creating Admin Account...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'ApexWealth Administrator',
      email: 'admin@apexwealth.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
      phone: '+91 9876543210',
      preferredCurrency: 'INR',
      theme: 'dark'
    }
  });

  // 4. Create Demo User Account
  console.log('👤 Creating Demo User Account...');
  const userPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      name: 'Aarav Sharma',
      email: 'user@apexwealth.com',
      passwordHash: userPassword,
      role: 'USER',
      phone: '+91 9123456789',
      preferredCurrency: 'INR',
      theme: 'dark'
    }
  });

  await prisma.user.create({
    data: {
      name: 'ApexWealth Admin (Alt)',
      email: 'admin@zerodhawellth.in',
      passwordHash: adminPassword,
      role: 'ADMIN',
      phone: '+91 9876543211',
      preferredCurrency: 'INR',
      theme: 'dark'
    }
  });

  await prisma.user.create({
    data: {
      name: 'Aarav Sharma (Alt)',
      email: 'demo@zerodhawellth.in',
      passwordHash: userPassword,
      role: 'USER',
      phone: '+91 9123456780',
      preferredCurrency: 'INR',
      theme: 'dark'
    }
  });

  // 5. Create Risk Profile for Aarav
  console.log('🛡️ Creating Risk Profile...');
  await prisma.riskProfile.create({
    data: {
      userId: user.id,
      age: 34,
      occupation: 'Lead Solutions Architect',
      annualIncome: 2400000, // 24 LPA
      dependents: 2,
      monthlyExpenses: 80000,
      investmentHorizon: 'Long Term (7+ yrs)',
      emergencyFundMonths: 6.5,
      pastExperience: 'Advanced',
      marketCrashReaction: 'Buy More',
      investmentObjective: 'Aggressive Growth',
      liquidityRequirement: 'Medium',
      expectedReturns: 15.5,
      riskAppetite: 'High',
      riskScore: 76,
      riskCategory: 'Aggressive'
    }
  });

  // 6. Create Assets
  console.log('📈 Seeding Portfolio Assets...');
  const assetsData = [
    {
      category: 'Stocks',
      subCategory: 'Large Cap',
      name: 'Reliance Industries Ltd.',
      symbol: 'RELIANCE.NS',
      quantity: 150,
      buyPrice: 2450.00,
      currentPrice: 3125.40,
      purchaseDate: new Date('2023-04-15'),
      institutionName: 'Zerodha Broking Ltd.'
    },
    {
      category: 'Stocks',
      subCategory: 'IT & Tech',
      name: 'Tata Consultancy Services Ltd.',
      symbol: 'TCS.NS',
      quantity: 80,
      buyPrice: 3400.00,
      currentPrice: 4210.80,
      purchaseDate: new Date('2022-11-10'),
      institutionName: 'Zerodha Broking Ltd.'
    },
    {
      category: 'Stocks',
      subCategory: 'Banking',
      name: 'HDFC Bank Ltd.',
      symbol: 'HDFCBANK.NS',
      quantity: 250,
      buyPrice: 1520.00,
      currentPrice: 1680.25,
      purchaseDate: new Date('2023-08-20'),
      institutionName: 'Groww'
    },
    {
      category: 'Stocks',
      subCategory: 'US Tech',
      name: 'Apple Inc.',
      symbol: 'AAPL',
      quantity: 40,
      buyPrice: 175.50 * 83.5, // Convert USD to INR
      currentPrice: 228.50 * 83.5,
      purchaseDate: new Date('2023-01-12'),
      institutionName: 'INDmoney Global'
    },
    {
      category: 'Stocks',
      subCategory: 'AI & Semiconductors',
      name: 'NVIDIA Corporation',
      symbol: 'NVDA',
      quantity: 50,
      buyPrice: 45.20 * 83.5,
      currentPrice: 126.80 * 83.5,
      purchaseDate: new Date('2023-05-05'),
      institutionName: 'INDmoney Global'
    },
    {
      category: 'Mutual Funds',
      subCategory: 'Index Fund',
      name: 'UTI Nifty 50 Index Fund Direct Growth',
      symbol: 'NIFTY_50_INDEX',
      quantity: 5400,
      buyPrice: 142.50,
      currentPrice: 165.40,
      purchaseDate: new Date('2021-06-01'),
      institutionName: 'Coin by Zerodha'
    },
    {
      category: 'Mutual Funds',
      subCategory: 'Small Cap',
      name: 'Quant Small Cap Fund Direct Growth',
      symbol: 'QUANT_SMALL_CAP',
      quantity: 2800,
      buyPrice: 185.20,
      currentPrice: 284.60,
      purchaseDate: new Date('2022-03-15'),
      institutionName: 'Coin by Zerodha'
    },
    {
      category: 'Real Estate',
      subCategory: 'Apartment',
      name: '3-BHK Luxury Apartment in Whitefield',
      symbol: null,
      quantity: 1,
      buyPrice: 12500000, // 1.25 Cr
      currentPrice: 15800000, // 1.58 Cr
      purchaseDate: new Date('2020-09-10'),
      institutionName: 'Prestige Group Residential'
    },
    {
      category: 'Gold',
      subCategory: 'Sovereign Gold Bond',
      name: 'Sovereign Gold Bond Series V 2029',
      symbol: 'GOLD',
      quantity: 50, // 50 grams
      buyPrice: 5120.00,
      currentPrice: 7245.00, // per gram
      purchaseDate: new Date('2021-10-15'),
      institutionName: 'Reserve Bank of India'
    },
    {
      category: 'Crypto',
      subCategory: 'Digital Gold',
      name: 'Bitcoin USD',
      symbol: 'BTC-USD',
      quantity: 0.35,
      buyPrice: 38400 * 83.5,
      currentPrice: 63450 * 83.5,
      purchaseDate: new Date('2023-11-20'),
      institutionName: 'WazirX / CoinDCX'
    },
    {
      category: 'Bank Accounts',
      subCategory: 'Salary & Savings',
      name: 'HDFC Bank Preferred Salary Account',
      symbol: null,
      quantity: 1,
      buyPrice: 520000,
      currentPrice: 520000,
      purchaseDate: new Date('2024-01-01'),
      institutionName: 'HDFC Bank Ltd.'
    },
    {
      category: 'PPF',
      subCategory: 'Tax Saving',
      name: 'Public Provident Fund (PPF)',
      symbol: null,
      quantity: 1,
      buyPrice: 650000,
      currentPrice: 780450,
      purchaseDate: new Date('2018-04-01'),
      institutionName: 'State Bank of India'
    }
  ];

  const createdAssets = [];
  for (const a of assetsData) {
    const asset = await prisma.asset.create({
      data: {
        userId: user.id,
        category: a.category,
        subCategory: a.subCategory,
        name: a.name,
        symbol: a.symbol,
        quantity: a.quantity,
        buyPrice: a.buyPrice,
        currentPrice: a.currentPrice,
        purchaseDate: a.purchaseDate,
        institutionName: a.institutionName
      }
    });
    createdAssets.push(asset);
  }

  // 7. Create Liabilities
  console.log('🏦 Seeding Liabilities...');
  const homeLoan = await prisma.liability.create({
    data: {
      userId: user.id,
      category: 'Home Loan',
      name: 'Whitefield Apartment Home Loan',
      lenderName: 'HDFC Bank Home Finance',
      originalAmount: 8500000, // 85 Lakhs
      outstandingAmount: 6850000,
      interestRate: 8.45,
      monthlyEmi: 74250,
      startDate: new Date('2020-10-01'),
      endDate: new Date('2040-10-01'),
      notes: 'Floating interest rate linked to RBI Repo rate.'
    }
  });

  const carLoan = await prisma.liability.create({
    data: {
      userId: user.id,
      category: 'Car Loan',
      name: 'Tata Nexon EV Max Loan',
      lenderName: 'State Bank of India',
      originalAmount: 1400000,
      outstandingAmount: 620000,
      interestRate: 8.85,
      monthlyEmi: 28900,
      startDate: new Date('2022-05-15'),
      endDate: new Date('2027-05-15'),
      notes: 'EV subsidy applied.'
    }
  });

  // 8. Create Transactions
  console.log('💳 Seeding Past Transactions...');
  const txData = [
    {
      type: 'SALARY',
      category: 'Income',
      amount: 200000,
      date: new Date('2026-06-01'),
      description: 'Monthly Salary Credit - TCS Solutions'
    },
    {
      type: 'BUY',
      category: 'Mutual Funds',
      amount: 45000,
      date: new Date('2026-06-05'),
      description: 'Monthly SIP - UTI Nifty 50 & Quant Small Cap',
      assetId: createdAssets[5].id
    },
    {
      type: 'EMI',
      category: 'Home Loan',
      amount: 74250,
      date: new Date('2026-06-10'),
      description: 'Home Loan Monthly EMI Debit',
      liabilityId: homeLoan.id
    },
    {
      type: 'DIVIDEND',
      category: 'Stocks',
      amount: 8500,
      date: new Date('2026-06-15'),
      description: 'Dividend Payout - Reliance Industries Ltd.',
      assetId: createdAssets[0].id
    },
    {
      type: 'BUY',
      category: 'Stocks',
      amount: 62500,
      date: new Date('2026-06-20'),
      description: 'Accumulated 20 shares of Reliance on dip',
      assetId: createdAssets[0].id
    },
    {
      type: 'EMI',
      category: 'Car Loan',
      amount: 28900,
      date: new Date('2026-06-25'),
      description: 'Car Loan Monthly EMI Debit',
      liabilityId: carLoan.id
    }
  ];

  for (const t of txData) {
    await prisma.transaction.create({
      data: {
        userId: user.id,
        assetId: t.assetId || null,
        liabilityId: t.liabilityId || null,
        type: t.type,
        category: t.category,
        amount: t.amount,
        transactionDate: t.date,
        description: t.description
      }
    });
  }

  // 9. Create Financial Goals
  console.log('🎯 Seeding Financial Goals...');
  await prisma.goal.createMany({
    data: [
      {
        userId: user.id,
        category: 'Retirement',
        title: 'Financial Independence & Early Retirement (FIRE)',
        targetAmount: 80000000, // 8 Crores
        currentAmount: 24500000,
        targetDate: new Date('2042-01-01'),
        expectedInflationRate: 6.0,
        expectedReturnRate: 14.5,
        monthlySipRequired: 68500,
        probabilityOfSuccess: 92,
        recommendedEquityPercent: 75,
        recommendedDebtPercent: 15,
        recommendedGoldPercent: 10
      },
      {
        userId: user.id,
        category: 'Education',
        title: 'Child Higher Education Fund (US/UK University)',
        targetAmount: 15000000, // 1.5 Cr
        currentAmount: 3200000,
        targetDate: new Date('2038-06-01'),
        expectedInflationRate: 8.0,
        expectedReturnRate: 13.5,
        monthlySipRequired: 34200,
        probabilityOfSuccess: 88,
        recommendedEquityPercent: 65,
        recommendedDebtPercent: 25,
        recommendedGoldPercent: 10
      },
      {
        userId: user.id,
        category: 'Travel',
        title: '2-Month European Family Vacation',
        targetAmount: 1200000, // 12 Lakhs
        currentAmount: 450000,
        targetDate: new Date('2028-05-01'),
        expectedInflationRate: 5.5,
        expectedReturnRate: 10.0,
        monthlySipRequired: 28400,
        probabilityOfSuccess: 95,
        recommendedEquityPercent: 30,
        recommendedDebtPercent: 60,
        recommendedGoldPercent: 10
      }
    ]
  });

  // 10. Seed System Recommendations
  console.log('🤖 Seeding AI Recommendations...');
  await prisma.recommendation.createMany({
    data: [
      {
        assetClass: 'Mutual Funds',
        title: 'Quant Small Cap & Mid Cap Direct Fund',
        symbol: 'QUANT_SMALL_CAP',
        whyRecommended: 'Industry-leading alpha generation with robust risk-adjusted rolling returns in high-growth Indian sectors.',
        riskLevel: 'Very High',
        expectedReturn: 18.5,
        volatility: 'High',
        investmentHorizon: '5+ Years',
        pros: JSON.stringify(['High alpha generation', 'Aggressive stock selection']),
        cons: JSON.stringify(['High short-term volatility', 'Sector concentration']),
        suggestedAllocationPercent: 30,
        confidenceScore: 94,
        alternativeOptions: JSON.stringify(['Parag Parikh Flexi Cap Fund', 'HDFC Mid-Cap Opportunities Fund']),
        currentPrice: 284.60,
        targetPrice: 360.00
      },
      {
        assetClass: 'Stocks',
        title: 'HDFC Bank Ltd. (Banking & Financial Services)',
        symbol: 'HDFCBANK.NS',
        whyRecommended: 'Trading at an attractive valuation relative to historical averages. Post-merger synergy will drive sustained deposit growth.',
        riskLevel: 'Moderate',
        expectedReturn: 16.0,
        volatility: 'Medium',
        investmentHorizon: '3-5 Years',
        pros: JSON.stringify(['Private banking market leader', 'Undervalued PE ratio (18.5x)', 'Strong CASA ratio']),
        cons: JSON.stringify(['Near-term deposit margin pressure']),
        suggestedAllocationPercent: 20,
        confidenceScore: 88,
        alternativeOptions: JSON.stringify(['ICICI Bank Ltd.', 'State Bank of India']),
        currentPrice: 1680.25,
        targetPrice: 2050.00
      },
      {
        assetClass: 'Gold',
        title: 'Sovereign Gold Bonds (SGB) & 24K Gold ETFs',
        symbol: 'GOLD',
        whyRecommended: 'Essential hedge against equity market drawdowns and inflation. SGBs provide an additional 2.5% annual interest tax-free on maturity.',
        riskLevel: 'Low',
        expectedReturn: 9.5,
        volatility: 'Low',
        investmentHorizon: '5-8 Years',
        pros: JSON.stringify(['Inflation hedge', 'Zero credit risk', '2.5% extra annual coupon']),
        cons: JSON.stringify(['Lower returns during aggressive equity bull markets']),
        suggestedAllocationPercent: 10,
        confidenceScore: 95,
        alternativeOptions: JSON.stringify(['Nippon India Gold BEES ETF', 'SBI Gold Fund']),
        currentPrice: 72450.00,
        targetPrice: 80000.00
      }
    ]
  });

  // 11. Create Sample AI Chat History
  console.log('💬 Seeding AI Chat History...');
  await prisma.aIChat.createMany({
    data: [
      {
        userId: user.id,
        sender: 'USER',
        message: 'Is my emergency fund sufficient?',
        contextTags: JSON.stringify(['emergency_fund', 'liquidity'])
      },
      {
        userId: user.id,
        sender: 'AI',
        message: '### Emergency Fund Sufficiency Diagnosis\n\nYour liquid cash reserves total **₹5,20,000**, which covers approximately **6.5 months** of your estimated mandatory monthly outflow (₹80,000 living expenses + EMIs).\n\n✅ **Robust Safety Cushion**: You meet institutional safety standards (>6 months coverage). Your liquidity cushion protects you against job disruption without forcing premature liquidation of equities.',
        contextTags: JSON.stringify(['Set up Emergency Fund Goal', 'Explore High-Yield Liquid Funds'])
      }
    ]
  });

  console.log('✅ Database seeding completed successfully!');
  console.log('----------------------------------------------------');
  console.log('👑 Admin Login: admin@apexwealth.com | admin123');
  console.log('👤 User Login:  user@apexwealth.com  | password123');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
