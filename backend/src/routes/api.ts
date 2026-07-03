import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { AuthController } from '../controllers/AuthController';
import { DashboardController } from '../controllers/DashboardController';
import { AssetController } from '../controllers/AssetController';
import { LiabilityController } from '../controllers/LiabilityController';
import { TransactionController } from '../controllers/TransactionController';
import { AIController } from '../controllers/AIController';
import { GoalController } from '../controllers/GoalController';
import { ReportController } from '../controllers/ReportController';
import { AdminController } from '../controllers/AdminController';

const router = Router();

// ==================== AUTHENTICATION & PROFILE ====================
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.post('/auth/forgot-password', AuthController.forgotPassword);
router.post('/auth/reset-password', AuthController.resetPassword);
router.get('/auth/me', requireAuth, AuthController.getProfile);
router.put('/auth/profile', requireAuth, AuthController.updateProfile);

// ==================== DASHBOARD & MARKET WATCH ====================
router.get('/dashboard/summary', requireAuth, DashboardController.getSummary);
router.get('/dashboard/market-watch', requireAuth, DashboardController.getMarketWatch);

// ==================== ASSET MANAGEMENT ====================
router.get('/assets', requireAuth, AssetController.getAssets);
router.post('/assets', requireAuth, AssetController.addAsset);
router.put('/assets/:id', requireAuth, AssetController.updateAsset);
router.delete('/assets/:id', requireAuth, AssetController.deleteAsset);

// ==================== LIABILITY MANAGEMENT ====================
router.get('/liabilities', requireAuth, LiabilityController.getLiabilities);
router.post('/liabilities', requireAuth, LiabilityController.addLiability);
router.put('/liabilities/:id', requireAuth, LiabilityController.updateLiability);
router.delete('/liabilities/:id', requireAuth, LiabilityController.deleteLiability);
router.post('/liabilities/simulate-payoff', requireAuth, LiabilityController.simulatePayoff);

// ==================== TRANSACTIONS TRACKER ====================
router.get('/transactions', requireAuth, TransactionController.getTransactions);
router.post('/transactions', requireAuth, TransactionController.addTransaction);
router.delete('/transactions/:id', requireAuth, TransactionController.deleteTransaction);

// ==================== AI ADVISOR & RECOMMENDATIONS ====================
router.post('/ai/chat', requireAuth, AIController.askQuestion);
router.get('/ai/chat/history', requireAuth, AIController.getChatHistory);
router.post('/ai/profile', requireAuth, AIController.submitQuestionnaire);
router.get('/ai/recommendations', requireAuth, AIController.getRecommendations);

// ==================== GOALS PLANNER ====================
router.get('/goals', requireAuth, GoalController.getGoals);
router.post('/goals', requireAuth, GoalController.addGoal);
router.put('/goals/:id', requireAuth, GoalController.updateGoal);
router.delete('/goals/:id', requireAuth, GoalController.deleteGoal);

// ==================== REPORTS GENERATOR ====================
router.post('/reports/generate', requireAuth, ReportController.generateReport);
router.get('/reports', requireAuth, ReportController.getReports);
router.delete('/reports/:id', requireAuth, ReportController.deleteReport);

// ==================== ADMIN CONSOLE ====================
router.get('/admin/users', requireAuth, requireAdmin, AdminController.getAllUsers);
router.put('/admin/users/:userId', requireAuth, requireAdmin, AdminController.updateUser);
router.delete('/admin/users/:userId', requireAuth, requireAdmin, AdminController.deleteUser);
router.get('/admin/analytics', requireAuth, requireAdmin, AdminController.getPlatformAnalytics);
router.post('/admin/recommendations', requireAuth, requireAdmin, AdminController.createRecommendation);
router.delete('/admin/recommendations/:id', requireAuth, requireAdmin, AdminController.deleteRecommendation);

export default router;
