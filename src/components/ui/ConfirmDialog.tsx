import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
}) => {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            variant === 'danger'
              ? 'bg-rose-50 text-[#D94C4C]'
              : variant === 'warning'
                ? 'bg-amber-50 text-[#E7A83E]'
                : 'bg-emerald-50 text-[#174D35]'
          }`}
        >
          {variant === 'primary' ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <AlertTriangle className="h-5 w-5" />
          )}
        </div>
        <p className="text-sm leading-relaxed text-[#718078]">{description}</p>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-[#E6EBE5] bg-white px-4 py-2 text-sm font-medium text-[#17251D] transition-colors hover:bg-[#F7F8F3]"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors ${
            variant === 'danger'
              ? 'bg-[#D94C4C] hover:bg-rose-700'
              : variant === 'warning'
                ? 'bg-[#E7A83E] hover:bg-amber-600'
                : 'bg-[#174D35] hover:bg-[#123D2A]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
