import fs from 'fs';
import { parse } from 'csv-parse';
import { spawn } from 'child_process';
import path from 'path';
import { Sale } from '../models/Sale';
import { detectDatasetType, normalizeRecord, DatasetType } from '../utils/schema-normalizer';

export interface AnalyticsResult {
  classification: string;
  insights: string[];
  forecast: any[];
  anomalies: any[];
  summary: any;
}

export class AnalyticsService {
  private static mlScriptPath = path.join(__dirname, '../../ml/predictive_engine.py');

  /**
   * Process a CSV file: 
   * 1. Detect delimiter and schema.
   * 2. Normalize and save to DB (optional/as needed).
   * 3. Run Python ML analysis.
   */
  static async processCSV(filePath: string): Promise<AnalyticsResult> {
    const rawContent = fs.readFileSync(filePath, 'utf-8');
    const delimiter = this.detectDelimiter(rawContent);
    
    return new Promise((resolve, reject) => {
      const records: any[] = [];
      const parser = parse({
        columns: true,
        delimiter: delimiter,
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true
      });

      fs.createReadStream(filePath).pipe(parser);

      parser.on('readable', () => {
        let record;
        while ((record = parser.read()) !== null) {
          records.push(record);
        }
      });

      parser.on('error', (err) => reject(err));

      parser.on('end', async () => {
        try {
          if (records.length === 0) {
            throw new Error('CSV file is empty');
          }

          // Detect Dataset Type
          const headers = Object.keys(records[0]);
          const datasetType = detectDatasetType(headers);

          // Save normalized records to DB for persistence (standard procedure)
          const normalized = records.map(r => normalizeRecord(r, datasetType));
          await Sale.insertMany(normalized);

          // Run Python ML Engine
          const mlResult = await this.runMLAnalysis(filePath, datasetType);
          resolve(mlResult);
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  private static detectDelimiter(content: string): string {
    const delimiters = [',', ';', '\t', '|'];
    const firstLine = content.split('\n')[0];
    let bestDelimiter = ',';
    let maxCount = 0;

    for (const d of delimiters) {
      const count = firstLine.split(d).length;
      if (count > maxCount) {
        maxCount = count;
        bestDelimiter = d;
      }
    }
    return bestDelimiter;
  }

  private static async runMLAnalysis(filePath: string, datasetType: DatasetType): Promise<AnalyticsResult> {
    return new Promise((resolve, reject) => {
      const pythonProcess = spawn('python', [this.mlScriptPath, filePath, datasetType]);
      let dataString = '';
      let errorString = '';

      pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorString += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error(`ML Engine Error (Exit ${code}):`, errorString);
          return reject(new Error(`ML Engine failed: ${errorString}`));
        }
        try {
          const result = JSON.parse(dataString);
          resolve(result);
        } catch (e) {
          reject(new Error('Failed to parse ML Engine output as JSON'));
        }
      });
    });
  }

  /**
   * Aggregates all sales data for the full analytics view using high-performance MongoDB facets.
   * This is the heart of the "Antigravity Tool" — it ensures data integrity between DB and UI.
   */
  async getFullAnalyticsData(): Promise<any> {
    try {
      console.log(`[AnalyticsService] Executing high-performance aggregation...`);
      
      const stats = await Sale.aggregate([
        {
          $facet: {
            revenueTrend: [
              { $group: { 
                _id: { $dateToString: { format: "%Y-%m", date: "$date" } }, 
                revenue: { $sum: "$revenue" } 
              }},
              { $sort: { "_id": 1 } },
              { $project: { month: "$_id", revenue: { $round: ["$revenue", 0] }, _id: 0 } }
            ],
            categoryDistribution: [
              { $group: { _id: "$category", value: { $sum: "$revenue" }, orders: { $sum: "$orders" } }},
              { $sort: { value: -1 } },
              { $limit: 8 },
              { $project: { name: { $ifNull: ["$_id", "Uncategorized"] }, value: { $round: ["$value", 0] }, orders: 1, _id: 0 } }
            ],
            topProducts: [
              { $group: { 
                _id: "$product", 
                revenue: { $sum: "$revenue" }, 
                qty: { $sum: "$quantity" },
                category: { $first: "$category" },
                id: { $first: "$orderId" }
              }},
              { $sort: { revenue: -1 } },
              { $limit: 10 },
              { $project: { name: { $ifNull: ["$_id", "Unknown"] }, revenue: { $round: ["$revenue", 0] }, qty: 1, sales: "$qty", id: 1, category: 1, _id: 0 } }
            ],
            regionSales: [
              { $group: { _id: "$region", revenue: { $sum: "$revenue" } }},
              { $sort: { revenue: -1 } },
              { $project: { region: { $ifNull: ["$_id", "Unknown"] }, revenue: { $round: ["$revenue", 0] }, _id: 0 } }
            ],
            totals: [
              { $group: { _id: null, totalRevenue: { $sum: "$revenue" }, recordCount: { $sum: 1 } }}
            ]
          }
        }
      ]);

      const result = stats[0];
      const totals = result.totals[0] || { totalRevenue: 0, recordCount: 0 };

      // Map DB results to UI-ready formats
      const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const revenueTrend = result.revenueTrend.map((item: any) => {
        if (!item.month) return { ...item, name: 'Unknown' };
        const [year, month] = item.month.split('-');
        return {
          ...item,
          name: `${monthNames[parseInt(month)-1] || '???'} ${year.slice(2)}`
        };
      });

      const colors = ['#22d3ee', '#34d399', '#f43f5e', '#fbbf24', '#818cf8', '#a78bfa', '#f472b6', '#94a3b8'];
      const categoryDistribution = result.categoryDistribution.map((item: any, idx: number) => ({
        ...item,
        percentage: totals.totalRevenue > 0 ? Math.round((item.value / totals.totalRevenue) * 100) : 0,
        color: colors[idx % colors.length]
      }));

      // Calculate realistic Month-over-Month growth for Antigravity insight
      let momGrowthText = 'Revenue trends are currently stabilizing across the board.';
      let momTrend = 'flat';
      let forecast: any[] = [];

      if (revenueTrend.length >= 2) {
        const last = revenueTrend[revenueTrend.length - 1];
        const prev = revenueTrend[revenueTrend.length - 2];
        const growth = ((last.revenue - prev.revenue) / (prev.revenue || 1)) * 100;
        const direction = growth >= 0 ? 'increased' : 'decreased';
        momGrowthText = `Revenue ${direction} ${Math.abs(Math.round(growth))}% last month compared to ${prev.name}.`;
        momTrend = growth >= 0 ? 'up' : 'down';
        
        // Simple Forecast (3 months)
        const growthFactor = Math.max(0.9, Math.min(1.2, last.revenue / (prev.revenue || 1)));
        const dateMatch = last.month ? last.month.split('-') : [];
        if (dateMatch.length === 2) {
          let [year, month] = dateMatch.map(Number);
          for (let i = 1; i <= 3; i++) {
            month++; if (month > 12) { month = 1; year++; }
            forecast.push({
              month: `${year}-${String(month).padStart(2, '0')}`,
              revenue: Math.round(last.revenue * Math.pow(growthFactor, i)),
              name: `F-${i} (${monthNames[month-1] || '???'})`,
              isForecast: true
            });
          }
        }
      }

      // Proactive Strategic Insights
      const insights = [
        {
          id: 'insight-growth',
          type: 'trend',
          title: 'Antigravity Auto-Insight',
          metric: 'MoM Growth',
          value: momTrend === 'up' ? `+${momGrowthText.match(/\d+/)?.[0] || '0'}%` : `-${momGrowthText.match(/\d+/)?.[0] || '0'}%`,
          reason: momGrowthText,
          action: momTrend === 'up' ? 'Increase marketing spend to capitalize on upward momentum.' : 'Audit recent campaigns to identify performance drop-offs.',
          priority: momTrend === 'up' ? 'medium' : 'high',
          trend: momTrend
        },
        {
          id: 'insight-revenue',
          type: 'revenue',
          title: 'Category Dominance',
          metric: 'Top Driver',
          value: categoryDistribution[0]?.name || 'N/A',
          reason: `Business performance is driven primarily by ${categoryDistribution[0]?.name || 'core segments'}, contributing ${categoryDistribution[0]?.percentage || 0}% of total revenue.`,
          action: 'Allocate additional inventory budget to top-moving items within this category.',
          priority: 'high',
          trend: 'up'
        }
      ];

      return {
        revenueTrend,
        monthlyPerformance: revenueTrend,
        categoryDistribution,
        topProducts: result.topProducts,
        regionSales: result.regionSales,
        forecast,
        insights,
        dataSource: totals.recordCount > 0 ? "live" : "demo",
        recordCount: totals.recordCount,
        totalRevenue: totals.totalRevenue
      };
    } catch (error) {
      console.error("[AnalyticsService] Aggregation ERROR:", error);
      return { revenueTrend: [], categoryDistribution: [], topProducts: [], regionSales: [], forecast: [], insights: [], recordCount: 0, totalRevenue: 0 };
    }
  }

  /**
   * Generates strategic decision insights based on current data.
   * @deprecated Use getFullAnalyticsData() for unified payload.
   */
  async getDecisionInsights(): Promise<any> {
    const fullData = await this.getFullAnalyticsData();
    return fullData;
  }
}

export const analyticsService = new AnalyticsService();
