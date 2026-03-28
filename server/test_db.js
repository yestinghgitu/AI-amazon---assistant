const mongoose = require('mongoose');
const path = require('path');

// Connect to DB
mongoose.connect('mongodb://localhost:27017/aibiz_dashboard')
  .then(async () => {
    console.log("Connected to MongoDB.");
    
    // Check raw Sale document
    const Sale = mongoose.model('Sale', new mongoose.Schema({
      date: Date,
      revenue: Number,
      orders: Number,
      category: String,
      region: String,
      product: String,
      quantity: Number,
      orderId: String,
      datasetType: String,
    }, { timestamps: true, strict: false })); // strict:false to see everything

    const count = await Sale.countDocuments();
    console.log(`Total Sales in DB: ${count}`);

    const sample = await Sale.findOne().sort({ createdAt: -1 });
    console.log("Sample recent record:", sample);

    // Run the aggregation pipeline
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
          totals: [
            { $group: { _id: null, totalRevenue: { $sum: "$revenue" }, recordCount: { $sum: 1 } }}
          ]
        }
      }
    ]);

    console.log("Aggregation Result:", JSON.stringify(stats[0], null, 2));

    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
