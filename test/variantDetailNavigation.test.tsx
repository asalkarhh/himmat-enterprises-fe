import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { VariantStockDetailPage } from '../src/pages/inventory/VariantStockDetailPage';
import { ToastProvider } from '../src/contexts/ToastContext';
import { inventoryApi } from '../src/api/inventory.api';

vi.mock('../src/api/inventory.api', () => ({
  inventoryApi: {
    getInventoryByVariantId: vi.fn(),
    getVariantMovements: vi.fn(),
  },
}));

const LocationDisplay = () => {
  const loc = useLocation();
  return <div data-testid="location-path">{loc.pathname}</div>;
};

describe('VariantStockDetailPage Navigation & Back Button', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(inventoryApi.getInventoryByVariantId).mockResolvedValue({
      variantId: '1',
      sku: 'PVC-PIPE-10MM',
      productId: '1',
      productName: '5mm',
      sizeLabel: '40mm',
      brandName: 'Test Brand',
      categoryName: 'PVC Pipe',
      subcategoryName: 'Long',
      pricingMethod: 'MRP_DISCOUNT',
      sellingPrice: '450.00',
      quantityOnHand: 342,
      lowStockThreshold: 5,
      isLowStock: false,
      isActive: true,
      openingConfirmed: true,
      version: 4,
      updatedAt: '2026-12-01T10:39:00Z',
    });

    vi.mocked(inventoryApi.getVariantMovements).mockResolvedValue({
      data: [],
      page: 0,
      size: 10,
      totalElements: 0,
      totalPages: 0,
      hasNext: false,
    });
  });

  it('navigates back to the previous route when clicking the Back button', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const user = userEvent.setup();

    render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <MemoryRouter initialEntries={['/inventory/movements', '/inventory/variants/1']} initialIndex={1}>
            <Routes>
              <Route path="/inventory/movements" element={<LocationDisplay />} />
              <Route path="/inventory/variants/:variantId" element={<VariantStockDetailPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    );

    const backBtn = await screen.findByRole('button', { name: /^back$/i });
    await user.click(backBtn);

    expect(await screen.findByTestId('location-path')).toHaveTextContent('/inventory/movements');
  });
});
