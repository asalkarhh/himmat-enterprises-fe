import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { InvoiceDetailPage } from '../src/pages/billing/InvoiceDetailPage';
import { ToastProvider } from '../src/contexts/ToastContext';
import {
  invoiceApi,
  invoiceRevisionApi,
  customerReturnApi,
  customerFinanceApi,
} from '../src/api/billing.api';

vi.mock('../src/api/billing.api', () => ({
  invoiceApi: {
    getInvoiceById: vi.fn(),
    downloadInvoicePdf: vi.fn(),
    searchInvoices: vi.fn(),
  },
  invoiceRevisionApi: {
    getRevisions: vi.fn(),
    downloadRevisionPdf: vi.fn(),
  },
  customerReturnApi: {
    getReturnsByInvoice: vi.fn(),
    downloadReturnPdf: vi.fn(),
  },
  customerFinanceApi: {
    getReceiptById: vi.fn(),
    downloadReceiptPdf: vi.fn(),
    getAccountSummary: vi.fn(),
  },
}));

function renderInvoiceDetail() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={['/billing/invoices/7']}>
          <Routes>
            <Route path="/billing/invoices/:id" element={<InvoiceDetailPage />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}

describe('InvoiceDetailPage Return & Payment View Modals', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(invoiceApi.getInvoiceById).mockResolvedValue({
      id: '7',
      invoiceNumber: 'INV-00007',
      customerId: '1',
      customerName: 'Sumit',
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
      lines: [
        {
          id: '10',
          variantId: '100',
          lineIndex: 1,
          productName: '5mm',
          sku: 'PVC-PIPE-10MM',
          sizeLabel: '40mm',
          pricingMethod: 'MRP_DISCOUNT',
          quantity: 10,
          baseUnitPrice: '414.00',
          discountPct: '0.00',
          discountSource: 'NONE',
          unitNetPrice: '414.00',
          lineTotal: '4140.00',
          returnedQuantity: 2,
          remainingReturnableQuantity: 8,
          isActiveInCurrentRevision: true,
          isPriceOverridden: false,
          taxBreakdownAvailable: true,
          costAvailable: false,
        },
      ],
      allocations: [
        {
          id: '201',
          receiptId: '301',
          receiptNumber: 'RCP-00001',
          invoiceId: '7',
          invoiceNumber: 'INV-00007',
          allocatedAmount: '5000.00',
          createdAt: '2026-11-30T10:00:00Z',
        },
      ],
      businessEventId: '999',
      version: 1,
      createdAt: '2026-11-30T10:00:00Z',
      updatedAt: '2026-11-30T10:00:00Z',
    });

    vi.mocked(invoiceRevisionApi.getRevisions).mockResolvedValue([]);

    vi.mocked(customerReturnApi.getReturnsByInvoice).mockResolvedValue([
      {
        id: '401',
        returnNumber: 'CR-00001',
        invoiceId: '7',
        invoiceNumber: 'INV-00007',
        customerId: '1',
        customerName: 'Sumit',
        returnDate: '2026-11-30',
        totalReturnAmount: '3348.00',
        releasedAllocationAmount: '0.00',
        reason: 'stock return',
        lines: [
          {
            id: '501',
            invoiceLineId: '10',
            variantId: '100',
            sku: 'PVC-PIPE-10MM',
            productName: '5mm',
            sizeLabel: '40mm',
            returnedQuantity: 2,
            unitPrice: '414.00',
            totalAmount: '828.00',
            valuationBasis: 'ORIGINAL_INVOICE_PRICE',
            gstRatePct: '18.00',
          },
        ],
        businessEventId: '888',
        version: 0,
        createdAt: '2026-11-30T12:00:00Z',
      },
    ]);

    vi.mocked(customerFinanceApi.getReceiptById).mockResolvedValue({
      id: '301',
      receiptNumber: 'RCP-00001',
      customerId: '1',
      customerName: 'Sumit',
      receiptDate: '2026-11-30',
      totalAmount: '5000.00',
      unallocatedAmount: '0.00',
      notes: 'Counter advance payment',
      components: [{ method: 'ONLINE', amount: '5000.00', onlineReference: 'UTR12345' }],
      allocations: [
        {
          id: '201',
          receiptId: '301',
          receiptNumber: 'RCP-00001',
          invoiceId: '7',
          invoiceNumber: 'INV-00007',
          allocatedAmount: '5000.00',
          createdAt: '2026-11-30T10:00:00Z',
        },
      ],
      version: 0,
      createdAt: '2026-11-30T10:00:00Z',
    });

    vi.mocked(customerFinanceApi.getAccountSummary).mockResolvedValue({
      customerId: '1',
      customerCode: 'CUST-0001',
      customerName: 'Sumit',
      currentBalance: '1852.00',
      totalInvoiced: '11700.00',
      totalReceipts: '6500.00',
      totalReturned: '3348.00',
      totalRefunded: '0.00',
      unallocatedCredit: '1500.00',
      outstandingDues: '3352.00',
    });

    vi.mocked(invoiceApi.searchInvoices).mockResolvedValue({
      data: [
        {
          id: '7',
          invoiceNumber: 'INV-00007',
          customerId: '1',
          customerName: 'Sumit',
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
      ],
      page: { page: 0, size: 100, totalElements: 1, totalPages: 1 },
    });
  });

  it('allows modifying prefilled tendered amount in Record Receipt modal without resetting', async () => {
    const user = userEvent.setup();
    renderInvoiceDetail();

    const recordReceiptBtn = await screen.findByRole('button', { name: /record receipt/i });
    await user.click(recordReceiptBtn);

    const dialog = await screen.findByRole('dialog');
    const amountInput = await within(dialog).findByPlaceholderText('Amount (₹)');
    expect(amountInput).toHaveValue('3352');

    await user.clear(amountInput);
    await user.type(amountInput, '1500');
    expect(amountInput).toHaveValue('1500');

    // Type partial tendered amount (2500), then click Max -> fills full outstanding (3352) and updates tendered above
    await user.clear(amountInput);
    await user.type(amountInput, '2500');
    const maxBtn = within(dialog).getByRole('button', { name: /^max$/i });
    await user.click(maxBtn);

    const allocInput = within(dialog).getByPlaceholderText('0');
    expect(amountInput).toHaveValue('3352');
    expect(allocInput).toHaveValue('3352');

    // Clicking Max again cancels the allocation and removes the tendered amount
    await user.click(maxBtn);
    expect(amountInput).toHaveValue('');
    expect(allocInput).toHaveValue('');
  });

  it('displays available customer credit on Apply Credit button and in Customer Details', async () => {
    renderInvoiceDetail();

    const applyCreditBtn = await screen.findByRole('button', { name: /apply credit/i });
    expect(within(applyCreditBtn).getByText('₹1,500')).toBeInTheDocument();

    const creditPill = await screen.findByTestId('customer-available-credit-pill');
    expect(within(creditPill).getByText('₹1,500')).toBeInTheDocument();
  });

  it('opens Return Details modal when clicking View in Returns History', async () => {
    const user = userEvent.setup();
    renderInvoiceDetail();

    const returnsTab = await screen.findByRole('button', { name: /returns history/i });
    await user.click(returnsTab);

    expect(await screen.findByText('CR-00001')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^view$/i }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Return Details — CR-00001')).toBeInTheDocument();
    expect(within(dialog).getByText('PVC-PIPE-10MM (40mm)')).toBeInTheDocument();
    expect(within(dialog).getByText('₹828')).toBeInTheDocument();
  });

  it('opens Payment Details modal when clicking View in Payments & Allocations', async () => {
    const user = userEvent.setup();
    renderInvoiceDetail();

    const paymentsTab = await screen.findByRole('button', { name: /payments & allocations/i });
    await user.click(paymentsTab);

    expect(await screen.findByText('RCP-00001')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^view$/i }));

    const dialog = await screen.findByRole('dialog');
    expect(await within(dialog).findByText('Payment Details — RCP-00001')).toBeInTheDocument();
    expect(await within(dialog).findByText('UTR12345')).toBeInTheDocument();
    expect(within(dialog).getByText('Counter advance payment')).toBeInTheDocument();
  });
});
