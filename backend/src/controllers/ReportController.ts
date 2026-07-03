import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ReportGeneratorService } from '../services/ReportGeneratorService';

const prisma = new PrismaClient();

export class ReportController {
  /**
   * Generate a new downloadable report
   */
  public static async generateReport(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { reportType = 'Net Worth', format = 'CSV' } = req.body;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { assets: true, liabilities: true, transactions: true, riskProfile: true }
      });

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      let generated;
      if (reportType === 'Tax Report' || reportType === 'Capital Gains') {
        generated = ReportGeneratorService.generateTaxReport(user, user.transactions, user.assets);
      } else {
        generated = ReportGeneratorService.generateNetWorthReport(user, user.assets, user.liabilities, user.riskProfile, format as any);
      }

      // Save record in database
      const savedReport = await prisma.report.create({
        data: {
          userId,
          title: generated.title,
          reportType: generated.reportType,
          format: generated.format,
          summaryJson: JSON.stringify({ fileName: generated.fileName, sizeBytes: generated.content.length }),
          fileUrl: `/exports/${generated.fileName}`
        }
      });

      res.status(200).json({
        id: savedReport.id,
        title: generated.title,
        reportType: generated.reportType,
        format: generated.format,
        fileName: generated.fileName,
        content: generated.content,
        generatedAt: savedReport.generatedAt
      });
    } catch (err: any) {
      console.error('Generate report error:', err);
      res.status(500).json({ error: 'Failed to generate report' });
    }
  }

  /**
   * Get past generated reports
   */
  public static async getReports(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const reports = await prisma.report.findMany({
        where: { userId },
        orderBy: { generatedAt: 'desc' }
      });
      res.status(200).json(reports);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to fetch reports' });
    }
  }

  /**
   * Delete a report
   */
  public static async deleteReport(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      await prisma.report.deleteMany({ where: { id, userId } });
      res.status(200).json({ message: 'Report deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to delete report' });
    }
  }
}
