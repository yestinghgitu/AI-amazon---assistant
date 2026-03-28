
import mongoose from 'mongoose';
import { AnalyticsService, analyticsService } from './server/src/services/analytics.service';
import { Sale } from './server/src/models/Sale';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, 'server/.env') });

async function debugAnalytics() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-analytics';
    console.log('Connecting to MongoDB:', mongoUri);
    await mongoose.connect(mongoUri);

    const count = await Sale.countDocuments();
    console.log('Total Sale records in DB:', count);

    if (count > 0) {
        const samples = await Sale.find().limit(5).lean();
        console.log('Sample Records:', JSON.stringify(samples, null, 2));
        
        console.log('Running getFullAnalyticsData...');
        const data = await analyticsService.getFullAnalyticsData();
        
        console.log('Aggregation Summary:');
        console.log('- Revenue Trend Count:', data.revenueTrend.length);
        console.log('- Category Distribution Count:', data.categoryDistribution.length);
        console.log('- Monthly Performance Count:', data.monthlyPerformance.length);
        console.log('- Top Products Count:', data.topProducts.length);
        console.log('- Region Sales Count:', data.regionSales.length);
        console.log('- Total Revenue:', data.totalRevenue);
        
        if (data.revenueTrend.length > 0) {
            console.log('First Trend Item:', data.revenueTrend[0]);
        }
    } else {
        console.log('DB is EMPTY. No data to aggregate.');
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('Debug Error:', error);
  }
}

debugAnalytics();
