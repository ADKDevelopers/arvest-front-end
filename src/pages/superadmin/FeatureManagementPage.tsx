import React, { useState } from 'react';
import { AlertCircle, Layers, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import {
  isFeatureEnabledForClient,
  PLATFORM_FEATURES,
} from '../../domain/entitlements';
import { FeatureKey } from '../../types';
import { formatDateTime } from '../../utils/format';

export const FeatureManagementPage: React.FC = () => {
  const { clients, entitlements, toggleClientFeature } = useApp();
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || 'CLI-001');
  const [toggleError, setToggleError] = useState<string | null>(null);

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  const handleToggle = (featureKey: FeatureKey, nextEnabled: boolean) => {
    setToggleError(null);
    const res = toggleClientFeature(selectedClientId, featureKey, nextEnabled);
    if (!res.ok) {
      setToggleError(res.error || 'Could not update feature entitlement.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Feature Management"
        description="Enable or disable client feature entitlements with dependency validation and audit logging."
      />

      <div className="neu-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <SelectionField
            value={selectedClientId}
            onChange={(v) => {
              setSelectedClientId(v);
              setToggleError(null);
            }}
            dialogTitle="Select Client"
            className="h-10 w-64"
            options={clients.map((c) => ({
              value: c.id,
              label: `${c.name} (${c.packageName})`,
              badge: c.status,
            }))}
          />
          {selectedClient && <StatusBadge status={selectedClient.status} />}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#718078]">
          <ShieldCheck className="h-4 w-4 text-[#2E8B57]" />
          <span>Disabling a feature hides navigation & blocks route access for that client</span>
        </div>
      </div>

      {toggleError && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-[#D94C4C]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {toggleError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PLATFORM_FEATURES.map((feat) => {
          const enabled = isFeatureEnabledForClient(selectedClientId, feat.key, entitlements);
          const ent = entitlements.find(
            (e) => e.clientId === selectedClientId && e.featureKey === feat.key
          );

          return (
            <div
              key={feat.key}
              className="neu-surface flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F8F3] px-2.5 py-0.5 text-[10px] font-bold text-[#174D35] uppercase dark:bg-[#252B28] dark:text-[#B7E66B]">
                      <Layers className="h-3 w-3" /> {feat.category}
                    </span>
                    <h3 className="font-display mt-2 text-sm font-bold text-[#17251D] dark:text-[#ECEFED]">
                      {feat.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => handleToggle(feat.key, !enabled)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      enabled ? 'bg-[#174D35]' : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#718078]">{feat.description}</p>

                {feat.dependsOn.length > 0 && (
                  <p className="mt-2.5 text-[11px] text-[#718078]">
                    Depends on:{' '}
                    <span className="font-semibold text-[#17251D] dark:text-[#ECEFED]">
                      {feat.dependsOn
                        .map((k) => PLATFORM_FEATURES.find((f) => f.key === k)?.name || k)
                        .join(', ')}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E6EBE5] pt-3 text-[11px] text-[#718078] dark:border-[#2A302D]">
                <StatusBadge status={enabled ? 'Active' : 'Disabled'} />
                <span>
                  {ent
                    ? `${ent.modifiedBy} • ${formatDateTime(ent.lastModifiedAt)}`
                    : 'Not configured'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
