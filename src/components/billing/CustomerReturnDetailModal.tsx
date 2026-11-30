import React, { useState } from 'react';
import { Download, Clock } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { customerReturnApi } from '../../api/billing.api';
import { CustomerReturnResponseDto } from '../../types/billing.types';
import { formatInr, formatBusinessDate, formatPercent } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

export interface CustomerReturnDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerReturn: CustomerReturnResponseDto | null;
}

export const CustomerReturnDetailModal: React.FC<CustomerReturnDetailModalProps> = ({
  isOpen,
  onClose,
  customerReturn,
}) => {
  const { error: toastError } = useToast();
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  if (!customerReturn) return null;

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const blob = await customerReturnApi.downloadReturnPdf(customerReturn.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${customerReturn.returnNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      toastError('Failed to download return credit note PDF.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const releasedNum = parseFloat(customerReturn.releasedAllocationAmount || '0');
  const totalPieces = customerReturn.lines.reduce((acc, l) => acc + l.returnedQuantity, 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Return Details — ${customerReturn.returnNumber}`}
      size="xl"
    >
      <div className="space-y-6">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2">
              <Badge variant="info" className="font-mono">
                {customerReturn.returnNumber}
              </Badge>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatBusinessDate(customerReturn.returnDate)}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPdf}
              isLoading={isDownloadingPdf}
              leftIcon={<Download className="w-4 h-4 text-blue-600" />}
            >
              Download Credit Note
            </Button>
          </div>

          <div className="text-xs space-y-1">
            <span className="font-semibold text-slate-700">Return Reason:</span>
            <p className="text-slate-800 bg-white p-2 rounded border border-slate-200">
              {customerReturn.reason}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
            <div>
              <span className="text-slate-500 block">Invoice #:</span>
              <span className="font-mono font-bold text-slate-800">
                {customerReturn.invoiceNumber}
              </span>
            </div>

            <div>
              <span className="text-slate-500 block">Items Returned:</span>
              <span className="font-mono font-bold text-slate-800">
                {totalPieces} pcs ({customerReturn.lines.length} {customerReturn.lines.length === 1 ? 'line' : 'lines'})
              </span>
            </div>

            <div>
              <span className="text-slate-500 block">Total Credit Amount:</span>
              <span className="font-mono font-bold text-blue-700">
                {formatInr(customerReturn.totalReturnAmount)}
              </span>
            </div>

            <div>
              <span className="text-slate-500 block">Released to Advance:</span>
              <span className="font-mono font-bold text-teal-700">
                {releasedNum > 0 ? formatInr(releasedNum) : '₹0'}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            Returned Items Breakdown
          </h4>

          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-3 py-2">Product / Variant</th>
                  <th className="px-3 py-2">Valuation</th>
                  <th className="px-3 py-2 text-center">Returned Qty</th>
                  <th className="px-3 py-2 text-right">Unit Rate</th>
                  <th className="px-3 py-2 text-right">GST %</th>
                  <th className="px-3 py-2 text-right">Credit Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customerReturn.lines.map((line) => (
                  <tr key={line.id} className="hover:bg-slate-50/50">
                    <td className="px-3 py-2">
                      <div className="font-medium text-slate-900">{line.productName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {line.sku} ({line.sizeLabel})
                      </div>
                    </td>

                    <td className="px-3 py-2">
                      <Badge variant="neutral" className="text-[10px]">
                        {line.valuationBasis === 'ORIGINAL_INVOICE_PRICE'
                          ? 'Original Price'
                          : line.valuationBasis === 'LATEST_REVISED_PRICE'
                          ? 'Latest Revised'
                          : line.valuationBasis || '—'}
                      </Badge>
                    </td>

                    <td className="px-3 py-2 text-center font-mono font-semibold text-slate-900">
                      {line.returnedQuantity} pcs
                    </td>

                    <td className="px-3 py-2 text-right font-mono text-slate-700">
                      {formatInr(line.unitPrice)}
                    </td>

                    <td className="px-3 py-2 text-right font-mono text-slate-600">
                      {line.gstRatePct ? formatPercent(line.gstRatePct) : '—'}
                    </td>

                    <td className="px-3 py-2 text-right font-mono font-bold text-blue-800">
                      {formatInr(line.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CustomerReturnDetailModal;
