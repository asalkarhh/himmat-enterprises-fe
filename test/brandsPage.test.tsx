import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrandsPage } from '../src/pages/catalog/BrandsPage';
import { ToastProvider } from '../src/contexts/ToastContext';
import { brandApi } from '../src/api/catalog.api';
import { BrandDto } from '../src/types/catalog.types';

vi.mock('../src/api/catalog.api', () => ({
  brandApi: {
    getBrands: vi.fn(),
    createBrand: vi.fn(),
    updateBrand: vi.fn(),
  },
}));

function renderBrandsPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrandsPage />
      </ToastProvider>
    </QueryClientProvider>
  );
}

describe('BrandsPage Active/Inactive Status', () => {
  let storedBrand: BrandDto;

  beforeEach(() => {
    vi.clearAllMocks();
    storedBrand = {
      id: '1',
      name: 'vrfg',
      isActive: false,
      version: 11,
      createdAt: '2026-11-30T10:00:00Z',
      updatedAt: '2026-11-30T10:00:00Z',
    };

    vi.mocked(brandApi.getBrands).mockImplementation(async () => ({
      data: [{ ...storedBrand }],
      page: 0,
      size: 15,
      totalElements: 1,
      totalPages: 1,
      requestId: 'req-list',
    }));

    vi.mocked(brandApi.updateBrand).mockImplementation(async (_id, payload) => {
      storedBrand = {
        ...storedBrand,
        name: payload.name ?? storedBrand.name,
        isActive: payload.isActive ?? storedBrand.isActive,
        version: storedBrand.version + 1,
      };
      return { ...storedBrand };
    });
  });

  it('activates brand via Edit modal checkbox and updates status badge to Active', async () => {
    const user = userEvent.setup();
    renderBrandsPage();

    const table = await screen.findByRole('table', { name: 'Brands table' });
    expect(await within(table).findByText('vrfg')).toBeInTheDocument();
    expect(within(table).getByText('Inactive')).toBeInTheDocument();

    await user.click(within(table).getByRole('button', { name: /edit/i }));

    const dialog = screen.getByRole('dialog');
    const checkbox = within(dialog).getByLabelText('Brand is Active') as HTMLInputElement;
    expect(checkbox.checked).toBe(false);

    await user.click(checkbox);
    expect(checkbox.checked).toBe(true);

    await user.click(within(dialog).getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(brandApi.updateBrand).toHaveBeenCalledWith('1', {
        name: 'vrfg',
        isActive: true,
        expectedVersion: 11,
      });
    });

    expect(await within(table).findByText('Active')).toBeInTheDocument();
    expect(within(table).getByRole('button', { name: /deactivate/i })).toBeInTheDocument();
  });

  it('toggles brand active and inactive using the row Activate/Deactivate button', async () => {
    const user = userEvent.setup();
    renderBrandsPage();

    const table = await screen.findByRole('table', { name: 'Brands table' });
    expect(await within(table).findByText('vrfg')).toBeInTheDocument();

    await user.click(within(table).getByRole('button', { name: /^activate$/i }));
    const activateDialog = screen.getByRole('dialog');
    await user.click(within(activateDialog).getByRole('button', { name: /^activate$/i }));

    await waitFor(() => {
      expect(brandApi.updateBrand).toHaveBeenCalledWith('1', {
        isActive: true,
        expectedVersion: 11,
      });
    });

    expect(await within(table).findByText('Active')).toBeInTheDocument();

    await user.click(within(table).getByRole('button', { name: /^deactivate$/i }));
    const deactivateDialog = screen.getByRole('dialog');
    await user.click(within(deactivateDialog).getByRole('button', { name: /^deactivate$/i }));

    await waitFor(() => {
      expect(brandApi.updateBrand).toHaveBeenCalledWith('1', {
        isActive: false,
        expectedVersion: 12,
      });
    });

    expect(await within(table).findByText('Inactive')).toBeInTheDocument();
  });
});
