import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { FinancialEngineService } from '../services/FinancialEngineService';

const prisma = new PrismaClient();

export class GoalController {
  /**
   * Get all goals for current user
   */
  public static async getGoals(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const goals = await prisma.goal.findMany({
        where: { userId },
        orderBy: { targetDate: 'asc' }
      });

      // Recalculate SIP required and remaining months dynamically
      const updatedGoals = goals.map(g => {
        const calc = FinancialEngineService.calculateRequiredSIP(
          g.targetAmount,
          g.currentAmount,
          new Date(g.targetDate),
          g.expectedReturnRate,
          g.expectedInflationRate
        );
        return {
          ...g,
          monthlySipRequired: calc.monthlySipRequired,
          inflationAdjustedTarget: calc.inflationAdjustedTarget,
          monthsRemaining: calc.monthsRemaining,
          progressPercent: g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0
        };
      });

      res.status(200).json(updatedGoals);
    } catch (err: any) {
      console.error('Get goals error:', err);
      res.status(500).json({ error: 'Failed to fetch goals' });
    }
  }

  /**
   * Add a new financial goal
   */
  public static async addGoal(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const {
        category, title, targetAmount, currentAmount = 0,
        targetDate, expectedInflationRate = 6.0, expectedReturnRate = 12.0
      } = req.body;

      if (!category || !title || !targetAmount || !targetDate) {
        res.status(400).json({ error: 'Category, title, targetAmount, and targetDate are required' });
        return;
      }

      const targetDateObj = new Date(targetDate);
      const calc = FinancialEngineService.calculateRequiredSIP(
        Number(targetAmount),
        Number(currentAmount),
        targetDateObj,
        Number(expectedReturnRate),
        Number(expectedInflationRate)
      );

      // Determine recommended asset allocation based on horizon
      const yearsRemaining = calc.monthsRemaining / 12;
      let eq = 70, db = 20, gd = 10;
      let prob = 85;

      if (yearsRemaining < 3) {
        eq = 20; db = 70; gd = 10; prob = 95; // Short term = debt heavy
      } else if (yearsRemaining <= 7) {
        eq = 55; db = 35; gd = 10; prob = 90; // Medium term
      } else {
        eq = 75; db = 15; gd = 10; prob = 88; // Long term = equity heavy
      }

      const goal = await prisma.goal.create({
        data: {
          userId,
          category,
          title,
          targetAmount: Number(targetAmount),
          currentAmount: Number(currentAmount),
          targetDate: targetDateObj,
          expectedInflationRate: Number(expectedInflationRate),
          expectedReturnRate: Number(expectedReturnRate),
          monthlySipRequired: calc.monthlySipRequired,
          probabilityOfSuccess: prob,
          recommendedEquityPercent: eq,
          recommendedDebtPercent: db,
          recommendedGoldPercent: gd
        }
      });

      res.status(201).json({
        ...goal,
        inflationAdjustedTarget: calc.inflationAdjustedTarget,
        monthsRemaining: calc.monthsRemaining,
        progressPercent: Math.min(100, Math.round((Number(currentAmount) / Number(targetAmount)) * 100))
      });
    } catch (err: any) {
      console.error('Add goal error:', err);
      res.status(500).json({ error: 'Failed to add goal' });
    }
  }

  /**
   * Update an existing goal
   */
  public static async updateGoal(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      const { currentAmount, targetAmount, title, isCompleted } = req.body;

      const goal = await prisma.goal.findFirst({ where: { id, userId } });
      if (!goal) {
        res.status(404).json({ error: 'Goal not found' });
        return;
      }

      const updated = await prisma.goal.update({
        where: { id },
        data: {
          ...(currentAmount !== undefined && { currentAmount: Number(currentAmount) }),
          ...(targetAmount !== undefined && { targetAmount: Number(targetAmount) }),
          ...(title && { title }),
          ...(isCompleted !== undefined && { isCompleted: Boolean(isCompleted) })
        }
      });

      res.status(200).json(updated);
    } catch (err: any) {
      console.error('Update goal error:', err);
      res.status(500).json({ error: 'Failed to update goal' });
    }
  }

  /**
   * Delete a goal
   */
  public static async deleteGoal(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;

      const goal = await prisma.goal.findFirst({ where: { id, userId } });
      if (!goal) {
        res.status(404).json({ error: 'Goal not found' });
        return;
      }

      await prisma.goal.delete({ where: { id } });
      res.status(200).json({ message: 'Goal deleted successfully' });
    } catch (err: any) {
      console.error('Delete goal error:', err);
      res.status(500).json({ error: 'Failed to delete goal' });
    }
  }
}
