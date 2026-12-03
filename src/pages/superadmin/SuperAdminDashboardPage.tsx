import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Building2,
  CheckCircle2,
  IndianRupee,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatINR } from '../../utils/format';

type DateRangePreset = 'today' | '7d' | '30d' | 'monthly' | 'yearly' | 'custom';

export const SuperAdminDashboardPage: React.FC = () => {
  const { orders, returns, clients, users, customers, warehouses } = useApp();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [preset, setPreset] = useState<DateRangePreset>('yearly');
  const [chartType, setChartType] = useState<'bar' | 'graph'>('bar');
  const [customStart, setCustomStart] = useState('2026-01-01');
  const [customEnd, setCustomEnd] = useState(() => new Date().toISOString().slice(0, 10));

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

    return orders.filter((o) => {
      const orderDay = o.orderDate.slice(0, 10);
      if (preset === 'today') return orderDay === todayStr;
      if (preset === '7d') {
        const d = new Date(now);
        d.setDate(d.getDate() - 7);
        return orderDay >= d.toISOString().slice(0, 10);
      }
      if (preset === '30d') {
        const d = new Date(now);
        d.setDate(d.getDate() - 30);
        return orderDay >= d.toISOString().slice(0, 10);
      }
      if (preset === 'monthly') {
        return orderDay.slice(0, 7) === todayStr.slice(0, 7);
      }
      if (preset === 'custom') {
        return (!customStart || orderDay >= customStart) && (!customEnd || orderDay <= customEnd);
      }
      return true; // yearly / all
    });
  }, [orders, preset, customStart, customEnd]);

  const metrics = useMemo(() => {
    const completed = filteredOrders.filter((o) => o.orderStatus === 'Delivered');
    const cancelled = filteredOrders.filter((o) => o.orderStatus === 'Cancelled');
    const returned = filteredOrders.filter((o) =>
      ['Return Requested', 'Returned', 'Refunded'].includes(o.orderStatus)
    );

    const grossOrderValue = filteredOrders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.finalAmount, 0);

    const refundsTotal = returns
      .filter((r) => ['Approved', 'Refund Processing', 'Refunded'].includes(r.status))
      .reduce((sum, r) => sum + r.refundAmount, 0);

    const netSales = Math.max(0, grossOrderValue - refundsTotal);
    const validOrdersCount = filteredOrders.filter((o) => o.orderStatus !== 'Cancelled').length;
    const avgOrderValue = validOrdersCount > 0 ? Math.round(grossOrderValue / validOrdersCount) : 0;

    return {
      grossOrderValue,
      refundsTotal,
      netSales,
      completedCount: completed.length,
      cancelledCount: cancelled.length,
      returnedCount: returned.length,
      avgOrderValue,
      activeClients: clients.filter((c) => c.status === 'Active').length,
      totalAdmins: users.filter((u) => u.role === 'admin').length,
    };
  }, [filteredOrders, returns, clients, users]);

  const clientBreakdown = useMemo(
    () =>
      clients.map((client) => {
        const clientOrders = filteredOrders.filter(
          (o) => (o.clientId || 'CLI-001') === client.id && o.orderStatus !== 'Cancelled'
        );
        const gross = clientOrders.reduce((sum, o) => sum + o.finalAmount, 0);
        const adminsCount = users.filter(
          (u) => u.role === 'admin' && u.clientId === client.id
        ).length;
        return {
          client,
          ordersCount: clientOrders.length,
          grossRevenue: gross,
          adminsCount,
        };
      }),
    [clients, filteredOrders, users]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Control & Revenue Analytics"
        description="Multi-client SaaS overview, gross vs. net revenue metrics, and platform-wide operations."
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: '7d', label: '7 Days' },
                { id: '30d', label: '30 Days' },
                { id: 'monthly', label: 'Monthly' },
                { id: 'yearly', label: 'Yearly' },
                { id: 'custom', label: 'Custom' },
              ] as { id: DateRangePreset; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  preset === p.id
                    ? 'bg-[#174D35] text-white'
                    : 'border border-[#E6EBE5] bg-white text-[#718078] hover:text-[#17251D] dark:border-[#2A302D] dark:bg-[#191D1B]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        }
      />

      {preset === 'custom' && (
        <div className="neu-surface flex flex-wrap items-center gap-3 rounded-2xl p-4 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-[#718078]">Start Date</label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="h-9 rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#718078]">End Date</label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="h-9 rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
            />
          </div>
        </div>
      )}

      {/* Primary Revenue & Platform KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="neu-surface rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#718078]">
            <span>Gross Order Value</span>
            <IndianRupee className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#17251D] tabular-nums dark:text-[#ECEFED]">
            {formatINR(metrics.grossOrderValue)}
          </p>
          <p className="mt-1 text-[11px] text-[#718078]">
            Avg. Order Value: {formatINR(metrics.avgOrderValue)}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#718078]">
            <span>Net Sales (Post-Refunds)</span>
            <TrendingUp className="h-4 w-4 text-[#2E8B57]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#2E8B57] tabular-nums">
            {formatINR(metrics.netSales)}
          </p>
          <p className="mt-1 text-[11px] text-[#718078]">
            Refunds deducted: {formatINR(metrics.refundsTotal)}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#718078]">
            <span>Active Clients & Admins</span>
            <Building2 className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#17251D] tabular-nums dark:text-[#ECEFED]">
            {metrics.activeClients} / {clients.length}
          </p>
          <p className="mt-1 text-[11px] text-[#718078]">
            {metrics.totalAdmins} Admin accounts • {warehouses.length} hubs
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#718078]">
            <span>Platform Customers</span>
            <Users className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#17251D] tabular-nums dark:text-[#ECEFED]">
            {customers.length}
          </p>
          <p className="mt-1 text-[11px] text-[#718078]">
            Completed: {metrics.completedCount} • Cancelled: {metrics.cancelledCount} • Returns:{' '}
            {metrics.returnedCount}
          </p>
        </div>
      </div>

      {/* Secondary Order Status Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="neu-surface flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-xs text-[#718078]">Completed Orders</p>
            <p className="font-display text-xl font-bold text-[#2E8B57] tabular-nums">
              {metrics.completedCount}
            </p>
          </div>
          <CheckCircle2 className="h-6 w-6 text-[#2E8B57]" />
        </div>
        <div className="neu-surface flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-xs text-[#718078]">Cancelled Orders</p>
            <p className="font-display text-xl font-bold text-[#D94C4C] tabular-nums">
              {metrics.cancelledCount}
            </p>
          </div>
          <XCircle className="h-6 w-6 text-[#D94C4C]" />
        </div>
        <div className="neu-surface flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-xs text-[#718078]">Returned / Refunded</p>
            <p className="font-display text-xl font-bold text-[#E7A83E] tabular-nums">
              {metrics.returnedCount}
            </p>
          </div>
          <RotateCcw className="h-6 w-6 text-[#E7A83E]" />
        </div>
      </div>

      {/* Client-wise Revenue Chart + Table */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="neu-surface rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D] dark:text-[#ECEFED]">
                Client-Wise Gross Order Value
              </h2>
              <p className="text-xs text-[#718078]">
                Calculated directly from non-cancelled client orders
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#E6EBE5] bg-[#F7F8F3] p-0.5 text-[11px] font-semibold dark:border-[#2A302D] dark:bg-[#141816]">
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  chartType === 'bar'
                    ? 'bg-[#174D35] text-white'
                    : 'text-[#718078] hover:text-[#17251D] dark:hover:text-[#ECEFED]'
                }`}
              >
                Bar
              </button>
              <button
                type="button"
                onClick={() => setChartType('graph')}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  chartType === 'graph'
                    ? 'bg-[#174D35] text-white'
                    : 'text-[#718078] hover:text-[#17251D] dark:hover:text-[#ECEFED]'
                }`}
              >
                Graph
              </button>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart
                  data={clientBreakdown.map((c) => ({
                    name: c.client.name.split(' ')[0],
                    gross: c.grossRevenue,
                  }))}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#2A302D' : '#E6EBE5'}
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDark ? '#98A29D' : '#718078' }} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? '#98A29D' : '#718078' }} />
                  <Tooltip cursor={false} formatter={(val: number) => formatINR(val)} />
                  <Bar dataKey="gross" name="Gross Value" fill="#2E8B57" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart
                  data={clientBreakdown.map((c) => ({
                    name: c.client.name.split(' ')[0],
                    gross: c.grossRevenue,
                  }))}
                >
                  <defs>
                    <linearGradient id="saClientRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2E8B57" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#2E8B57" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#2A302D' : '#E6EBE5'}
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDark ? '#98A29D' : '#718078' }} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? '#98A29D' : '#718078' }} />
                  <Tooltip cursor={false} formatter={(val: number) => formatINR(val)} />
                  <Area
                    type="monotone"
                    dataKey="gross"
                    name="Gross Value"
                    stroke="#2E8B57"
                    strokeWidth={2.5}
                    fill="url(#saClientRevGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className="neu-surface overflow-hidden rounded-2xl xl:col-span-3">
          <div className="flex items-center justify-between border-b border-[#E6EBE5] px-5 py-4 dark:border-[#2A302D]">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D] dark:text-[#ECEFED]">
                Client Revenue & Activity Breakdown
              </h2>
              <p className="text-xs text-[#718078]">
                Platform fee / commission split requires backend billing contract configuration
              </p>
            </div>
            <ShieldCheck className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F8F3] font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Admins</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Gross Value</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                {clientBreakdown.map(({ client, ordersCount, grossRevenue, adminsCount }) => (
                  <tr key={client.id}>
                    <td className="px-4 py-3 font-semibold text-[#17251D] dark:text-[#ECEFED]">
                      {client.name}
                    </td>
                    <td className="px-4 py-3 text-[#718078]">{client.packageName}</td>
                    <td className="px-4 py-3 font-mono">{adminsCount}</td>
                    <td className="px-4 py-3 font-mono">{ordersCount}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#174D35] dark:text-[#B7E66B]">
                      {formatINR(grossRevenue)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={client.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
