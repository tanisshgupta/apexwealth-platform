-- ============================================================================
-- ApexWealth Portfolio & Wealth Management Platform
-- Normalized PostgreSQL Schema DDL
-- ============================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    phone VARCHAR(50),
    avatar_url TEXT,
    preferred_currency VARCHAR(10) DEFAULT 'INR',
    theme VARCHAR(20) DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. ASSETS TABLE
CREATE TABLE IF NOT EXISTS assets (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- e.g., 'Real Estate', 'Stocks', 'Mutual Funds', 'Gold', etc.
    sub_category VARCHAR(100),       -- e.g., 'House', 'Apartment', 'Large Cap', etc.
    name VARCHAR(255) NOT NULL,      -- Company, Scheme Name, Property Name
    symbol VARCHAR(50),              -- NSE/BSE Symbol or Ticker
    quantity NUMERIC(18, 4) DEFAULT 1,
    buy_price NUMERIC(18, 4) NOT NULL,
    current_price NUMERIC(18, 4) NOT NULL,
    total_invested NUMERIC(18, 4) GENERATED ALWAYS AS (quantity * buy_price) STORED,
    current_value NUMERIC(18, 4) GENERATED ALWAYS AS (quantity * current_price) STORED,
    purchase_date DATE NOT NULL,
    institution_name VARCHAR(255),   -- Bank, Brokerage, Fund House
    account_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_assets_user_id ON assets(user_id);
CREATE INDEX idx_assets_category ON assets(category);

-- 3. LIABILITIES TABLE
CREATE TABLE IF NOT EXISTS liabilities (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- e.g., 'Home Loan', 'Car Loan', 'Credit Cards', 'Personal Loan'
    name VARCHAR(255) NOT NULL,
    lender_name VARCHAR(255) NOT NULL,
    original_amount NUMERIC(18, 4) NOT NULL,
    outstanding_amount NUMERIC(18, 4) NOT NULL,
    interest_rate NUMERIC(6, 4) NOT NULL, -- Annual interest rate percentage
    monthly_emi NUMERIC(18, 4) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_liabilities_user_id ON liabilities(user_id);

-- 4. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_id VARCHAR(36) REFERENCES assets(id) ON DELETE SET NULL,
    liability_id VARCHAR(36) REFERENCES liabilities(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('BUY', 'SELL', 'DIVIDEND', 'INTEREST', 'EMI', 'RENT', 'SALARY', 'EXPENSE', 'TRANSFER')),
    category VARCHAR(100) NOT NULL,
    amount NUMERIC(18, 4) NOT NULL,
    quantity NUMERIC(18, 4),
    price_per_unit NUMERIC(18, 4),
    transaction_date DATE NOT NULL,
    description VARCHAR(255),
    reference_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_type ON transactions(type);

-- 5. RISK PROFILES TABLE
CREATE TABLE IF NOT EXISTS risk_profiles (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    age INTEGER NOT NULL,
    occupation VARCHAR(100),
    annual_income NUMERIC(18, 4) NOT NULL,
    dependents INTEGER DEFAULT 0,
    monthly_expenses NUMERIC(18, 4) NOT NULL,
    investment_horizon VARCHAR(50) NOT NULL, -- 'Short Term (<3 yrs)', 'Medium Term (3-7 yrs)', 'Long Term (7+ yrs)'
    emergency_fund_months INTEGER DEFAULT 0,
    past_experience VARCHAR(50) NOT NULL,    -- 'None', 'Beginner', 'Intermediate', 'Advanced'
    market_crash_reaction VARCHAR(100) NOT NULL, -- 'Sell All', 'Sell Some', 'Hold', 'Buy More'
    investment_objective VARCHAR(100) NOT NULL, -- 'Capital Preservation', 'Income Generation', 'Balanced Growth', 'Aggressive Growth'
    liquidity_requirement VARCHAR(50) NOT NULL, -- 'High', 'Medium', 'Low'
    expected_returns NUMERIC(6, 2) NOT NULL,
    risk_appetite VARCHAR(50) NOT NULL,      -- 'Low', 'Moderate', 'High', 'Very High'
    risk_score INTEGER NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
    risk_category VARCHAR(50) NOT NULL,      -- 'Conservative', 'Moderate', 'Aggressive', 'Very Aggressive'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. RECOMMENDATIONS TABLE
CREATE TABLE IF NOT EXISTS recommendations (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE, -- Null if global recommendation
    asset_class VARCHAR(100) NOT NULL, -- 'Stocks', 'Mutual Funds', 'ETFs', 'Gold', 'Debt', etc.
    title VARCHAR(255) NOT NULL,
    symbol VARCHAR(50),
    why_recommended TEXT NOT NULL,
    risk_level VARCHAR(50) NOT NULL,   -- 'Low', 'Moderate', 'High', 'Very High'
    expected_return NUMERIC(6, 2) NOT NULL,
    volatility VARCHAR(50) NOT NULL,   -- 'Low', 'Medium', 'High'
    investment_horizon VARCHAR(50) NOT NULL,
    pros TEXT[] NOT NULL,
    cons TEXT[] NOT NULL,
    suggested_allocation_percent NUMERIC(6, 2) NOT NULL,
    confidence_score INTEGER NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
    alternative_options TEXT[] DEFAULT '{}',
    current_price NUMERIC(18, 4),
    target_price NUMERIC(18, 4),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_reco_asset_class ON recommendations(asset_class);

-- 7. GOALS TABLE
CREATE TABLE IF NOT EXISTS goals (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- 'House', 'Car', 'Education', 'Wedding', 'Emergency Fund', 'Travel', 'Retirement', 'Business'
    title VARCHAR(255) NOT NULL,
    target_amount NUMERIC(18, 4) NOT NULL,
    current_amount NUMERIC(18, 4) DEFAULT 0,
    target_date DATE NOT NULL,
    expected_inflation_rate NUMERIC(5, 2) DEFAULT 6.00,
    expected_return_rate NUMERIC(5, 2) DEFAULT 12.00,
    monthly_sip_required NUMERIC(18, 4) NOT NULL,
    probability_of_success INTEGER NOT NULL CHECK (probability_of_success BETWEEN 0 AND 100),
    recommended_equity_percent NUMERIC(5, 2) NOT NULL,
    recommended_debt_percent NUMERIC(5, 2) NOT NULL,
    recommended_gold_percent NUMERIC(5, 2) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_goals_user_id ON goals(user_id);

-- 8. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'INFO', -- 'INFO', 'WARNING', 'ALERT', 'SUCCESS', 'RECOMMENDATION'
    is_read BOOLEAN DEFAULT FALSE,
    link VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_notif_user_id_read ON notifications(user_id, is_read);

-- 9. REPORTS TABLE
CREATE TABLE IF NOT EXISTS reports (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    report_type VARCHAR(100) NOT NULL, -- 'Net Worth', 'Tax Report', 'Capital Gains', 'Asset Allocation', 'Annual Report'
    format VARCHAR(20) NOT NULL CHECK (format IN ('PDF', 'EXCEL', 'CSV', 'JSON')),
    file_url TEXT,
    summary_json TEXT, -- Serialized JSON stats
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_reports_user_id ON reports(user_id);

-- 10. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS documents (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_id VARCHAR(36) REFERENCES assets(id) ON DELETE SET NULL,
    liability_id VARCHAR(36) REFERENCES liabilities(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100), -- 'application/pdf', 'image/png', etc.
    file_size INTEGER,      -- Bytes
    file_path TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_docs_user_id ON documents(user_id);

-- 11. AI CHATS TABLE
CREATE TABLE IF NOT EXISTS ai_chats (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender VARCHAR(20) NOT NULL CHECK (sender IN ('USER', 'AI')),
    message TEXT NOT NULL,
    context_tags VARCHAR(100)[], -- e.g., {'portfolio_health', 'tax_saving', 'retirement'}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_aichats_user_id ON ai_chats(user_id, created_at);

-- 12. WATCHLISTS TABLE
CREATE TABLE IF NOT EXISTS watchlists (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL DEFAULT 'My Watchlist',
    symbol VARCHAR(50) NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    asset_type VARCHAR(50) NOT NULL, -- 'STOCK', 'MUTUAL_FUND', 'CRYPTO', 'COMMODITY'
    target_buy_price NUMERIC(18, 4),
    target_sell_price NUMERIC(18, 4),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, symbol)
);
CREATE INDEX idx_watchlists_user_id ON watchlists(user_id);

-- 13. MARKET DATA CACHE TABLE
CREATE TABLE IF NOT EXISTS market_data_cache (
    symbol VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    asset_type VARCHAR(50) NOT NULL, -- 'STOCK', 'MUTUAL_FUND', 'CRYPTO', 'INDEX', 'COMMODITY'
    current_price NUMERIC(18, 4) NOT NULL,
    previous_close NUMERIC(18, 4) NOT NULL,
    day_change NUMERIC(18, 4) GENERATED ALWAYS AS (current_price - previous_close) STORED,
    day_change_percent NUMERIC(8, 4) GENERATED ALWAYS AS (((current_price - previous_close) / NULLIF(previous_close, 0)) * 100) STORED,
    high_52_week NUMERIC(18, 4),
    low_52_week NUMERIC(18, 4),
    market_cap NUMERIC(24, 2),
    pe_ratio NUMERIC(10, 2),
    eps NUMERIC(10, 2),
    dividend_yield NUMERIC(6, 2),
    roe NUMERIC(6, 2),
    debt_to_equity NUMERIC(6, 2),
    revenue_growth NUMERIC(6, 2),
    profit_growth NUMERIC(6, 2),
    rsi_14 NUMERIC(6, 2),
    macd NUMERIC(10, 4),
    moving_average_50 NUMERIC(18, 4),
    moving_average_200 NUMERIC(18, 4),
    volume BIGINT,
    ai_summary_rating VARCHAR(20) DEFAULT 'HOLD' CHECK (ai_summary_rating IN ('BUY', 'STRONG BUY', 'HOLD', 'SELL', 'STRONG SELL')),
    ai_summary_text TEXT,
    nav NUMERIC(18, 4),            -- For Mutual Funds
    expense_ratio NUMERIC(5, 2),   -- For Mutual Funds
    fund_manager VARCHAR(255),
    alpha NUMERIC(6, 2),
    beta NUMERIC(6, 2),
    sharpe_ratio NUMERIC(6, 2),
    sortino_ratio NUMERIC(6, 2),
    aum NUMERIC(24, 2),
    riskometer VARCHAR(50),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_market_asset_type ON market_data_cache(asset_type);
