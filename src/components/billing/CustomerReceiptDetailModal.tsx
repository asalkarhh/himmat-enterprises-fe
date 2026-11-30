import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Clock, CreditCard } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ErrorMessage } from '../ui/ErrorMessage';
import { TableSkeleton } from '../ui/LoadingSkeleton';
import { customerFinanceApi } from '../../api/billing.api';
import { queryKeys } from '../../api/queryKeys';
import { formatInr, formatBusinessDate } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

export interface CustomerReceiptDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiptId: string | null;
  receiptNumber?: string;
  allocatedAmountToInvoice?: string;
}

export const CustomerReceiptDetailModal: React.FC<CustomerReceiptDetailModalProps> = ({
  isOpen,
  onClose,
  receiptId,
  receiptNumber,
  allocatedAmountToInvoice,
}) => {
  const { error: toastError } = useToast();
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const {
    data: receipt,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.customerFinance.receipt(receiptId || ''),
    queryFn: ({ signal }) => customerFinanceApi.getReceiptById(receiptId!, signal),
    enabled: isOpen && !!receiptId,
  });

  if (!receiptId) return null;

  const displayReceiptNumber = receipt?.receiptNumber || receiptNumber || `Receipt #${receiptId}`;

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const blob = await customerFinanceApi.downloadReceiptPdf(receiptId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${displayReceiptNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      toastError('Failed to download receipt PDF.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Payment Details — ${displayReceiptNumber}`}
      size="lg"
    >
      <div className="space-y-5">
        {isLoading ? (
          <TableSkeleton columns={3} rows={4} />
        ) : isError ? (
          <ErrorMessage
            error={error}
            title="Failed to load payment details"
            onRetry={() => refetch()}
          />
        ) : receipt ? (
          <>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="font-mono">
                    {receipt.receiptNumber}
                  </Badge>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {formatBusinessDate(receipt.receiptDate)}
                  </span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadPdf}
                  isLoading={isDownloadingPdf}
                  leftIcon={<Download className="w-4 h-4 text-teal-600" />}
                >
                  Download Receipt PDF
                </Button>
              </div>

              {receipt.notes && (
                <div className="text-xs space-y-1">
                  <span className="font-semibold text-slate-700">Payment Notes:</span>
                  <p className="text-slate-800 bg-white p-2 rounded border border-slate-200">
                    {receipt.notes}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-1">
                <div>
                  <span className="text-slate-500 block">Customer:</span>
                  <span className="font-semibold text-slate-900">{receipt.customerName}</span>
                </div>

                <div>
                  <span className="text-slate-500 block">Total Receipt:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatInr(receipt.totalAmount)}
                  </span>
                </div>

                {allocatedAmountToInvoice !== undefined && (
                  <div>
                    <span className="text-slate-500 block">Applied to This Bill:</span>
                    <span className="font-mono font-bold text-teal-700">
                      {formatInr(allocatedAmountToInvoice)}
                    </span>
                  </div>
                )}

                <div>
                  <span className="text-slate-500 block">Unallocated Credit:</span>
                  <span className="font-mono font-bold text-slate-700">
                    {formatInr(receipt.unallocatedAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-teal-600" />
                Payment Modes
              </h4>

              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="px-3 py-2">Method</th>
                      <th className="px-3 py-2">Reference / UTR</th>
                      <th className="px-3 py-2 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {receipt.components.map((comp, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="px-3 py-2">
                          <Badge variant={comp.method === 'CASH' ? 'neutral' : 'info'} className="text-[10px]">
                            {comp.method === 'CASH' ? 'Cash' : 'Online / Bank'}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-700">
                          {comp.onlineReference || '—'}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-bold text-slate-900">
                          {formatInr(comp.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {receipt.allocations && receipt.allocations.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Invoice Allocations from This Receipt
                </h4>

                <div className="border border-slate-200 rounded-lg overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-3 py-2">Invoice #</th>
                        <th className="px-3 py-2">Allocated On</th>
                        <th className="px-3 py-2 text-right">Allocated Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {receipt.allocations.map((alloc) => (
                        <tr key={alloc.id} className="hover:bg-slate-50/50">
                          <td className="px-3 py-2 font-mono font-semibold text-slate-900">
                            {alloc.invoiceNumber}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {formatBusinessDate(alloc.createdAt)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-teal-700">
                            {formatInr(alloc.allocatedAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        ) : null}

        <div className="flex items-center justify-end pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CustomerReceiptDetailModal;
