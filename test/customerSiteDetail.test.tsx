import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CustomerDetailPage } from '../src/pages/customers/CustomerDetailPage';
import { ToastProvider } from '../src/contexts/ToastContext';
import { customerApi, customerSiteApi } from '../src/api/party.api';
import {
  customerFinanceApi,
  invoiceApi,
  customerReturnApi,
  customerRefundApi,
} from '../src/api/billing.api';

vi.mock('../src/api/party.api', () => ({
  customerApi: {
    getCustomerById: vi.fn(),
    updateCustomer: vi.fn(),
    toggleCustomerStatus: vi.fn(),
  },
  customerSiteApi: {
    getSites: vi.fn(),
    createSite: vi.fn(),
    updateSite: vi.fn(),
    toggleSiteStatus: vi.fn(),
  },
}));

vi.mock('../src/api/billing.api', () => ({
  customerFinanceApi: {
    getAccountSummary: vi.fn(),
    getLedgerStatement: vi.fn(),
    searchReceipts: vi.fn(),
    downloadLedgerPdf: vi.fn(),
    downloadReceiptPdf: vi.fn(),
  },
  invoiceApi: {
    searchInvoices: vi.fn(),
    downloadInvoicePdf: vi.fn(),
  },
  customerReturnApi: {
    searchReturns: vi.fn(),
    downloadReturnPdf: vi.fn(),
  },
  customerRefundApi: {
    getCustomerRefunds: vi.fn(),
    downloadRefundPdf: vi.fn(),
  },
}));

function renderCustomerDetail() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={['/customers/1']}>
          <Routes>
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}

describe('CustomerDetailPage Delivery Site View Modal', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(customerApi.getCustomerById).mockResolvedValue({
      id: '1',
      customerCode: 'CUST-001',
      customerType: 'CONTRACTOR',
      name: 'Sumit',
      phone: '9766761763',
      isActive: true,
      version: 0,
      createdAt: '2026-11-30T10:00:00Z',
      updatedAt: '2026-11-30T10:00:00Z',
    });

    vi.mocked(customerFinanceApi.getAccountSummary).mockResolvedValue({
      customerId: '1',
      customerCode: 'CUST-001',
      customerName: 'Sumit',
      currentBalance: '3352.00',
      totalInvoiced: '11700.00',
      totalReceipts: '5000.00',
      totalReturned: '3348.00',
      totalRefunded: '0.00',
      unallocatedCredit: '0.00',
      outstandingDues: '3352.00',
    });

    vi.mocked(customerSiteApi.getSites).mockResolvedValue({
      data: [
        {
          id: '11',
          customerId: '1',
          customerName: 'Sumit',
          siteName: 'Mahadik Bunglow',
          addressLine1: 'Kherade vita',
          addressLine2: 'Near Main Gate',
          city: 'Kherade',
          state: 'MH',
          postalCode: '415311',
          contactPerson: 'Abhijit',
          contactPhone: '8754565215',
          notes: 'Call before unloading',
          isActive: true,
          version: 1,
          createdAt: '2026-11-29T10:00:00Z',
          updatedAt: '2026-11-30T10:00:00Z',
        },
      ],
      page: 0,
      size: 100,
      totalElements: 1,
      totalPages: 1,
      hasNext: false,
    });

    vi.mocked(invoiceApi.searchInvoices).mockResolvedValue({
      data: [
        {
          id: '7',
          invoiceNumber: 'INV-00007',
          customerId: '1',
          customerName: 'Sumit',
          siteId: '11',
          siteName: 'Mahadik Bunglow',
          invoiceDate: '2026-11-30',
          dueDate: '2026-12-30',
          displayFormat: 'NORMAL',
          status: 'POSTED',
          settlementStatus: 'PARTIALLY_PAID',
          subtotalExclTax: '10000.00',
          totalDiscountAmount: '0.00',
          totalTaxableAmount: '10000.00',
          totalGstAmount: '1700.00',
          totalPayableAmount: '11700.00',
          originalPayableAmount: '11700.00',
          totalReturnedAmount: '3348.00',
          effectivePayableAmount: '8352.00',
          revisionCount: 0,
          totalAllocatedAmount: '5000.00',
          outstandingAmount: '3352.00',
          taxBreakdownAvailable: true,
          pricingFingerprint: 'fp-1',
          isOverdue: false,
          daysOverdue: 0,
          lines: [],
          allocations: [],
          businessEventId: '999',
          version: 1,
          createdAt: '2026-11-30T10:00:00Z',
          updatedAt: '2026-11-30T10:00:00Z',
        },
        {
          id: '8',
          invoiceNumber: 'INV-00008',
          customerId: '1',
          customerName: 'Sumit',
          siteId: null,
          siteName: null,
          invoiceDate: '2026-11-29',
          dueDate: '2026-12-29',
          displayFormat: 'NORMAL',
          status: 'POSTED',
          settlementStatus: 'PAID',
          subtotalExclTax: '2000.00',
          totalDiscountAmount: '0.00',
          totalTaxableAmount: '2000.00',
          totalGstAmount: '0.00',
          totalPayableAmount: '2000.00',
          originalPayableAmount: '2000.00',
          totalReturnedAmount: '0.00',
          effectivePayableAmount: '2000.00',
          revisionCount: 0,
          totalAllocatedAmount: '2000.00',
          outstandingAmount: '0.00',
          taxBreakdownAvailable: true,
          pricingFingerprint: 'fp-2',
          isOverdue: false,
          daysOverdue: 0,
          lines: [],
          allocations: [],
          businessEventId: '1000',
          version: 1,
          createdAt: '2026-11-29T10:00:00Z',
          updatedAt: '2026-11-29T10:00:00Z',
        },
      ],
      page: 0,
      size: 100,
      totalElements: 2,
      totalPages: 1,
      hasNext: false,
    });
  });

  it('opens full site details modal when clicking View in Delivery Sites actions', async () => {
    const user = userEvent.setup();
    renderCustomerDetail();

    expect(await screen.findByText('Mahadik Bunglow')).toBeInTheDocument();

    const viewBtn = screen.getByRole('button', { name: /view mahadik bunglow/i });
    await user.click(viewBtn);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Site Details — Mahadik Bunglow')).toBeInTheDocument();
    expect(within(dialog).getByText('Near Main Gate')).toBeInTheDocument();
    expect(within(dialog).getByText('415311')).toBeInTheDocument();
    expect(within(dialog).getByText('Call before unloading')).toBeInTheDocument();
    expect(await within(dialog).findByText('INV-00007')).toBeInTheDocument();
    expect(within(dialog).queryByText('INV-00008')).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /show all customer bills \(2\)/i }));
    expect(await within(dialog).findByText('INV-00008')).toBeInTheDocument();
  });
});
