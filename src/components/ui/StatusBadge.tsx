import React from 'react';

type BadgeTone =
  | 'green'
  | 'lime'
  | 'amber'
  | 'red'
  | 'slate'
  | 'teal'
  | 'indigo';

const TONE_MAP: Record<string, BadgeTone> = {
  // Order statuses
  New: 'indigo',
  Confirmed: 'teal',
  Preparing: 'amber',
  'Ready for Pickup': 'lime',
  Assigned: 'teal',
  'Picked Up': 'indigo',
  'Out for Delivery': 'amber',
  Delivered: 'green',
  Cancelled: 'red',
  'Return Requested': 'amber',
  Returned: 'slate',
  Refunded: 'slate',

  // Payment
  Paid: 'green',
  Pending: 'amber',
  Failed: 'red',

  // Product / General
  Active: 'green',
  Inactive: 'slate',
  'Out of Stock': 'red',
  Draft: 'slate',

  // Delivery partners
  'Pending Approval': 'amber',
  Approved: 'green',
  Rejected: 'red',
  Suspended: 'red',
  Available: 'green',
  Busy: 'amber',
  Offline: 'slate',
  'Filling Fast': 'amber',
  'Fully Booked': 'red',
  Disabled: 'slate',
  Expired: 'slate',

  // Returns
  Requested: 'amber',
  'Under Review': 'indigo',
  'Refund Processing': 'teal',
};

const TONE_CLASSES: Record<BadgeTone, string> = {
  green:
    'bg-emerald-50 text-[#174D35] border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  lime:
    'bg-[#B7E66B]/30 text-[#174D35] border-[#96CA43]/50 dark:bg-[#B7E66B]/15 dark:text-[#B7E66B] dark:border-[#B7E66B]/30',
  amber:
    'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  red:
    'bg-rose-50 text-[#D94C4C] border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  slate:
    'bg-stone-100 text-stone-600 border-stone-200/80 dark:bg-[#252B28] dark:text-[#98A29D] dark:border-[#343B37]',
  teal:
    'bg-teal-50 text-teal-800 border-teal-200/80 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60',
  indigo:
    'bg-sky-50 text-sky-800 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  green: 'bg-[#2E8B57]',
  lime: 'bg-[#5A8F16]',
  amber: 'bg-[#E7A83E]',
  red: 'bg-[#D94C4C]',
  slate: 'bg-stone-400',
  teal: 'bg-teal-600',
  indigo: 'bg-sky-600',
};

export const StatusBadge: React.FC<{
  status: string;
  tone?: BadgeTone;
  size?: 'sm' | 'md';
  showDot?: boolean;
}> = ({ status, tone, size = 'sm', showDot = true }) => {
  const resolved = tone || TONE_MAP[status] || 'slate';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } ${TONE_CLASSES[resolved]}`}
    >
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[resolved]}`} />}
      {status}
    </span>
  );
};
