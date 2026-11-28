import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive?: boolean;
  };
  sparkline?: number[];
  accent?: 'default' | 'primary' | 'warning' | 'danger';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  sparkline,
  accent = 'default',
  onClick,
}) => {
  const isPrimary = accent === 'primary';

  const maxSpark = sparkline ? Math.max(...sparkline) : 1;
  const minSpark = sparkline ? Math.min(...sparkline) : 0;
  const range = maxSpark - minSpark || 1;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl border p-5 transition-shadow ${
        onClick ? 'cursor-pointer' : ''
      } ${
        isPrimary
          ? 'border-[#174D35] bg-[#174D35] text-white shadow-[0_6px_18px_rgba(23,77,53,0.22)]'
          : 'border-[#E6EBE5] bg-white text-[#17251D] shadow-[var(--neu-raised)] hover:shadow-[var(--neu-elevated)] dark:border-[#2A302D] dark:bg-[#191D1B] dark:text-[#ECEFED]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p
            className={`truncate text-xs font-medium tracking-wide uppercase ${
              isPrimary ? 'text-[#B7E66B]' : 'text-[#718078]'
            }`}
          >
            {title}
          </p>
          <p className="font-display truncate text-[clamp(1.2rem,1.5vw,1.5rem)] font-bold tracking-tight tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            isPrimary
              ? 'bg-white/15 text-[#B7E66B]'
              : accent === 'warning'
                ? 'bg-amber-50 text-[#E7A83E] dark:bg-amber-950/50 dark:text-amber-300'
                : accent === 'danger'
                  ? 'bg-rose-50 text-[#D94C4C] dark:bg-rose-950/50 dark:text-rose-300'
                  : 'bg-[#F7F8F3] text-[#174D35] dark:bg-[#202523] dark:text-[#4CAF7D]'
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {(trend || subtitle || (sparkline && sparkline.length > 1)) && (
        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="space-y-1">
            {trend && (
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                  isPrimary
                    ? trend.positive
                      ? 'text-[#B7E66B]'
                      : 'text-rose-200'
                    : trend.positive
                      ? 'text-[#2E8B57]'
                      : 'text-[#D94C4C]'
                }`}
              >
                {trend.positive ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {trend.value}
              </span>
            )}
            {subtitle && (
              <p className={`text-xs ${isPrimary ? 'text-white/75' : 'text-[#718078]'}`}>
                {subtitle}
              </p>
            )}
          </div>

          {sparkline && sparkline.length > 1 && (
            <div className="flex h-8 items-end gap-1" aria-hidden="true">
              {sparkline.map((pt, idx) => {
                const heightPct = Math.max(18, Math.round(((pt - minSpark) / range) * 100));
                const isLast = idx === sparkline.length - 1;
                return (
                  <span
                    key={idx}
                    style={{ height: `${heightPct}%` }}
                    className={`w-1.5 rounded-t-sm transition-all ${
                      isPrimary
                        ? isLast
                          ? 'bg-[#B7E66B]'
                          : 'bg-white/30'
                        : isLast
                          ? 'bg-[#174D35]'
                          : 'bg-[#E6EBE5]'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};
