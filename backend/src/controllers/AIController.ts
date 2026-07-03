import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AIAdvisorService, QuestionnaireInput } from '../services/AIAdvisorService';

const prisma = new PrismaClient();

export class AIController {
  /**
   * Ask natural language financial question to AI Advisor
   */
  public static async askQuestion(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { query } = req.body;
      if (!query || query.trim().length === 0) {
        res.status(400).json({ error: 'Question query is required' });
        return;
      }

      // Fetch user context
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { riskProfile: true, assets: true, liabilities: true }
      });

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // Save user message to chat history
      await prisma.aIChat.create({
        data: {
          userId,
          sender: 'USER',
          message: query,
          contextTags: JSON.stringify(['portfolio', 'user_query'])
        }
      });

      // Get AI answer
      const result = await AIAdvisorService.answerFinancialQuery(query, user.assets, user.liabilities, user.riskProfile);

      // Save AI response to chat history
      const aiMsg = await prisma.aIChat.create({
        data: {
          userId,
          sender: 'AI',
          message: result.answer,
          contextTags: JSON.stringify(result.suggestedActions)
        }
      });

      res.status(200).json({
        id: aiMsg.id,
        answer: result.answer,
        suggestedActions: result.suggestedActions,
        confidence: result.confidence,
        timestamp: aiMsg.createdAt
      });
    } catch (err: any) {
      console.error('AI ask question error:', err);
      res.status(500).json({ error: 'Failed to process AI question' });
    }
  }

  /**
   * Get AI chat history for current user
   */
  public static async getChatHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const history = await prisma.aIChat.findMany({
        where: { userId },
        orderBy: { createdAt: 'asc' },
        take: 50
      });

      const formatted = history.map(h => ({
        id: h.id,
        sender: h.sender,
        message: h.message,
        suggestedActions: h.contextTags ? JSON.parse(h.contextTags) : [],
        timestamp: h.createdAt
      }));

      res.status(200).json(formatted);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to fetch chat history' });
    }
  }

  /**
   * Submit risk profiling questionnaire
   */
  public static async submitQuestionnaire(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const input: QuestionnaireInput = req.body;
      const { riskScore, riskCategory } = AIAdvisorService.calculateRiskProfile(input);

      // Save or update RiskProfile in DB
      const profile = await prisma.riskProfile.upsert({
        where: { userId },
        update: {
          age: Number(input.age),
          occupation: input.occupation || null,
          annualIncome: Number(input.annualIncome),
          dependents: Number(input.dependents || 0),
          monthlyExpenses: Number(input.monthlyExpenses),
          investmentHorizon: input.investmentHorizon,
          emergencyFundMonths: Number(input.emergencyFundMonths || 0),
          pastExperience: input.pastExperience,
          marketCrashReaction: input.marketCrashReaction,
          investmentObjective: input.investmentObjective,
          liquidityRequirement: input.liquidityRequirement,
          expectedReturns: Number(input.expectedReturns || 12),
          riskAppetite: input.riskAppetite,
          riskScore,
          riskCategory
        },
        create: {
          userId,
          age: Number(input.age),
          occupation: input.occupation || null,
          annualIncome: Number(input.annualIncome),
          dependents: Number(input.dependents || 0),
          monthlyExpenses: Number(input.monthlyExpenses),
          investmentHorizon: input.investmentHorizon,
          emergencyFundMonths: Number(input.emergencyFundMonths || 0),
          pastExperience: input.pastExperience,
          marketCrashReaction: input.marketCrashReaction,
          investmentObjective: input.investmentObjective,
          liquidityRequirement: input.liquidityRequirement,
          expectedReturns: Number(input.expectedReturns || 12),
          riskAppetite: input.riskAppetite,
          riskScore,
          riskCategory
        }
      });

      // Generate tailored recommendations
      const recommendations = AIAdvisorService.generateTailoredRecommendations(riskScore, riskCategory);

      res.status(200).json({
        message: 'Risk profiling completed successfully',
        profile,
        riskScore,
        riskCategory,
        recommendations
      });
    } catch (err: any) {
      console.error('Submit questionnaire error:', err);
      res.status(500).json({ error: 'Failed to save risk profile' });
    }
  }

  /**
   * Get personalized recommendations
   */
  public static async getRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { riskProfile: true }
      });

      const riskScore = user?.riskProfile?.riskScore || 65;
      const riskCategory = user?.riskProfile?.riskCategory || 'Moderate';

      // Get db recommendations and merge with tailored suggestions
      const dbRecos = await prisma.recommendation.findMany({
        where: { OR: [{ userId }, { userId: null }] },
        orderBy: { confidenceScore: 'desc' }
      });

      const tailored = AIAdvisorService.generateTailoredRecommendations(riskScore, riskCategory);

      // Parse JSON string arrays for frontend
      const formattedDb = dbRecos.map(r => ({
        ...r,
        pros: r.pros ? JSON.parse(r.pros) : [],
        cons: r.cons ? JSON.parse(r.cons) : [],
        alternativeOptions: r.alternativeOptions ? JSON.parse(r.alternativeOptions) : []
      }));

      res.status(200).json({
        riskScore,
        riskCategory,
        recommendations: [...tailored, ...formattedDb]
      });
    } catch (err: any) {
      console.error('Get recommendations error:', err);
      res.status(500).json({ error: 'Failed to fetch recommendations' });
    }
  }
}
