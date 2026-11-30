import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MapPin, Phone, User, FileText, Edit2, Building2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ErrorMessage } from '../ui/ErrorMessage';
import { invoiceApi } from '../../api/billing.api';
import { queryKeys } from '../../api/queryKeys';
import { CustomerSiteDto } from '../../types/party.types';
import { formatBusinessDate, formatInr } from '../../utils/formatters';

export interface CustomerSiteDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: string | number;
  customerName?: string;
  site: CustomerSiteDto | null;
  onEdit?: (site: CustomerSiteDto) => void;
}

export const CustomerSiteDetailModal: React.FC<CustomerSiteDetailModalProps> = ({
  isOpen,
  onClose,
  customerId,
  customerName,
  site,
  onEdit,
}) => {
  const [showAllCustomerInvoices, setShowAllCustomerInvoices] = useState(false);

  const {
    data: customerInvoicesData,
    isLoading: isLoadingInvoices,
    isError: isInvoicesError,
    error: invoicesError,
    refetch: refetchInvoices,
  } = useQuery({
    queryKey: queryKeys.invoices.list({
      customerId,
      page: 0,
      size: 100,
    }),
    queryFn: ({ signal }) =>
      invoiceApi.searchInvoices({ customerId, page: 0, size: 100 }, signal),
    enabled: isOpen && !!site?.id && !!customerId,
  });

  if (!site) return null;

  const fullStreet = [site.addressLine1, site.addressLine2].filter(Boolean).join(', ');
  const fullRegion = [site.city, site.state, site.postalCode].filter(Boolean).join(', ');
  const allCustomerInvoices = customerInvoicesData?.data || [];
  const normalizedSiteName = site.siteName.trim().toLowerCase();
  const siteInvoices = allCustomerInvoices.filter(
    (inv) =>
      (inv.siteId != null && String(inv.siteId) === String(site.id)) ||
      (!!inv.siteName && inv.siteName.trim().toLowerCase() === normalizedSiteName)
  );
  const displayedInvoices = showAllCustomerInvoices ? allCustomerInvoices : siteInvoices;
  const siteTotalBilled = siteInvoices.reduce(
    (sum, inv) => sum + parseFloat(inv.effectivePayableAmount || inv.totalPayableAmount || '0'),
    0
  );
  const siteTotalOutstanding = siteInvoices.reduce(
    (sum, inv) => sum + parseFloat(inv.outstandingAmount || '0'),
    0
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Site Details — ${site.siteName}`}
      size="lg"
    >
      <div className="space-y-5">
        {/* Top Metadata Strip */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-700" />
              <span className="text-sm font-bold text-slate-900">{site.siteName}</span>
              <Badge variant={site.isActive ? 'success' : 'neutral'}>
                {site.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            {(customerName || site.customerName) && (
              <p className="text-xs text-slate-500 pl-6">
                Customer: <span className="font-medium text-slate-700">{customerName || site.customerName}</span>
              </p>
            )}
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>Created: <span className="font-medium text-slate-700">{formatBusinessDate(site.createdAt)}</span></div>
            <div>Version: <span className="font-mono text-slate-700">v{site.version}</span></div>
          </div>
        </div>

        {/* Address & Contact Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              Delivery Address
            </h4>
            <div className="text-xs text-slate-700 space-y-1">
              <div>
                <span className="text-slate-400 block">Address Line 1:</span>
                <span className="font-medium text-slate-900">{site.addressLine1 || '—'}</span>
              </div>
              {site.addressLine2 && (
                <div>
                  <span className="text-slate-400 block">Address Line 2:</span>
                  <span className="font-medium text-slate-900">{site.addressLine2}</span>
                </div>
              )}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <span className="text-slate-400 block">City / Taluka:</span>
                  <span className="font-medium text-slate-900">{site.city || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">State:</span>
                  <span className="font-medium text-slate-900">{site.state || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Postal Code:</span>
                  <span className="font-mono font-medium text-slate-900">{site.postalCode || '—'}</span>
                </div>
              </div>
              {(fullStreet || fullRegion) && (
                <div className="pt-1.5 border-t border-slate-100 text-slate-600">
                  {[fullStreet, fullRegion].filter(Boolean).join(', ')}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-teal-600" />
              On-Site Contact & Notes
            </h4>
            <div className="text-xs text-slate-700 space-y-2">
              <div>
                <span className="text-slate-400 block">Contact Person:</span>
                <span className="font-semibold text-slate-900">{site.contactPerson || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Contact Phone:</span>
                {site.contactPhone ? (
                  <span className="inline-flex items-center gap-1 font-mono font-medium text-slate-900">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {site.contactPhone}
                  </span>
                ) : (
                  <span className="text-slate-400 italic">Not specified</span>
                )}
              </div>
              <div className="pt-1 border-t border-slate-100">
                <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                  <FileText className="w-3 h-3" />
                  Delivery Instructions / Notes:
                </span>
                <p className="text-slate-700 whitespace-pre-wrap">
                  {site.notes && site.notes.trim() ? site.notes : 'No special delivery instructions.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Linked Invoices for this Delivery Site */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-teal-600" />
              {showAllCustomerInvoices
                ? `All Customer Invoices (${allCustomerInvoices.length})`
                : `Invoices for This Site (${siteInvoices.length})`}
            </h4>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {siteInvoices.length > 0 && (
                <>
                  <span className="text-slate-500">
                    Billed: <strong className="font-mono text-slate-900">{formatInr(siteTotalBilled)}</strong>
                  </span>
                  <span className="text-slate-500">
                    Due: <strong className={`font-mono ${siteTotalOutstanding > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>{formatInr(siteTotalOutstanding)}</strong>
                  </span>
                </>
              )}
              {allCustomerInvoices.length > siteInvoices.length && (
                <button
                  type="button"
                  onClick={() => setShowAllCustomerInvoices((v) => !v)}
                  className="text-teal-700 hover:underline font-medium"
                >
                  {showAllCustomerInvoices
                    ? `Filter to ${site.siteName} (${siteInvoices.length})`
                    : `Show all customer bills (${allCustomerInvoices.length})`}
                </button>
              )}
            </div>
          </div>
          {isLoadingInvoices ? (
            <div className="p-4 text-center text-xs text-slate-500">Loading site invoices...</div>
          ) : isInvoicesError ? (
            <div className="p-4">
              <ErrorMessage
                error={invoicesError}
                title="Failed to load site invoices"
                onRetry={() => refetchInvoices()}
              />
            </div>
          ) : displayedInvoices.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 space-y-2">
              <p className="italic">
                No past invoices found with delivery site <strong>{site.siteName}</strong>.
              </p>
              {allCustomerInvoices.length > 0 && !showAllCustomerInvoices && (
                <p>
                  This customer has {allCustomerInvoices.length} invoice(s) billed without selecting this site.{' '}
                  <button
                    type="button"
                    onClick={() => setShowAllCustomerInvoices(true)}
                    className="text-teal-700 hover:underline font-semibold"
                  >
                    View all customer invoices
                  </button>
                </p>
              )}
            </div>
          ) : (
            <div className="max-h-60 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/60 border-b border-slate-200 text-slate-600 font-semibold sticky top-0">
                  <tr>
                    <th className="px-3 py-2">Invoice #</th>
                    <th className="px-3 py-2">Date</th>
                    {showAllCustomerInvoices && <th className="px-3 py-2">Site</th>}
                    <th className="px-3 py-2 text-right">Payable</th>
                    <th className="px-3 py-2 text-right">Paid</th>
                    <th className="px-3 py-2 text-right">Outstanding</th>
                    <th className="px-3 py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedInvoices.map((inv) => {
                    const outNum = parseFloat(inv.outstandingAmount || '0');
                    const paidNum = parseFloat(inv.totalAllocatedAmount || '0');
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-mono font-semibold text-teal-700">
                          <Link
                            to={`/billing/invoices/${inv.id}`}
                            onClick={onClose}
                            className="hover:underline"
                          >
                            {inv.invoiceNumber}
                          </Link>
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {formatBusinessDate(inv.invoiceDate)}
                        </td>
                        {showAllCustomerInvoices && (
                          <td className="px-3 py-2 text-slate-600">
                            {inv.siteName || <span className="text-slate-400 italic">Primary / Counter</span>}
                          </td>
                        )}
                        <td className="px-3 py-2 text-right font-mono text-slate-900">
                          {formatInr(inv.effectivePayableAmount || inv.totalPayableAmount)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-teal-700">
                          {formatInr(paidNum)}
                        </td>
                        <td className={`px-3 py-2 text-right font-mono font-semibold ${outNum > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                          {formatInr(outNum)}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <Badge
                            variant={
                              inv.settlementStatus === 'PAID'
                                ? 'success'
                                : inv.settlementStatus === 'PARTIALLY_PAID'
                                ? 'warning'
                                : 'neutral'
                            }
                          >
                            {inv.settlementStatus}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          {onEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(site)}
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              Edit Site
            </Button>
          )}
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
