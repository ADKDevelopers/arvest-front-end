import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock,
  Flame,
  IndianRupee,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { REVENUE_CHART_DATA } from '../../data/mockData';
import { formatDateTime, formatINR, formatNumber } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Order } from '../../types';
import { Modal } from '../../components/ui/Modal';

type PeriodKey = 'daily' | 'weekly' | 'monthly' | 'yearly';

export const AdminDashboard: React.FC = () => {
  const { orders, products, deliveryPartners, returns, activityLogs } = useApp();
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
  const tooltipItemStyle = {
    color: isDark ? '#ECEFED' : '#17251D',
  };
  const navigate = useNavigate();

  const [period, setPeriod] = useState<PeriodKey>('weekly');
  const [dateFrom, setDateFrom] = useState('2026-11-20');
  const [dateTo, setDateTo] = useState('2026-11-26');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const pendingOrdersCount = orders.filter((o) =>
    ['New', 'Confirmed', 'Preparing', 'Ready for Pickup'].includes(o.orderStatus)
  ).length;
  const deliveredTodayCount = orders.filter((o) => o.orderStatus === 'Delivered').length;
  const todayRevenue = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + o.finalAmount, 0);
  const awaitingReturnApproval = returns.filter((r) => r.status === 'Requested').length;

  const orderStatusBreakdown = useMemo(() => {
    const completed = orders.filter((o) => o.orderStatus === 'Delivered').length;
    const pending = orders.filter((o) =>
      ['New', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Assigned', 'Picked Up', 'Out for Delivery'].includes(
        o.orderStatus
      )
    ).length;
    const cancelled = orders.filter((o) => o.orderStatus === 'Cancelled').length;
    const returned = orders.filter((o) =>
      ['Return Requested', 'Returned', 'Refunded'].includes(o.orderStatus)
    ).length;

    return [
      { name: 'Completed', value: completed || 2, color: '#174D35' },
      { name: 'In Progress / Pending', value: pending || 3, color: '#2E8B57' },
      { name: 'Returned', value: returned || 1, color: '#E7A83E' },
      { name: 'Cancelled', value: cancelled || 1, color: '#D94C4C' },
    ];
  }, [orders]);

  const availablePartners = deliveryPartners.filter((p) => p.availability === 'Available').length;
  const busyPartners = deliveryPartners.filter((p) => p.availability === 'Busy').length;
  const offlinePartners = deliveryPartners.filter((p) => p.availability === 'Offline').length;
  const activeDeliveries = orders.filter((o) =>
    ['Assigned', 'Picked Up', 'Out for Delivery'].includes(o.orderStatus)
  ).length;

  const lowStockProducts = products.filter(
    (p) => p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert
  );
  const outOfStockProducts = products.filter((p) => p.stockQuantity === 0);
  const expiringProducts = products.filter((p) => p.expiryDaysLeft > 0 && p.expiryDaysLeft <= 2);
  const highDemandProducts = [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 3);

  const chartSeries = REVENUE_CHART_DATA[period];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Command Center"
        description="Real-time pulse of ArvestCart farm-to-consumer orders, fresh inventory, and fleet."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="neu-inset flex max-w-full flex-wrap items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs">
              <span className="text-[#718078]">Range:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="border-0 bg-transparent !shadow-none font-medium text-[#17251D] focus:outline-none"
              />
              <span className="text-[#718078]">–</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="border-0 bg-transparent !shadow-none font-medium text-[#17251D] focus:outline-none"
              />
            </div>
          </div>
        }
      />

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Revenue (Today)"
          value={formatINR(todayRevenue + 124800)}
          subtitle="Gross basket value incl. UPI & COD"
          icon={IndianRupee}
          trend={{ value: '+18.4% vs yesterday', positive: true }}
          sparkline={[62, 74, 70, 88, 95, 110, 125]}
          accent="primary"
        />
        <StatCard
          title="Total App Downloads"
          value="48,920"
          subtitle="Android: 34,120 • iOS: 14,800"
          icon={Smartphone}
          trend={{ value: '+12.6% this month', positive: true }}
          sparkline={[30, 34, 38, 40, 44, 46, 49]}
        />
        <StatCard
          title="Total Orders"
          value={formatNumber(orders.length + 412)}
          subtitle="vs 389 orders yesterday"
          icon={ShoppingBag}
          trend={{ value: '+7.5% vs prev day', positive: true }}
          sparkline={[45, 52, 48, 60, 58, 64, 70]}
          onClick={() => navigate('/orders')}
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrdersCount}
          subtitle="Awaiting confirmation or packing"
          icon={Clock}
          trend={{ value: 'Needs immediate dispatch', positive: false }}
          accent="warning"
          onClick={() => navigate('/orders')}
        />
        <StatCard
          title="Return Count"
          value={returns.length}
          subtitle={`${awaitingReturnApproval} awaiting approval`}
          icon={RotateCcw}
          trend={{ value: '1.2% return rate', positive: true }}
          accent="danger"
          onClick={() => navigate('/returns')}
        />
        <StatCard
          title="Total Deliveries"
          value={deliveredTodayCount + 368}
          subtitle="Completed deliveries today (98.4% on-time)"
          icon={CheckCircle2}
          trend={{ value: '+9.2% efficiency', positive: true }}
          sparkline={[50, 55, 54, 62, 68, 72, 78]}
          onClick={() => navigate('/delivery-ops')}
        />
      </div>

      {/* Revenue Analytics + Order Analytics */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Revenue & Orders Charts */}
        <div className="neu-surface rounded-2xl p-5 xl:col-span-2">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D]">
                Revenue & Order Volume
              </h2>
              <p className="text-xs text-[#718078]">
                Current period vs previous period comparison
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#E6EBE5] bg-[#F7F8F3] p-1">
              {(['daily', 'weekly', 'monthly', 'yearly'] as PeriodKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPeriod(key)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                    period === key
                      ? 'bg-[#174D35] text-white shadow-sm'
                      : 'text-[#718078] hover:text-[#17251D]'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold text-[#718078]">Revenue Trend (INR)</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartSeries} margin={{ top: 5, right: 8, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={isDark ? '#4CAF7D' : '#174D35'}
                          stopOpacity={isDark ? 0.35 : 0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor={isDark ? '#4CAF7D' : '#174D35'}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: tickColor }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : `${v / 1000}k`)}
                    />
                    <Tooltip
                      cursor={false}
                      contentStyle={tooltipStyle}
                      itemStyle={tooltipItemStyle}
                      labelStyle={tooltipItemStyle}
                      formatter={(val: number) => formatINR(val)}
                    />
                    <Area
                      type="monotone"
                      dataKey="prevRevenue"
                      name="Previous"
                      stroke="#B7E66B"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      fill="none"
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Current"
                      stroke={isDark ? '#4CAF7D' : '#174D35'}
                      strokeWidth={2.5}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-[#718078]">Orders Volume</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartSeries} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={false} contentStyle={tooltipStyle} />
                    <Bar dataKey="orders" name="Orders" fill="#2E8B57" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Order Analytics Donut + Delivery Operations */}
        <div className="flex flex-col gap-6">
          <div className="neu-surface rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-[#17251D]">Order Breakdown</h2>
            <p className="text-xs text-[#718078]">Live distribution across {orders.length} active records</p>

            <div className="mt-3 flex flex-col items-center gap-4 min-[420px]:flex-row">
              <div className="h-40 w-40 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={orderStatusBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={44}
                      outerRadius={66}
                      paddingAngle={3}
                      stroke={isDark ? '#191D1B' : '#FFFFFF'}
                    >
                      {orderStatusBreakdown.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip cursor={false} contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex-1 space-y-2">
                {orderStatusBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-[#718078]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold text-[#17251D]">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="neu-surface rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#17251D]">Delivery Fleet</h2>
              <button
                type="button"
                onClick={() => navigate('/delivery-ops')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#174D35] hover:underline"
              >
                Live Ops <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F7F8F3] p-3">
                <p className="text-[11px] text-[#718078]">Total Partners</p>
                <p className="font-display mt-0.5 text-lg font-bold text-[#17251D]">
                  {deliveryPartners.length}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/35">
                <p className="text-[11px] text-[#2E8B57] dark:text-emerald-300">Available</p>
                <p className="font-display mt-0.5 text-lg font-bold text-[#174D35] dark:text-emerald-200">
                  {availablePartners}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/35">
                <p className="text-[11px] text-amber-800 dark:text-amber-300">Busy / Delivering</p>
                <p className="font-display mt-0.5 text-lg font-bold text-amber-900 dark:text-amber-200">
                  {busyPartners} ({activeDeliveries} orders)
                </p>
              </div>
              <div className="rounded-xl bg-stone-100 p-3 dark:bg-[#202523]">
                <p className="text-[11px] text-stone-600 dark:text-[#98A29D]">Offline</p>
                <p className="font-display mt-0.5 text-lg font-bold text-stone-800 dark:text-[#ECEFED]">
                  {offlinePartners}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Alerts */}
      <div className="neu-surface rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-[#17251D]">
              Perishable Inventory Alerts
            </h2>
            <p className="text-xs text-[#718078]">
              Actionable stockouts, low thresholds, near-expiry greens, and top movers
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/inventory')}
            className="rounded-xl border border-[#E6EBE5] px-3 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
          >
            Manage Inventory
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-amber-200/70 bg-amber-50/60 p-4 dark:border-amber-800/40 dark:bg-amber-950/25">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 text-[#E7A83E]" />
              Low Stock ({lowStockProducts.length})
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-amber-950 dark:text-amber-100">
              {lowStockProducts.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span className="truncate pr-2">{p.name}</span>
                  <span className="font-mono font-semibold">
                    {p.stockQuantity} {p.unit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 p-4 dark:border-rose-800/40 dark:bg-rose-950/25">
            <div className="flex items-center gap-2 text-xs font-bold text-[#D94C4C] dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              Out of Stock ({outOfStockProducts.length})
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-rose-950 dark:text-rose-100">
              {outOfStockProducts.length === 0 ? (
                <li className="text-[#718078]">All products in stock</li>
              ) : (
                outOfStockProducts.map((p) => (
                  <li key={p.id} className="flex justify-between">
                    <span className="truncate pr-2">{p.name}</span>
                    <span className="font-semibold">Restock now</span>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-orange-200/70 bg-orange-50/60 p-4 dark:border-orange-800/40 dark:bg-orange-950/25">
            <div className="flex items-center gap-2 text-xs font-bold text-orange-900 dark:text-orange-300">
              <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              Nearing Expiry ({expiringProducts.length})
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-orange-950 dark:text-orange-100">
              {expiringProducts.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span className="truncate pr-2">{p.name}</span>
                  <span className="font-semibold">{p.expiryDaysLeft}d left</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-4 dark:border-emerald-800/40 dark:bg-emerald-950/25">
            <div className="flex items-center gap-2 text-xs font-bold text-[#174D35] dark:text-emerald-300">
              <Flame className="h-4 w-4 text-[#2E8B57] dark:text-emerald-400" />
              High Demand
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#17251D] dark:text-emerald-100">
              {highDemandProducts.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span className="truncate pr-2">{p.name}</span>
                  <span className="font-mono font-semibold">{p.salesCount} sold</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Orders + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="neu-surface overflow-hidden rounded-2xl xl:col-span-2">
          <div className="flex items-center justify-between border-b border-[#E6EBE5] px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D]">Recent Orders</h2>
              <p className="text-xs text-[#718078]">Click any order to inspect items & timeline</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="text-xs font-semibold text-[#174D35] hover:underline"
            >
              View All Orders
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Partner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5]">
                {orders.slice(0, 6).map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="cursor-pointer transition-colors hover:bg-[#F7F8F3]/70"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#174D35]">
                      {order.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-semibold text-[#17251D]">{order.customerName}</p>
                      <p className="text-[11px] text-[#718078]">{formatDateTime(order.orderDate)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#718078]">{order.items.length} items</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#17251D]">
                      {formatINR(order.finalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#718078]">
                      {order.deliveryPartnerName || 'Unassigned'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div className="neu-surface rounded-2xl p-5">
          <h2 className="font-display text-base font-bold text-[#17251D]">Recent Activity</h2>
          <p className="text-xs text-[#718078]">Live operations audit feed</p>
          <div className="mt-4 space-y-4">
            {activityLogs.slice(0, 6).map((act) => (
              <div key={act.id} className="flex gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F7F8F3] text-[#174D35]">
                  {act.type === 'partner' ? (
                    <Bike className="h-3.5 w-3.5" />
                  ) : act.type === 'order' ? (
                    <Truck className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#17251D]">{act.title}</p>
                  <p className="text-[11px] text-[#718078]">{act.description}</p>
                  <p className="mt-0.5 text-[10px] text-[#718078]/80">
                    {act.actor} • {act.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Order Preview Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.id}` : ''}
        subtitle={selectedOrder ? `${selectedOrder.customerName} • ${selectedOrder.locationArea}` : ''}
        size="md"
        footer={
          <button
            type="button"
            onClick={() => {
              setSelectedOrder(null);
              navigate('/orders');
            }}
            className="rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
          >
            Open in Order Manager
          </button>
        }
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F8F3] p-3.5">
              <div>
                <p className="text-xs text-[#718078]">Delivery Address</p>
                <p className="text-xs font-semibold text-[#17251D]">{selectedOrder.deliveryAddress}</p>
              </div>
              <StatusBadge status={selectedOrder.orderStatus} size="md" />
            </div>
            <div className="divide-y divide-[#E6EBE5] rounded-xl border border-[#E6EBE5]">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between p-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="h-9 w-9 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#17251D]">{item.productName}</p>
                      <p className="text-[#718078]">
                        {item.quantity} {item.unit} × {formatINR(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-[#17251D]">
                    {formatINR(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm font-bold text-[#17251D]">
              <span>Final Amount ({selectedOrder.paymentMethod})</span>
              <span className="font-mono">{formatINR(selectedOrder.finalAmount)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
