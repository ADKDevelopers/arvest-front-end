import React from 'react';
import { Search } from 'lucide-react';
import { DispatchPartner, DispatchPartnerStatus } from '../../data/dispatchMockData';
import { DeliveryPartnerCard } from './DeliveryPartnerCard';

interface DeliveryPartnerPanelProps {
  partners: DispatchPartner[];
  selectedPartnerId: string | null;
  onSelectPartner: (partner: DispatchPartner) => void;
  statusFilter: 'All' | DispatchPartnerStatus;
  onStatusFilterChange: (status: 'All' | DispatchPartnerStatus) => void;
  search: string;
  onSearchChange: (val: string) => void;
}

const STATUSES: ('All' | DispatchPartnerStatus)[] = [
  'All',
  'Available',
  'Busy',
  'Offline',
  'Suspended',
];

export const DeliveryPartnerPanel: React.FC<DeliveryPartnerPanelProps> = ({
  partners,
  selectedPartnerId,
  onSelectPartner,
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
}) => {
  const availableCount = partners.filter((p) => p.availability === 'Available').length;

  return (
    <div className="neu-surface flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[#17251D]">
            Delivery Partner Availability
          </h2>
          <p className="text-xs text-[#718078]">
            Only <span className="font-semibold text-[#2E8B57]">Available</span> partners can be
            selected
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-[#174D35]">
          {availableCount} Ready
        </span>
      </div>

      {/* Status Filter Pills */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onStatusFilterChange(s)}
            className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-all ${
              statusFilter === s
                ? 'bg-[#174D35] text-white shadow-sm'
                : 'neu-surface-soft text-[#718078] hover:text-[#17251D]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#718078]" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search partner name or zone..."
          className="neu-inset h-10 w-full rounded-xl pr-3 pl-9 text-xs text-[#17251D] placeholder:text-[#718078]/80 focus:border-[#174D35] focus:outline-none"
        />
      </div>

      {/* Partner List */}
      <div className="mt-4 max-h-[540px] space-y-3 overflow-y-auto pr-1">
        {partners.map((partner) => (
          <DeliveryPartnerCard
            key={partner.id}
            partner={partner}
            selected={partner.id === selectedPartnerId}
            onSelect={onSelectPartner}
          />
        ))}
      </div>
    </div>
  );
};
