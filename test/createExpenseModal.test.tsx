import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CreateExpenseModal } from '../src/components/expenses/CreateExpenseModal';
import { ToastProvider } from '../src/contexts/ToastContext';
import { expenseApi } from '../src/api/expense.api';

vi.mock('../src/api/expense.api', () => ({
  expenseApi: {
    createExpense: vi.fn(),
  },
}));

describe('CreateExpenseModal Conditional Description Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(expenseApi.createExpense).mockResolvedValue({
      id: '1',
      expenseNumber: 'EXP-00001',
      expenseDate: '2026-12-01',
      category: 'SHOP_OPERATIONS',
      description: '',
      amount: '500.00',
      status: 'POSTED',
      components: [{ method: 'CASH', amount: '500.00' }],
      businessEventId: '1',
      version: 0,
      createdAt: '2026-12-01T10:00:00Z',
    });
  });

  it('allows posting without description when category is not OTHER, and requires description for OTHER', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const user = userEvent.setup();

    render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <CreateExpenseModal isOpen={true} onClose={() => {}} />
        </ToastProvider>
      </QueryClientProvider>
    );

    expect(screen.getByText('(Optional)')).toBeInTheDocument();

    const amountInput = screen.getByPlaceholderText('Amount (₹)');
    await user.type(amountInput, '500');
    await user.click(screen.getByRole('button', { name: /post expense/i }));

    expect(expenseApi.createExpense).toHaveBeenCalledTimes(1);
    expect(expenseApi.createExpense).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'SHOP_OPERATIONS', description: null }),
      expect.any(String)
    );

    // Switch category to OTHER -> description becomes mandatory
    const categorySelect = screen.getByRole('combobox');
    await user.selectOptions(categorySelect, 'OTHER');
    expect(screen.queryByText('(Optional)')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /post expense/i }));
    expect(await screen.findByText('Description is required when Expense Category is Other.')).toBeInTheDocument();
  });
});
