import React, { useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReturnRequest, ReturnStatus } from '../../types';
import { formatDateTime, formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export const ReturnsPage: React.FC = () => {
  const { returns, updateReturnStatus } = useApp();
  const [selected, setSelected] = useState<ReturnRequest | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    status: ReturnStatus;
    title: string;
    description: string;
    variant: 'danger' | 'primary';
  } | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Returns & Refunds"
        description="Inspect vegetable freshness complaints, review customer photos, and process refunds."
      />

      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
              <tr>
                <th className="px-4 py-3.5">Return ID</th>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Reason</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Refund</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5]">
              {returns.map((r) => (
                <tr key={r.id} className="hover:bg-[#F7F8F3]/60">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#174D35]">
                    {r.id}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#718078]">{r.orderId}</td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#17251D]">
                    {r.customerName}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#17251D]">
                    {r.productName} (×{r.quantity})
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#718078]">{r.reason}</td>
                  <td className="px-4 py-3.5 text-xs text-[#718078]">
                    {formatDateTime(r.returnDate)}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#17251D]">
                    {formatINR(r.refundAmount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(r)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6EBE5] px-2.5 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                    >
                      <Eye className="h-3.5 w-3.5" /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Return Details Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Return ${selected.id} • Order ${selected.orderId}` : ''}
        subtitle={selected ? `${selected.customerName} (${selected.customerPhone})` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-2xl bg-[#F7F8F3] p-4">
              <div className="flex items-center gap-3">
                <img
                  src={selected.productImage}
                  alt={selected.productName}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-[#17251D]">{selected.productName}</p>
                  <p className="text-xs text-[#718078]">
                    Reason: <span className="font-semibold text-[#17251D]">{selected.reason}</span>
                  </p>
                </div>
              </div>
              <div className="text-right">
                <StatusBadge status={selected.status} size="md" />
                <p className="mt-1 font-mono text-sm font-bold text-[#174D35]">
                  Refund: {formatINR(selected.refundAmount)}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#718078]">{selected.description}</p>

            {selected.uploadedImages.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold tracking-wider text-[#718078] uppercase">
                  Customer Uploaded Photos
                </p>
                <div className="flex gap-3">
                  {selected.uploadedImages.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt="Return proof"
                      className="h-28 w-28 rounded-xl border border-[#E6EBE5] object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold tracking-wider text-[#718078] uppercase">
                Return Timeline
              </p>
              {selected.timeline.map((t, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className={t.done ? 'font-semibold text-[#17251D]' : 'text-[#718078]'}>
                    {t.done ? '✓ ' : '○ '}
                    {t.label}
                  </span>
                  <span className="font-mono text-[#718078]">{t.time}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-[#E6EBE5] pt-4">
              {selected.status === 'Requested' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        id: selected.id,
                        status: 'Rejected',
                        title: 'Reject Return Request?',
                        description: `Reject return ${selected.id} from ${selected.customerName}?`,
                        variant: 'danger',
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-[#D94C4C]"
                  >
                    <XCircle className="h-4 w-4" /> Reject Return
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateReturnStatus(selected.id, 'Approved');
                      setSelected(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E8B57] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve Return
                  </button>
                </>
              )}
              {selected.status === 'Approved' && (
                <button
                  type="button"
                  onClick={() =>
                    setConfirmAction({
                      id: selected.id,
                      status: 'Refunded',
                      title: 'Process & Complete Refund?',
                      description: `Credit ${formatINR(selected.refundAmount)} back to ${selected.customerName}?`,
                      variant: 'primary',
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-4 w-4 text-[#B7E66B]" /> Initiate & Mark Refunded
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction) {
            updateReturnStatus(confirmAction.id, confirmAction.status);
            setSelected(null);
          }
        }}
        title={confirmAction?.title || ''}
        description={confirmAction?.description || ''}
        variant={confirmAction?.variant || 'primary'}
      />
    </div>
  );
};
