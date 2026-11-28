import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Search, WifiOff, X } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { SkeletonSelectionList } from './Skeleton';
import { useNetwork } from '../../context/NetworkContext';
import { useScrollLock } from '../../hooks/useScrollLock';

export interface SelectionOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
  badgeTone?: 'green' | 'lime' | 'amber' | 'red' | 'slate' | 'teal' | 'indigo';
  avatar?: string;
  meta?: string;
  disabled?: boolean;
  keywords?: string[];
}

type SelectionValueProps<T extends string> =
  | {
      multiple?: false;
      value: T;
      onChange: (value: T) => void;
    }
  | {
      multiple: true;
      value: T[];
      onChange: (value: T[]) => void;
    };

type SearchableSelectionDialogProps<T extends string = string> = SelectionValueProps<T> & {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  options: SelectionOption<T>[];
  clearable?: boolean;
  clearValue?: T;
  loading?: boolean;
  emptyMessage?: string;
};

export function SearchableSelectionDialog<T extends string = string>({
  open,
  onClose,
  title,
  subtitle,
  searchPlaceholder = 'Search options...',
  options,
  value,
  onChange,
  multiple = false,
  clearable = false,
  clearValue,
  loading = false,
  emptyMessage = 'No matching options found.',
}: SearchableSelectionDialogProps<T>) {
  const prefersReduced = useReducedMotion();
  const { isOfflineEffective } = useNetwork();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [draftMulti, setDraftMulti] = useState<T[]>(Array.isArray(value) ? value : []);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useScrollLock(open);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      if (multiple) {
        setDraftMulti(Array.isArray(value) ? value : []);
      }
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [open, multiple, value]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      if (opt.label.toLowerCase().includes(q)) return true;
      if (opt.description?.toLowerCase().includes(q)) return true;
      if (opt.meta?.toLowerCase().includes(q)) return true;
      if (opt.keywords?.some((k) => k.toLowerCase().includes(q))) return true;
      return false;
    });
  }, [options, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const isSelected = (val: T) => {
    if (multiple) return draftMulti.includes(val);
    return value === val;
  };

  const handleSelectOption = (opt: SelectionOption<T>) => {
    if (opt.disabled) return;
    if (multiple) {
      setDraftMulti((prev) =>
        prev.includes(opt.value) ? prev.filter((v) => v !== opt.value) : [...prev, opt.value]
      );
    } else {
      (onChange as (val: T) => void)(opt.value);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => Math.min(filteredOptions.length - 1, idx + 1));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) => Math.max(0, idx - 1));
      return;
    }
    if (e.key === 'Enter' && filteredOptions[activeIndex]) {
      e.preventDefault();
      handleSelectOption(filteredOptions[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onKeyDown={handleKeyDown}
        >
          <motion.div
            initial={prefersReduced ? undefined : { opacity: 0 }}
            animate={prefersReduced ? undefined : { opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#17251D]/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 14 }}
            animate={prefersReduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B] sm:max-h-[82vh] sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#E6EBE5] px-5 py-4">
              <div className="min-w-0 pr-2">
                <h3 className="font-display truncate text-base font-bold text-[#17251D]">
                  {title}
                </h3>
                {subtitle && <p className="mt-0.5 text-xs text-[#718078]">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-lg p-1.5 text-[#718078] hover:bg-[#F7F8F3] hover:text-[#17251D]"
                aria-label="Close selection dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="border-b border-[#E6EBE5] bg-[#F7F8F3]/60 px-5 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#718078]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="neu-inset h-10 w-full rounded-xl pr-9 pl-10 text-xs text-[#17251D] placeholder:text-[#718078]/80 focus:border-[#174D35] focus:outline-none sm:text-sm"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#718078] hover:text-[#17251D]"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Options List */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-3" role="listbox" aria-multiselectable={multiple}>
              {loading ? (
                <SkeletonSelectionList rows={5} />
              ) : filteredOptions.length === 0 ? (
                isOfflineEffective && options.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <WifiOff className="h-6 w-6 text-[#E7A83E]" />
                    <p className="mt-2 text-sm font-semibold text-[#17251D]">
                      Options unavailable offline
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-[#718078]">
                      Reconnect to the internet to load fresh options.
                    </p>
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <p className="text-sm font-semibold text-[#17251D]">No matching results</p>
                    <p className="mt-1 text-xs text-[#718078]">{emptyMessage}</p>
                  </div>
                )
              ) : (
                <div className="space-y-1.5">
                  {filteredOptions.map((opt, idx) => {
                    const selected = isSelected(opt.value);
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        disabled={opt.disabled}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelectOption(opt)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                          opt.disabled
                            ? 'cursor-not-allowed opacity-45'
                            : selected
                              ? 'border border-[#174D35] bg-[#174D35]/8 dark:border-[#4CAF7D] dark:bg-[#174D35]/25'
                              : isActive
                                ? 'bg-[#F7F8F3] dark:bg-[#252B28]'
                                : 'hover:bg-[#F7F8F3]/70'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {opt.avatar && (
                            <img
                              src={opt.avatar}
                              alt={opt.label}
                              className="h-9 w-9 shrink-0 rounded-full border border-[#E6EBE5] object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate text-xs font-bold text-[#17251D] sm:text-sm">
                                {opt.label}
                              </span>
                              {opt.badge && (
                                <StatusBadge status={opt.badge} tone={opt.badgeTone} />
                              )}
                            </div>
                            {(opt.description || opt.meta) && (
                              <p className="mt-0.5 truncate text-[11px] text-[#718078]">
                                {[opt.description, opt.meta].filter(Boolean).join(' • ')}
                              </p>
                            )}
                          </div>
                        </div>

                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? 'border-[#174D35] bg-[#174D35] text-[#B7E66B]'
                              : 'border-[#E6EBE5] bg-transparent text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {(multiple || (clearable && clearValue !== undefined)) && (
              <div className="flex items-center justify-between gap-3 border-t border-[#E6EBE5] bg-[#F7F8F3]/60 px-5 py-3">
                <div className="flex items-center gap-3">
                  {multiple && (
                    <span className="text-xs font-semibold text-[#718078]">
                      {draftMulti.length} selected
                    </span>
                  )}
                  {clearable && (
                    <button
                      type="button"
                      onClick={() => {
                        if (multiple) {
                          setDraftMulti([]);
                        } else if (clearValue !== undefined) {
                          (onChange as (val: T) => void)(clearValue);
                          onClose();
                        }
                      }}
                      className="text-xs font-semibold text-[#D94C4C] hover:underline"
                    >
                      {multiple ? 'Clear All' : 'Clear Selection'}
                    </button>
                  )}
                </div>

                {multiple && (
                  <button
                    type="button"
                    onClick={() => {
                      (onChange as (val: T[]) => void)(draftMulti);
                      onClose();
                    }}
                    className="neu-btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Apply Selection
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

type SelectionFieldProps<T extends string = string> = SelectionValueProps<T> & {
  options: SelectionOption<T>[];
  dialogTitle: string;
  dialogSubtitle?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  clearable?: boolean;
  clearValue?: T;
  loading?: boolean;
  className?: string;
  variant?: 'default' | 'inset';
};

export function SelectionField<T extends string = string>({
  value,
  onChange,
  options,
  dialogTitle,
  dialogSubtitle,
  placeholder = 'Select option...',
  searchPlaceholder,
  multiple = false,
  clearable = false,
  clearValue,
  loading = false,
  className = '',
  variant = 'inset',
}: SelectionFieldProps<T>) {
  const [open, setOpen] = useState(false);

  const displayLabel = useMemo(() => {
    if (multiple && Array.isArray(value)) {
      if (value.length === 0) return placeholder;
      if (value.length === 1) {
        return options.find((o) => o.value === value[0])?.label || value[0];
      }
      return `${value.length} selected`;
    }
    const found = options.find((o) => o.value === value);
    return found?.label || placeholder;
  }, [value, options, multiple, placeholder]);

  const hasCustomSelection =
    multiple && Array.isArray(value)
      ? value.length > 0
      : clearValue !== undefined
        ? value !== clearValue
        : Boolean(value);

  const hasWidth = /\bw-/.test(className);
  const hasHeight = /\bh-/.test(className);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex ${hasHeight ? '' : 'h-10'} ${hasWidth ? '' : 'w-full'} min-w-0 items-center justify-between gap-2 rounded-xl px-3 text-left text-xs font-medium transition-colors focus:border-[#174D35] focus:outline-none ${
          variant === 'inset'
            ? 'neu-inset text-[#17251D]'
            : 'border border-[#E6EBE5] bg-white text-[#17251D] hover:border-[#2E8B57]/60'
        } ${className}`}
      >
        <span className={`truncate ${!hasCustomSelection && !options.find((o) => o.value === value) ? 'text-[#718078]' : ''}`}>
          {displayLabel}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#718078]" />
      </button>

      {multiple ? (
        <SearchableSelectionDialog<T>
          open={open}
          onClose={() => setOpen(false)}
          title={dialogTitle}
          subtitle={dialogSubtitle}
          searchPlaceholder={searchPlaceholder || `Search ${dialogTitle.toLowerCase()}...`}
          options={options}
          value={value as T[]}
          onChange={onChange as (val: T[]) => void}
          multiple={true}
          clearable={clearable}
          clearValue={clearValue}
          loading={loading}
        />
      ) : (
        <SearchableSelectionDialog<T>
          open={open}
          onClose={() => setOpen(false)}
          title={dialogTitle}
          subtitle={dialogSubtitle}
          searchPlaceholder={searchPlaceholder || `Search ${dialogTitle.toLowerCase()}...`}
          options={options}
          value={value as T}
          onChange={onChange as (val: T) => void}
          multiple={false}
          clearable={clearable}
          clearValue={clearValue}
          loading={loading}
        />
      )}
    </>
  );
}
