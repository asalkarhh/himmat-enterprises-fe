import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DashboardPage } from '../src/pages/dashboard/DashboardPage';
import { dashboardApi } from '../src/api/dashboard.api';

vi.mock('../src/hooks/useAuth', () => ({
  useAuth: () => ({ isOwner: true }),
}));

vi.mock('../src/api/dashboard.api', () => ({
  dashboardApi: {
    getSummary: vi.fn(),
  },
}));

describe('DashboardPage Activity Period Defaults', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 1, 16, 11, 0)); // Dec 1, 2026

    vi.mocked(dashboardApi.getSummary).mockResolvedValue({
      startDate: '2026-11-02',
      endDate: '2026-12-01',
      grossSales: '11700.00',
      revisionsDelta: '0.00',
      returnsCredit: '3348.00',
      netSales: '8352.00',
      invoiceCount: 1,
      customerReceipts: '5000.00',
      customerRefunds: '0.00',
      netCollections: '5000.00',
      receiptCount: 1,
      totalCustomerOutstanding: '3352.00',
      overdueCustomerReceivables: '0.00',
      customersWithDuesCount: 1,
      periodPurchases: '0.00',
      periodPurchaseReturns: '0.00',
      netPurchases: '0.00',
      periodSupplierPayments: '0.00',
      periodSupplierRefunds: '0.00',
      totalSupplierOutstanding: '0.00',
      suppliersWithPayablesCount: 0,
      periodOperatingExpenses: '0.00',
      expenseCount: 0,
      totalVariantsCount: 2,
      zeroStockVariantsCount: 0,
      lowStockVariantsCount: 0,
      profitSummary: {
        netRevenue: '8352.00',
        cogs: '5000.00',
        grossProfit: '3352.00',
        grossMarginPct: '40.00',
        operatingExpenses: '0.00',
        netProfit: '3352.00',
        coveragePct: '100.00',
        unknownCostSales: '0.00',
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('defaults to Last 30 Days on the 1st of the month so prior month activity displays', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    const fromInput = screen.getByLabelText('Activity Period From') as HTMLInputElement;
    const toInput = screen.getByLabelText('Activity Period To') as HTMLInputElement;
    expect(fromInput.value).toBe('2026-11-02');
    expect(toInput.value).toBe('2026-12-01');
    expect(dashboardApi.getSummary).toHaveBeenCalledWith(
      { startDate: '2026-11-02', endDate: '2026-12-01' },
      expect.any(AbortSignal)
    );

    await user.click(screen.getByRole('button', { name: 'Last Month' }));
    expect(fromInput.value).toBe('2026-11-01');
    expect(toInput.value).toBe('2026-11-30');
  });
});
