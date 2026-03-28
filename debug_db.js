
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, 'server/.env') });

async function debugData() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-analytics';
    console.log('Connecting to:', mongoUri);
    await mongoose.connect(mongoUri);

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));

    const Sale = mongoose.connection.db.collection('sales'); // matches common pluralization
    const count = await Sale.countDocuments();
    console.log('Total sales:', count);

    if (count > 0) {
      const sample = await Sale.findOne({});
      console.log('Sample record:', JSON.stringify(sample, null, 2));
      
      const distinctCategories = await Sale.distinct('category');
      console.log('Categories:', distinctCategories);

      const distinctRegions = await Sale.distinct('region');
      console.log('Regions:', distinctRegions);

      // Check date format specifically
      const dateSample = await Sale.find({}, { projection: { date: 1 } }).limit(5).toArray();
      console.log('Date samples:', dateSample.map(s => `${typeof s.date} : ${s.date}`));
    }

    await mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err);
  }
}

debugData();
