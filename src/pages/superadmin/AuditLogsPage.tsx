import React, { useMemo, useState } from 'react';
import { Download, FileText, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState, PageHeader, SearchInput } from '../../components/ui/Common';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { exportToCSV, formatDateTime } from '../../utils/format';

type ReportPeriod = 'all' | '3m' | '6m' | '1y' | 'custom';

export const AuditLogsPage: React.FC<{ reportMode?: boolean }> = ({ reportMode = false }) => {
  const { auditLogs, clients, recordAuditLog, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [clientFilter, setClientFilter] = useState('All');
  const [period, setPeriod] = useState<ReportPeriod>(reportMode ? '3m' : 'all');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));

  const modules = useMemo(
    () => Array.from(new Set(auditLogs.map((a) => a.module))).sort(),
    [auditLogs]
  );

  const filteredLogs = useMemo(() => {
    const now = new Date();
    const cutoffDate = new Date(now);
    if (period === '3m') cutoffDate.setMonth(cutoffDate.getMonth() - 3);
    if (period === '6m') cutoffDate.setMonth(cutoffDate.getMonth() - 6);
    if (period === '1y') cutoffDate.setFullYear(cutoffDate.getFullYear() - 1);
    const cutoffIso = cutoffDate.toISOString().slice(0, 10);

    const q = search.trim().toLowerCase();

    return auditLogs.filter((log) => {
      const logDay = log.timestamp.slice(0, 10);
      if (period === '3m' || period === '6m' || period === '1y') {
        if (logDay < cutoffIso) return false;
      } else if (period === 'custom') {
        if (startDate && logDay < startDate) return false;
        if (endDate && logDay > endDate) return false;
      }

      if (roleFilter !== 'All' && log.actorRole !== roleFilter) return false;
      if (moduleFilter !== 'All' && log.module !== moduleFilter) return false;
      if (clientFilter !== 'All' && log.clientId !== clientFilter) return false;
      if (!q) return true;

      return (
        log.action.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q) ||
        log.entityId.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, period, startDate, endDate, roleFilter, moduleFilter, clientFilter, search]);

  const handleExportCSV = () => {
    exportToCSV(
      `arvestcart-audit-report-${new Date().toISOString().slice(0, 10)}.csv`,
      filteredLogs.map((l) => ({
        AuditID: l.id,
        Timestamp: l.timestamp,
        Actor: l.actorName,
        Role: l.actorRole,
        Action: l.action,
        Module: l.module,
        EntityType: l.entityType,
        EntityID: l.entityId,
        ClientID: l.clientId || 'Platform',
        PreviousValue: l.previousValue || '',
        NewValue: l.newValue || '',
      }))
    );
    recordAuditLog({
      action: 'AUDIT_REPORT_EXPORTED',
      module: 'Audit Reports',
      entityType: 'Report',
      entityId: `CSV-${Date.now()}`,
      newValue: `${filteredLogs.length} records (${period})`,
    });
    showToast({ title: 'Audit report CSV exported', variant: 'success' });
  };

  const handlePrintPDF = () => {
    recordAuditLog({
      action: 'AUDIT_REPORT_GENERATED',
      module: 'Audit Reports',
      entityType: 'Report',
      entityId: `PDF-${Date.now()}`,
      newValue: `${filteredLogs.length} records (${period})`,
    });
    window.print();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={reportMode ? 'Audit Log Reports' : 'Platform Audit Logs'}
        description={
          reportMode
            ? 'Generate and export tamper-resistant platform audit reports across custom or rolling periods.'
            : 'Immutable activity history of Super Admin, Admin, feature, warehouse, and security actions.'
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={filteredLogs.length === 0}
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-white px-3.5 py-2 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3] disabled:opacity-45 dark:border-[#2A302D] dark:bg-[#191D1B] dark:text-[#B7E66B]"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              type="button"
              disabled={filteredLogs.length === 0}
              onClick={handlePrintPDF}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#123D2A] disabled:opacity-45"
            >
              <FileText className="h-3.5 w-3.5" /> Print / Save PDF
            </button>
          </div>
        }
      />

      {/* Period & Filter Controls */}
      <div className="neu-surface space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Time' },
                { id: '3m', label: 'Last 3 Months' },
                { id: '6m', label: 'Last 6 Months' },
                { id: '1y', label: 'Yearly' },
                { id: 'custom', label: 'Custom Range' },
              ] as { id: ReportPeriod; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  period === p.id
                    ? 'bg-[#174D35] text-white'
                    : 'border border-[#E6EBE5] bg-white text-[#718078] dark:border-[#2A302D] dark:bg-[#141816]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E8B57]">
            <ShieldCheck className="h-4 w-4" />
            {filteredLogs.length} audit record{filteredLogs.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search actor, action, entity ID..."
          />
          <SelectionField
            value={moduleFilter}
            onChange={setModuleFilter}
            dialogTitle="Filter by Module"
            options={[
              { value: 'All', label: 'All Modules' },
              ...modules.map((m) => ({ value: m, label: m })),
            ]}
          />
          <SelectionField
            value={roleFilter}
            onChange={setRoleFilter}
            dialogTitle="Filter by Actor Role"
            options={[
              { value: 'All', label: 'All Roles' },
              { value: 'super_admin', label: 'Super Admin' },
              { value: 'admin', label: 'Admin' },
              { value: 'supervisor', label: 'Supervisor' },
            ]}
          />
          <SelectionField
            value={clientFilter}
            onChange={setClientFilter}
            dialogTitle="Filter by Client"
            options={[
              { value: 'All', label: 'All Clients' },
              ...clients.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </div>

        {period === 'custom' && (
          <div className="flex flex-wrap gap-3 pt-1 text-xs">
            <div>
              <label className="mb-1 block font-semibold text-[#718078]">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#718078]">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-9 rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Audit Records Table */}
      <div className="neu-surface overflow-hidden rounded-2xl">
        {filteredLogs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={FileText}
              title="No audit records match your filters"
              description="Adjust the reporting period, module, or client filter to inspect platform history."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F8F3] font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action & Module</th>
                  <th className="px-4 py-3">Entity / Client</th>
                  <th className="px-4 py-3">Change Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F7F8F3]/60 dark:hover:bg-[#202523]/60">
                    <td className="px-4 py-3 font-mono text-[11px] text-[#718078]">
                      <p>{formatDateTime(log.timestamp)}</p>
                      <p className="text-[10px] opacity-75">{log.id}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#17251D] dark:text-[#ECEFED]">
                        {log.actorName}
                      </p>
                      <p className="text-[10px] font-semibold text-[#2E8B57] uppercase">
                        {log.actorRole.replace('_', ' ')}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-lg bg-[#F7F8F3] px-2 py-0.5 font-mono text-[11px] font-bold text-[#174D35] dark:bg-[#252B28] dark:text-[#B7E66B]">
                        {log.action}
                      </span>
                      <p className="mt-1 text-[11px] text-[#718078]">{log.module}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">
                      <p>{log.entityType}: {log.entityId}</p>
                      <p className="text-[#718078]">{log.clientId || 'Platform'}</p>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-[11px] text-[#718078]">
                      {log.previousValue && (
                        <p className="truncate">From: {log.previousValue}</p>
                      )}
                      {log.newValue && (
                        <p className="truncate font-medium text-[#17251D] dark:text-[#ECEFED]">
                          To: {log.newValue}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
