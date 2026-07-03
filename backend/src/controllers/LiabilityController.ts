import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class LiabilityController {
  /**
   * Get all liabilities for current user
   */
  public static async getLiabilities(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const liabilities = await prisma.liability.findMany({
        where: { userId },
        orderBy: { outstandingAmount: 'desc' },
        include: { documents: true }
      });

      res.status(200).json(liabilities);
    } catch (err: any) {
      console.error('Get liabilities error:', err);
      res.status(500).json({ error: 'Failed to fetch liabilities' });
    }
  }

  /**
   * Add a new liability
   */
  public static async addLiability(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const {
        category, name, lenderName, originalAmount, outstandingAmount,
        interestRate, monthlyEmi, startDate, endDate, notes
      } = req.body;

      if (!category || !name || !lenderName || outstandingAmount === undefined) {
        res.status(400).json({ error: 'Category, name, lenderName, and outstandingAmount are required' });
        return;
      }

      // Calculate EMI if not explicitly provided or if zero
      let finalEmi = Number(monthlyEmi || 0);
      if (finalEmi === 0 && Number(originalAmount) > 0 && Number(interestRate) > 0) {
        const p = Number(originalAmount);
        const r = (Number(interestRate) / 100) / 12;
        const n = 180; // Default 15 years tenure if not calculated
        finalEmi = Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
      }

      const liability = await prisma.liability.create({
        data: {
          userId,
          category,
          name,
          lenderName,
          originalAmount: Number(originalAmount || outstandingAmount),
          outstandingAmount: Number(outstandingAmount),
          interestRate: Number(interestRate || 10.5),
          monthlyEmi: finalEmi,
          startDate: startDate ? new Date(startDate) : new Date(),
          endDate: endDate ? new Date(endDate) : null,
          notes: notes || null
        }
      });

      res.status(201).json(liability);
    } catch (err: any) {
      console.error('Add liability error:', err);
      res.status(500).json({ error: 'Failed to add liability' });
    }
  }

  /**
   * Update a liability
   */
  public static async updateLiability(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      const { outstandingAmount, interestRate, monthlyEmi, notes, name } = req.body;

      const liability = await prisma.liability.findFirst({ where: { id, userId } });
      if (!liability) {
        res.status(404).json({ error: 'Liability not found' });
        return;
      }

      const updated = await prisma.liability.update({
        where: { id },
        data: {
          ...(outstandingAmount !== undefined && { outstandingAmount: Number(outstandingAmount) }),
          ...(interestRate !== undefined && { interestRate: Number(interestRate) }),
          ...(monthlyEmi !== undefined && { monthlyEmi: Number(monthlyEmi) }),
          ...(notes !== undefined && { notes }),
          ...(name && { name })
        }
      });

      res.status(200).json(updated);
    } catch (err: any) {
      console.error('Update liability error:', err);
      res.status(500).json({ error: 'Failed to update liability' });
    }
  }

  /**
   * Delete a liability
   */
  public static async deleteLiability(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;

      const liability = await prisma.liability.findFirst({ where: { id, userId } });
      if (!liability) {
        res.status(404).json({ error: 'Liability not found' });
        return;
      }

      await prisma.liability.delete({ where: { id } });
      res.status(200).json({ message: 'Liability deleted successfully' });
    } catch (err: any) {
      console.error('Delete liability error:', err);
      res.status(500).json({ error: 'Failed to delete liability' });
    }
  }

  /**
   * Debt Payoff Simulator (Avalanche vs Snowball)
   */
  public static async simulatePayoff(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { extraMonthlyPayment = 5000, method = 'avalanche' } = req.body;

      const liabilities = await prisma.liability.findMany({ where: { userId } });
      if (liabilities.length === 0) {
        res.status(200).json({ monthsToPayoff: 0, totalInterestSaved: 0, schedule: [] });
        return;
      }

      // Sort by interest rate desc for avalanche, or balance asc for snowball
      const sorted = [...liabilities].sort((a, b) => {
        return method === 'avalanche' ? b.interestRate - a.interestRate : a.outstandingAmount - b.outstandingAmount;
      });

      let totalOutstanding = sorted.reduce((acc, l) => acc + l.outstandingAmount, 0);
      let totalMonthlyEmi = sorted.reduce((acc, l) => acc + l.monthlyEmi, 0);
      const totalPayment = totalMonthlyEmi + Number(extraMonthlyPayment);

      let months = 0;
      let totalInterestPaid = 0;
      const schedule: any[] = [];

      // Simple month-by-month simulation up to 360 months (30 years max)
      let currentBalances = sorted.map(l => ({ name: l.name, balance: l.outstandingAmount, rate: l.interestRate / 100 / 12, emi: l.monthlyEmi }));

      while (totalOutstanding > 10 && months < 360) {
        months += 1;
        let availablePayment = totalPayment;

        for (let i = 0; i < currentBalances.length; i++) {
          const item = currentBalances[i];
          if (item.balance <= 0) continue;

          const interest = item.balance * item.rate;
          totalInterestPaid += interest;

          let payment = Math.min(item.balance + interest, item.emi);
          // If this is the highest priority unpaid item, add any extra available payment
          if (i === 0 || currentBalances.slice(0, i).every(x => x.balance <= 0)) {
            payment = Math.min(item.balance + interest, availablePayment);
          }

          item.balance = Math.max(0, item.balance + interest - payment);
          availablePayment -= payment;
        }

        totalOutstanding = currentBalances.reduce((acc, x) => acc + x.balance, 0);
        if (months % 6 === 0 || totalOutstanding <= 10) {
          schedule.push({ month: months, remainingBalance: Math.round(totalOutstanding), interestPaidSoFar: Math.round(totalInterestPaid) });
        }
      }

      res.status(200).json({
        method,
        extraMonthlyPayment: Number(extraMonthlyPayment),
        monthsToPayoff: months,
        yearsToPayoff: (months / 12).toFixed(1),
        totalInterestPaid: Math.round(totalInterestPaid),
        schedule
      });
    } catch (err: any) {
      console.error('Simulate payoff error:', err);
      res.status(500).json({ error: 'Failed to simulate debt payoff' });
    }
  }
}
