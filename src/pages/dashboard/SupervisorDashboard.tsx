import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  IndianRupee,
  Leaf,
  PackageX,
  ShoppingBag,
  Warehouse,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/ui/Common';
import { StatCard } from '../../components/ui/StatCard';
import { calculateMargin, formatINR } from '../../utils/format';

export const SupervisorDashboard: React.FC = () => {
  const { products, orders, inventoryHistory, updateProduct } = useApp();
  const navigate = useNavigate();

  const activeProducts = products.filter((p) => p.status === 'Active').length;
  const lowStockProducts = products.filter(
    (p) => p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert
  );
  const outOfStockProducts = products.filter((p) => p.stockQuantity === 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supervisor Operations Desk"
        description="Manage fresh vegetable catalog, stock freshness, customer app visibility, and daily pricing."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate('/visibility')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E6EBE5] bg-white px-4 py-2 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
            >
              <Eye className="h-4 w-4" /> App Visibility Preview
            </button>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
            >
              <IndianRupee className="h-4 w-4 text-[#B7E66B]" /> Manage Pricing
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Products"
          value={products.length}
          subtitle="Across Vegetables category"
          icon={Leaf}
          accent="primary"
          onClick={() => navigate('/products')}
        />
        <StatCard
          title="Active Products"
          value={activeProducts}
          subtitle={`${products.filter((p) => p.showOnCustomerApp).length} visible on Customer App`}
          icon={CheckCircle2}
          trend={{ value: 'Live in catalog', positive: true }}
        />
        <StatCard
          title="Low Stock Alerts"
          value={lowStockProducts.length}
          subtitle="Below minimum threshold"
          icon={AlertTriangle}
          accent="warning"
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          title="Out of Stock"
          value={outOfStockProducts.length}
          subtitle="Hidden from checkout"
          icon={PackageX}
          accent="danger"
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          title="Today's Orders"
          value={orders.length + 412}
          subtitle="High demand on Tomato & Palak"
          icon={ShoppingBag}
        />
        <StatCard
          title="Stock Updates Today"
          value={inventoryHistory.length}
          subtitle="Adjustments & arrivals logged"
          icon={Warehouse}
          onClick={() => navigate('/inventory')}
        />
      </div>

      {/* Quick App Visibility & Pricing Control */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="neu-surface rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D]">
                Quick App Visibility Toggles
              </h2>
              <p className="text-xs text-[#718078]">Instantly show or hide vegetables on Customer App</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/visibility')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#174D35] hover:underline"
            >
              Full Preview <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E6EBE5]">
            {products.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="h-10 w-10 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#17251D]">{p.name}</p>
                    <p className="text-xs text-[#718078]">
                      {formatINR(p.sellingPrice)}/{p.unit} • Stock: {p.stockQuantity}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateProduct(p.id, { showOnCustomerApp: !p.showOnCustomerApp })}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    p.showOnCustomerApp
                      ? 'bg-emerald-50 text-[#174D35] border border-emerald-200'
                      : 'bg-stone-100 text-stone-600 border border-stone-200'
                  }`}
                >
                  {p.showOnCustomerApp ? 'Visible' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="neu-surface rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D]">
                Margin & Low Stock Watchlist
              </h2>
              <p className="text-xs text-[#718078]">Monitor vendor purchase vs selling price margins</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#174D35] hover:underline"
            >
              Edit Prices <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E6EBE5]">
            {products.slice(0, 5).map((p) => {
              const { profit, marginPercent } = calculateMargin(p.purchasePrice, p.sellingPrice);
              return (
                <div key={p.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="text-sm font-semibold text-[#17251D]">{p.name}</p>
                    <p className="text-[#718078]">
                      Buy {formatINR(p.purchasePrice)} → Sell {formatINR(p.sellingPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-[#2E8B57]">
                      +{formatINR(profit)} ({marginPercent}%)
                    </p>
                    <p className="text-[#718078]">
                      Stock: <span className="font-semibold text-[#17251D]">{p.stockQuantity}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
