"use client";

import { Package, ArrowUpRight, ShoppingCart, DollarSign } from 'lucide-react';

export default function ProductPerformance({ products }: { products: any[] }) {
  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl hover:shadow-primary/5 transition-all overflow-hidden h-full">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#f43f5e]/10 border border-[#f43f5e]/20">
            <Package className="h-5 w-5 text-[#f43f5e]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">Product Performance Leaderboard</h3>
            <p className="text-xs text-muted-foreground">Top 10 drivers by revenue and volume</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Global Ranking</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50">
              <th className="text-left py-4 px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Product Details</th>
              <th className="text-center py-4 px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</th>
              <th className="text-right py-4 px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Inventory</th>
              <th className="text-right py-4 px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Orders</th>
              <th className="text-right py-4 px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {products?.map((product, idx) => (
              <tr key={idx} className="group hover:bg-primary/5 transition-all cursor-default">
                <td className="py-4 px-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-secondary/50 border border-border text-xs font-bold text-muted-foreground group-hover:border-primary/30 group-hover:text-primary transition-all">
                      #{idx + 1}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{product.name}</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase">{product.id}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2 text-center">
                  <span className="inline-flex px-2.5 py-1 rounded-full bg-secondary/30 border border-border text-[10px] font-bold text-muted-foreground">
                    {product.category}
                  </span>
                </td>
                <td className="py-4 px-2 text-right">
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-bold text-foreground">{product.qty}</span>
                    <span className="text-[9px] text-muted-foreground">In Stock</span>
                  </div>
                </td>
                <td className="py-4 px-2 text-right">
                  <span className="text-xs font-bold text-foreground">{(product.qty * 1.2).toFixed(0)}</span>
                </td>
                <td className="py-4 px-2 text-right">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-black text-[#FF9900] group-hover:scale-105 transition-transform">
                      ${product.revenue.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1 text-[9px] text-emerald-500 font-bold">
                      <ArrowUpRight className="h-2 w-2" />
                      +12.4%
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
