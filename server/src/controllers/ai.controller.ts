import { Request, Response } from 'express';
import { AIService } from '../services/aiService';
import { AnalyticsEngine } from '../services/analyticsService';

export const handleAiQuery = async (req: Request, res: Response) => {
  try {
    const { query, data } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Missing "query" field in request body.' });
    }
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: 'Missing or invalid "data" array in request body.' });
    }

    // Process structured analytics metrics efficiently
    const metrics = AnalyticsEngine.processMetrics(data);

    // Provide the AI with the concise summarized metrics instead of massive raw CSV rows
    const summarizedContext = data.length > 0 ? {
      totalRevenue: metrics.totalRevenue,
      totalItems: metrics.totalItems,
      topCategory: metrics.topCategory,
      topProducts: metrics.topProducts
    } : { message: "No dataset provided by user. Respond generally or ask them to upload one." };

    // Ask AI
    const apiResponse = await AIService.answerQuery(query, summarizedContext);

    return res.status(200).json({
      answer: apiResponse.answer,
      insights: apiResponse.insights,
      metrics: metrics
    });
  } catch (error) {
    console.error('AI Query Controller Error:', error);
    return res.status(500).json({ error: 'An unexpected error occurred during AI processing.' });
  }
};
