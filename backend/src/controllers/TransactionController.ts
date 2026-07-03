import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class TransactionController {
  /**
   * Get transactions with filtering and search
   */
  public static async getTransactions(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { search, type, category, startDate, endDate } = req.query;

      const whereClause: any = { userId };
      if (type && type !== 'ALL') whereClause.type = String(type);
      if (category && category !== 'ALL') whereClause.category = String(category);
      if (startDate || endDate) {
        whereClause.transactionDate = {};
        if (startDate) whereClause.transactionDate.gte = new Date(String(startDate));
        if (endDate) whereClause.transactionDate.lte = new Date(String(endDate));
      }
      if (search) {
        whereClause.OR = [
          { description: { contains: String(search) } },
          { category: { contains: String(search) } },
          { referenceId: { contains: String(search) } }
        ];
      }

      const transactions = await prisma.transaction.findMany({
        where: whereClause,
        orderBy: { transactionDate: 'desc' },
        include: { asset: true, liability: true }
      });

      res.status(200).json(transactions);
    } catch (err: any) {
      console.error('Get transactions error:', err);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  }

  /**
   * Add a new transaction
   */
  public static async addTransaction(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const {
        assetId, liabilityId, type, category, amount,
        quantity, pricePerUnit, transactionDate, description, referenceId
      } = req.body;

      if (!type || !category || amount === undefined) {
        res.status(400).json({ error: 'Type, category, and amount are required' });
        return;
      }

      const transaction = await prisma.transaction.create({
        data: {
          userId,
          assetId: assetId || null,
          liabilityId: liabilityId || null,
          type,
          category,
          amount: Number(amount),
          quantity: quantity ? Number(quantity) : null,
          pricePerUnit: pricePerUnit ? Number(pricePerUnit) : null,
          transactionDate: transactionDate ? new Date(transactionDate) : new Date(),
          description: description || null,
          referenceId: referenceId || null
        }
      });

      // If BUY or SELL linked to an asset, update asset quantity
      if (assetId && quantity && Number(quantity) > 0) {
        const asset = await prisma.asset.findUnique({ where: { id: assetId } });
        if (asset) {
          const delta = type === 'BUY' ? Number(quantity) : -Number(quantity);
          const newQty = Math.max(0, asset.quantity + delta);
          await prisma.asset.update({
            where: { id: assetId },
            data: { quantity: newQty }
          });
        }
      }

      res.status(201).json(transaction);
    } catch (err: any) {
      console.error('Add transaction error:', err);
      res.status(500).json({ error: 'Failed to record transaction' });
    }
  }

  /**
   * Delete a transaction
   */
  public static async deleteTransaction(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;

      const tx = await prisma.transaction.findFirst({ where: { id, userId } });
      if (!tx) {
        res.status(404).json({ error: 'Transaction not found' });
        return;
      }

      await prisma.transaction.delete({ where: { id } });
      res.status(200).json({ message: 'Transaction deleted successfully' });
    } catch (err: any) {
      console.error('Delete transaction error:', err);
      res.status(500).json({ error: 'Failed to delete transaction' });
    }
  }
}
