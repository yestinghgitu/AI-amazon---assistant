export class AnalyticsEngine {
  /**
   * Process raw dataset and extract key metrics.
   * Assumes data has structured fields (e.g. quantity, amount, categories).
   * It scales with O(n) logic.
   */
  static processMetrics(data: any[]): Record<string, any> {
    if (!data || data.length === 0) return {};

    let totalRevenue = 0;
    let totalItems = 0;
    const categoryRevenue: Record<string, number> = {};
    const productRevenue: Record<string, number> = {};

    for (let i = 0; i < data.length; i++) {
        const row = data[i];

        // Normalizing potentially messy CSV data
        const qty = parseFloat(row.quantity || row.Quantity || row.qty || 0);
        
        let price = parseFloat(row.price || row.Price || row.amount || row.Amount || 0);
        
        // Sometimes amount is already total, but let's assume price*qty if both exists, otherwise use what's available
        let rowRevenue = 0;
        if (qty > 0 && price > 0 && row.price) {
          rowRevenue = qty * price;
        } else {
          rowRevenue = price || parseFloat(row.total || row.Total || 0);
        }

        const category = row.category || row.Category || 'Other';
        const product = row.product || row.Product || row.name || row.Name || 'Unknown';

        totalRevenue += rowRevenue;
        totalItems += qty;

        categoryRevenue[category] = (categoryRevenue[category] || 0) + rowRevenue;
        productRevenue[product] = (productRevenue[product] || 0) + rowRevenue;
    }

    // Determine Top Category
    let topCategory = 'None';
    let maxCatVal = -1;
    for (const [cat, val] of Object.entries(categoryRevenue)) {
        if (val > maxCatVal) {
            topCategory = cat;
            maxCatVal = val;
        }
    }

    // Determine Top Products
    const sortedProducts = Object.entries(productRevenue)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, r]) => ({ name, revenue: r }));

    return {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalItems,
      topCategory,
      topCategoryRevenue: Number(maxCatVal.toFixed(2)),
      topProducts: sortedProducts,
      categoryDistribution: categoryRevenue
    };
  }
}
