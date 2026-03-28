import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema({
  date:        { type: Date,   default: () => new Date() },
  revenue:     { type: Number, default: 0 },
  orders:      { type: Number, default: 1 },
  category:    { type: String, default: 'Uncategorized' },
  region:      { type: String, default: '' },
  product:     { type: String, default: '' },
  quantity:    { type: Number, default: 1 },
  orderId:     { type: String, index: true, default: '' },
  datasetType: { type: String, enum: ['product', 'orders', 'unknown'], default: 'unknown' },
}, { timestamps: true });

export const Sale = mongoose.model('Sale', saleSchema);
