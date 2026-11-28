import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { REVENUE_CHART_DATA } from '../../data/mockData';
import { exportToCSV, formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';

type ReportTab =
  | 'Daily Sales'
  | 'Monthly Revenue'
  | 'Orders'
  | 'Product Performance'
  | 'Inventory'
  | 'Delivery Partners'
  | 'Vendor Supply'
  | 'Returns & Refunds'
  | 'Customer Growth';

const ALL_TABS: ReportTab[] = [
  'Daily Sales',
  'Monthly Revenue',
  'Orders',
  'Product Performance',
  'Inventory',
  'Delivery Partners',
  'Vendor Supply',
  'Returns & Refunds',
  'Customer Growth',
];

export const ReportsPage: React.FC = () => {
  const { currentUser, products, orders, deliveryPartners, farmers, returns, customers } =
    useApp();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? '#2A302D' : '#E6EBE5';
  const tickColor = isDark ? '#98A29D' : '#718078';
  const tooltipStyle = {
    borderRadius: 12,
    border: `1px solid ${gridColor}`,
    backgroundColor: isDark ? '#191D1B' : '#FFFFFF',
    color: isDark ? '#ECEFED' : '#17251D',
    fontSize: 12,
  };

  const isSupervisor = currentUser?.role === 'supervisor';
  const availableTabs = isSupervisor
    ? (['Product Performance', 'Inventory'] as ReportTab[])
    : ALL_TABS;

  const [activeTab, setActiveTab] = useState<ReportTab>(availableTabs[0]);
  const [dateFrom, setDateFrom] = useState('2026-11-01');
  const [dateTo, setDateTo] = useState('2026-11-26');

  const handleExport = () => {
    if (activeTab === 'Product Performance' || activeTab === 'Inventory') {
      exportToCSV(
        'arvestcart-product-report.csv',
        products.map((p) => ({
          SKU: p.sku,
          Name: p.name,
          Stock: p.stockQuantity,
          SellingPrice: p.sellingPrice,
          SalesCount: p.salesCount,
          RevenueINR: p.revenueGenerated,
        }))
      );
    } else if (activeTab === 'Vendor Supply') {
      exportToCSV(
        'arvestcart-farmer-supply.csv',
        farmers.map((f) => ({
          Farmer: f.name,
          Village: f.village,
          SuppliedKg: f.totalSuppliedKg,
          Orders: f.totalOrdersCount,
          PaidINR: f.paidAmount,
        }))
      );
    } else {
      exportToCSV(
        'arvestcart-revenue-report.csv',
        REVENUE_CHART_DATA.monthly.map((m) => ({
          Month: m.label,
          RevenueINR: m.revenue,
          Orders: m.orders,
        }))
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Business Intelligence"
        description={
          isSupervisor
            ? 'Catalog performance and perishable inventory analytics.'
            : 'Comprehensive sales, supply chain, partner SLA, and growth reports.'
        }
        actions={
          <div className="flex max-w-full flex-wrap items-center gap-2">
            <div className="neu-inset flex max-w-full flex-wrap items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="border-0 bg-transparent !shadow-none focus:outline-none"
              />
              <span>–</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="border-0 bg-transparent !shadow-none focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
            >
              <Download className="h-4 w-4 text-[#B7E66B]" /> Export CSV
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {availableTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab
                ? 'bg-[#174D35] text-white'
                : 'border border-[#E6EBE5] bg-white text-[#718078] hover:text-[#17251D]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="neu-surface rounded-2xl p-5">
          <p className="text-xs text-[#718078]">Report Scope</p>
          <p className="font-display mt-1 text-xl font-bold text-[#17251D]">{activeTab}</p>
        </div>
        <div className="neu-surface rounded-2xl p-5">
          <p className="text-xs text-[#718078]">Total Catalog Revenue</p>
          <p className="font-display mt-1 text-xl font-bold text-[#174D35]">
            {formatINR(products.reduce((s, p) => s + p.revenueGenerated, 0))}
          </p>
        </div>
        <div className="neu-surface rounded-2xl p-5">
          <p className="text-xs text-[#718078]">Active Records</p>
          <p className="font-display mt-1 text-xl font-bold text-[#2E8B57]">
            {orders.length} Orders • {customers.length} Customers
          </p>
        </div>
      </div>

      {/* Chart + Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="neu-surface rounded-2xl p-5">
          <h3 className="font-display mb-4 text-sm font-bold text-[#17251D]">
            {activeTab} Trend
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {activeTab === 'Monthly Revenue' || activeTab === 'Customer Growth' ? (
                <LineChart data={REVENUE_CHART_DATA.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} />
                  <YAxis tick={{ fontSize: 11, fill: tickColor }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke={isDark ? '#4CAF7D' : '#174D35'}
                    strokeWidth={2.5}
                  />
                </LineChart>
              ) : (
                <BarChart data={products.slice(0, 6)}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: tickColor }}
                    tickFormatter={(v: string) => v.split(' ').slice(-1)[0]}
                  />
                  <YAxis tick={{ fontSize: 11, fill: tickColor }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="salesCount" name="Units Sold" fill="#2E8B57" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className="neu-surface overflow-hidden rounded-2xl">
          <div className="border-b border-[#E6EBE5] px-5 py-4">
            <h3 className="font-display text-sm font-bold text-[#17251D]">
              {activeTab} Data Breakdown
            </h3>
          </div>
          <div className="max-h-72 overflow-y-auto">
            {activeTab === 'Delivery Partners' ? (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F3] text-[#718078] uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Partner</th>
                    <th className="px-4 py-2.5">Deliveries</th>
                    <th className="px-4 py-2.5">SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EBE5]">
                  {deliveryPartners.map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-2.5 font-semibold">{d.name}</td>
                      <td className="px-4 py-2.5 font-mono">{d.totalDeliveries}</td>
                      <td className="px-4 py-2.5 font-mono text-[#2E8B57]">
                        {d.monthlyPerformance}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : activeTab === 'Vendor Supply' ? (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F3] text-[#718078] uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Vendor</th>
                    <th className="px-4 py-2.5">Supplied</th>
                    <th className="px-4 py-2.5">Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EBE5]">
                  {farmers.map((f) => (
                    <tr key={f.id}>
                      <td className="px-4 py-2.5 font-semibold">{f.name}</td>
                      <td className="px-4 py-2.5 font-mono">{f.totalSuppliedKg} Kg</td>
                      <td className="px-4 py-2.5 font-mono text-[#174D35]">
                        {formatINR(f.paidAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : activeTab === 'Returns & Refunds' ? (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F3] text-[#718078] uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Return ID</th>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EBE5]">
                  {returns.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-2.5 font-mono font-semibold">{r.id}</td>
                      <td className="px-4 py-2.5">{r.productName}</td>
                      <td className="px-4 py-2.5 font-mono">{formatINR(r.refundAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F3] text-[#718078] uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">Units Sold</th>
                    <th className="px-4 py-2.5">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EBE5]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-semibold">{p.name}</td>
                      <td className="px-4 py-2.5 font-mono">{p.salesCount}</td>
                      <td className="px-4 py-2.5 font-mono text-[#174D35]">
                        {formatINR(p.revenueGenerated)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
