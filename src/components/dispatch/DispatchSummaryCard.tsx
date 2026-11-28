import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface DispatchSummaryCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  tone?: 'primary' | 'secondary' | 'warning' | 'neutral';
}

export const DispatchSummaryCard: React.FC<DispatchSummaryCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'neutral',
}) => {
  const prefersReduced = useReducedMotion();

  const iconBg =
    tone === 'primary'
      ? 'bg-[#174D35] text-[#B7E66B]'
      : tone === 'secondary'
        ? 'bg-emerald-50 text-[#2E8B57]'
        : tone === 'warning'
          ? 'bg-amber-50 text-[#E7A83E]'
          : 'bg-[#F7F8F3] text-[#174D35]';

  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { y: -2 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="neu-surface flex items-center justify-between gap-3 rounded-2xl p-4"
    >
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold tracking-wide text-[#718078] uppercase">
          {title}
        </p>
        <p className="font-display mt-0.5 text-2xl font-bold text-[#17251D] tabular-nums">
          {value}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-[#718078]">{subtitle}</p>
      </div>
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${iconBg}`}
      >
        <Icon className="h-5 w-5" />
      </div>
    </motion.div>
  );
};
