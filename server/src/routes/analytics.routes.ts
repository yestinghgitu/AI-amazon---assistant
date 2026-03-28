import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../middleware/auth';
import { Sale } from '../models/Sale';
import { AnalyticsService, analyticsService } from '../services/analytics.service';

const router = express.Router();

// Middleware to disable caching (Fixed 304 issue)
router.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Multer setup for CSV uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `analytics-${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

/**
 * POST /api/analytics/process
 * Advanced AI-powered CSV ingestion and analysis.
 */
router.post('/process', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const result = await AnalyticsService.processCSV(req.file.path);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error: any) {
    console.error("AI Analytics Processing Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process analytics",
      error: error.message
    });
  }
});

/**
 * GET /api/analytics
 * Robust analytics data aggregator for trends, performance, and forecasting.
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const analyticsData = await analyticsService.getFullAnalyticsData();
    
    // Check if we actually have data
    if (!analyticsData || analyticsData.recordCount === 0) {
      return res.json({
        success: true,
        analytics: analyticsData,
        message: "No data available"
      });
    }

    res.json({
      success: true,
      analytics: analyticsData
    });

  } catch (error: any) {
    console.error("Analytics API Error:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
