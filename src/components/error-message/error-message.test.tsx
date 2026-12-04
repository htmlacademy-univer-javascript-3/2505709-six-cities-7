import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAppSelector } from '../../store/store-hooks';
import ErrorMessage from './error-message';

vi.mock('../../store/store-hooks', () => ({
  useAppSelector: vi.fn(),
}));

describe('ErrorMessage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('should display error message when error exists', () => {
    vi.mocked(useAppSelector).mockReturnValue('Сервер недоступен');

    render(<ErrorMessage />);

    expect(screen.getByText('Сервер недоступен')).toBeInTheDocument();
  });

  it('should render nothing when error is null', () => {
    vi.mocked(useAppSelector).mockReturnValue(null);

    const { container } = render(<ErrorMessage />);

    expect(container).toBeEmptyDOMElement();
  });
});
