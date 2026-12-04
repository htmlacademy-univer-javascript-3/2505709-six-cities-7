import { cleanup, render, screen, within } from '@testing-library/react';
import FavoritesEmptySection from './favorites-empty-section';

describe('FavoritesEmptySection', () => {
  afterEach(cleanup);

  it('should show the empty favorites message and saving guidance', () => {
    render(<FavoritesEmptySection />);

    const main = within(screen.getByRole('main'));
    expect(main.getByRole('heading', { name: 'Favorites (empty)' })).toBeInTheDocument();
    expect(main.getByText('Nothing yet saved.')).toBeVisible();
    expect(main.getByText('Save properties to narrow down search or plan your future trips.')).toBeVisible();
  });
});
