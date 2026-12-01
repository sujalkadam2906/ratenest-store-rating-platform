import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RatingStars } from '../components/common/RatingStars.tsx';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/States.tsx';
import { RegisterPage } from '../features/authentication/RegisterPage.tsx';
import { ToastProvider } from '../components/common/Toast.tsx';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('RateNest Frontend Components', () => {
  it('renders interactive RatingStars and emits selected score', () => {
    const onChange = vi.fn();
    render(<RatingStars value={2} interactive onChange={onChange} label="Test store rating" />);

    const star4 = screen.getByRole('radio', { name: 'Rate 4 out of 5 stars' });
    fireEvent.click(star4);
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('renders LoadingSkeleton, EmptyState, and ErrorState', () => {
    const onRetry = vi.fn();
    render(
      <div>
        <LoadingSkeleton rows={2} />
        <EmptyState title="Nothing here" description="No items found" />
        <ErrorState message="Network error" onRetry={onRetry} />
      </div>,
    );

    expect(screen.getByLabelText('Loading content')).toBeInTheDocument();
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('validates RegisterPage name length (2-60 chars) and password rules inline', async () => {
    renderWithProviders(<RegisterPage />);

    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: 'A' } });
    fireEvent.blur(nameInput);

    await waitFor(() => {
      expect(screen.getByText(/Name must be at least 2 characters/i)).toBeInTheDocument();
    });

    fireEvent.change(nameInput, { target: { value: 'Sujal Sunil Kadam' } });
    fireEvent.blur(nameInput);

    await waitFor(() => {
      expect(screen.queryByText(/Name must be at least 2 characters/i)).not.toBeInTheDocument();
    });

    const passwordInput = screen.getByLabelText(/^Password/i);
    fireEvent.change(passwordInput, { target: { value: 'lowercaseonly' } });
    fireEvent.blur(passwordInput);

    await waitFor(() => {
      expect(
        screen.getByText(/Password must contain at least one uppercase letter/i),
      ).toBeInTheDocument();
    });
  });
});
