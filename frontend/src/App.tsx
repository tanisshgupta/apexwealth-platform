import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';

// Layout
import { DashboardLayout } from './components/layout/DashboardLayout';

// Auth & Governance Pages
import { Login, Register, ForgotPassword, ResetPassword, Profile } from './components/auth/AuthPages';

// Feature Modules
import { DashboardPage } from './components/dashboard/DashboardPage';
import { AssetManager } from './components/assets/AssetManager';
import { LiabilityManager } from './components/liabilities/LiabilityManager';
import { TransactionTable } from './components/transactions/TransactionTable';
import { PortfolioAnalytics } from './components/analytics/PortfolioAnalytics';
import { AIChatAssistant } from './components/ai/AIChatAssistant';
import { RiskQuestionnaire } from './components/ai/RiskQuestionnaire';
import { RecommendationEngine } from './components/ai/RecommendationEngine';
import { GoalPlanner } from './components/goals/GoalPlanner';
import { ReportGenerator } from './components/reports/ReportGenerator';
import { AdminDashboard } from './components/admin/AdminDashboard';

// Protected Route Guard
const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', animation: 'spin 1s linear infinite', margin: '0 auto 16px auto' }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Loading Institutional Studio...</span>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" replace />;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PortfolioProvider>
          <Router>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected Institutional Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/assets" element={<AssetManager />} />
                <Route path="/liabilities" element={<LiabilityManager />} />
                <Route path="/transactions" element={<TransactionTable />} />
                <Route path="/analytics" element={<PortfolioAnalytics />} />
                <Route path="/ai-advisor" element={<AIChatAssistant />} />
                <Route path="/risk-profiler" element={<RiskQuestionnaire />} />
                <Route path="/recommendations" element={<RecommendationEngine />} />
                <Route path="/goals" element={<GoalPlanner />} />
                <Route path="/reports" element={<ReportGenerator />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/profile" element={<Profile />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </PortfolioProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};
