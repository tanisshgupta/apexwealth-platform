import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { MarketDataService } from '../services/MarketDataService';

const prisma = new PrismaClient();

export class AssetController {
  /**
   * Get all assets for current user
   */
  public static async getAssets(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const assets = await prisma.asset.findMany({
        where: { userId },
        orderBy: { currentPrice: 'desc' },
        include: { documents: true }
      });

      // Update current prices dynamically from MarketDataService if symbol exists
      const updatedAssets = assets.map(asset => {
        if (asset.symbol) {
          const liveData = MarketDataService.getMarketData(asset.symbol);
          if (liveData && liveData.currentPrice > 0) {
            return {
              ...asset,
              currentPrice: liveData.currentPrice,
              currentValue: asset.quantity * liveData.currentPrice,
              totalInvested: asset.quantity * asset.buyPrice,
              gainLoss: (asset.quantity * liveData.currentPrice) - (asset.quantity * asset.buyPrice),
              gainLossPercent: ((liveData.currentPrice - asset.buyPrice) / asset.buyPrice) * 100,
              liveMarketData: liveData
            };
          }
        }
        return {
          ...asset,
          currentValue: asset.quantity * asset.currentPrice,
          totalInvested: asset.quantity * asset.buyPrice,
          gainLoss: (asset.quantity * asset.currentPrice) - (asset.quantity * asset.buyPrice),
          gainLossPercent: ((asset.currentPrice - asset.buyPrice) / Math.max(1, asset.buyPrice)) * 100
        };
      });

      res.status(200).json(updatedAssets);
    } catch (err: any) {
      console.error('Get assets error:', err);
      res.status(500).json({ error: 'Failed to fetch assets' });
    }
  }

  /**
   * Add a new asset
   */
  public static async addAsset(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const {
        category, subCategory, name, symbol, quantity,
        buyPrice, currentPrice, purchaseDate, institutionName, accountNumber, notes
      } = req.body;

      if (!category || !name || buyPrice === undefined) {
        res.status(400).json({ error: 'Category, name, and buyPrice are required' });
        return;
      }

      let finalCurrentPrice = Number(currentPrice || buyPrice);
      if (symbol) {
        const liveData = MarketDataService.getMarketData(symbol);
        if (liveData) {
          finalCurrentPrice = liveData.currentPrice;
        }
      }

      const asset = await prisma.asset.create({
        data: {
          userId,
          category,
          subCategory: subCategory || null,
          name,
          symbol: symbol ? symbol.toUpperCase() : null,
          quantity: Number(quantity || 1),
          buyPrice: Number(buyPrice),
          currentPrice: finalCurrentPrice,
          purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
          institutionName: institutionName || null,
          accountNumber: accountNumber || null,
          notes: notes || null
        }
      });

      // Simultaneously create a BUY transaction record
      await prisma.transaction.create({
        data: {
          userId,
          assetId: asset.id,
          type: 'BUY',
          category: asset.category,
          amount: asset.quantity * asset.buyPrice,
          quantity: asset.quantity,
          pricePerUnit: asset.buyPrice,
          transactionDate: asset.purchaseDate,
          description: `Initial purchase of ${asset.name}`
        }
      });

      res.status(201).json(asset);
    } catch (err: any) {
      console.error('Add asset error:', err);
      res.status(500).json({ error: 'Failed to add asset' });
    }
  }

  /**
   * Update an asset
   */
  public static async updateAsset(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      const { quantity, buyPrice, currentPrice, notes, name, institutionName } = req.body;

      const asset = await prisma.asset.findFirst({ where: { id, userId } });
      if (!asset) {
        res.status(404).json({ error: 'Asset not found' });
        return;
      }

      const updated = await prisma.asset.update({
        where: { id },
        data: {
          ...(quantity !== undefined && { quantity: Number(quantity) }),
          ...(buyPrice !== undefined && { buyPrice: Number(buyPrice) }),
          ...(currentPrice !== undefined && { currentPrice: Number(currentPrice) }),
          ...(notes !== undefined && { notes }),
          ...(name && { name }),
          ...(institutionName !== undefined && { institutionName })
        }
      });

      res.status(200).json(updated);
    } catch (err: any) {
      console.error('Update asset error:', err);
      res.status(500).json({ error: 'Failed to update asset' });
    }
  }

  /**
   * Delete an asset
   */
  public static async deleteAsset(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;

      const asset = await prisma.asset.findFirst({ where: { id, userId } });
      if (!asset) {
        res.status(404).json({ error: 'Asset not found' });
        return;
      }

      await prisma.asset.delete({ where: { id } });
      res.status(200).json({ message: 'Asset deleted successfully' });
    } catch (err: any) {
      console.error('Delete asset error:', err);
      res.status(500).json({ error: 'Failed to delete asset' });
    }
  }
}
