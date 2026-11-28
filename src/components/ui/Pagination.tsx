import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E6EBE5] px-5 py-3.5 sm:flex-row">
      <p className="text-xs text-[#718078]">
        Showing <span className="font-semibold text-[#17251D]">{start}</span>–
        <span className="font-semibold text-[#17251D]">{end}</span> of{' '}
        <span className="font-semibold text-[#17251D]">{totalItems}</span> records
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6EBE5] bg-white text-[#17251D] transition-colors hover:bg-[#F7F8F3] disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {Array.from({ length: totalPages }).map((_, idx) => {
          const page = idx + 1;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition-colors ${
                page === currentPage
                  ? 'bg-[#174D35] text-white'
                  : 'border border-[#E6EBE5] bg-white text-[#17251D] hover:bg-[#F7F8F3]'
              }`}
            >
              {page}
            </button>
          );
        })}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6EBE5] bg-white text-[#17251D] transition-colors hover:bg-[#F7F8F3] disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
