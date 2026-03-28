
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { Sale } from './src/models/Sale';

async function test() {
  dotenv.config();
  const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/aibiz_dashboard";
  
  console.log('Connecting to:', MONGO_URI);
  await mongoose.connect(MONGO_URI);
  console.log('Connected.');

  const count = await Sale.countDocuments();
  console.log('Total sales in "sales" collection:', count);

  const allRecords = await Sale.find().limit(2).lean();
  console.log('Sample data:', JSON.stringify(allRecords, null, 2));

  process.exit(0);
}

test().catch(err => {
  console.error(err);
  process.exit(1);
});
