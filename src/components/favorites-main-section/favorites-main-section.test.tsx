import {
  cleanup,
  render,
  screen,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAppSelector } from '../../store/store-hooks';
import { getMockOffers } from '../../utils/mocks';
import FavoritesMainSection from './favorites-main-section';

vi.mock('../../store/store-hooks', () => ({
  useAppSelector: vi.fn(),
}));

vi.mock('../offer-card/offer-card', () => ({
  default: ({
    offerData,
    variant,
  }: {
    offerData: { id: string };
    variant: string;
  }) => (
    <div data-testid="offer-card" data-variant={variant}>
      {offerData.id}
    </div>
  ),
}));

describe('Component: FavoritesMainSection', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('should group favorite offers by city without duplicate cities', () => {

    const favoriteOffers = getMockOffers(3).map((offer, index) => ({
      ...offer,
      id: `favorite-${index + 1}`,
      city: { ...offer.city, name: index === 1 ? 'Paris' : 'Amsterdam' },
    }));

    vi.mocked(useAppSelector).mockReturnValue(favoriteOffers);

    render(
      <MemoryRouter>
        <FavoritesMainSection />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: 'Saved listing' })
    ).toBeInTheDocument();

    const groups = screen.getAllByRole('listitem');

    expect(groups).toHaveLength(2);

    const amsterdamGroup = within(groups[0]);
    const parisGroup = within(groups[1]);

    expect(amsterdamGroup.getByRole('link', { name: 'Amsterdam' })).toBeInTheDocument();
    const amsterdamCards = amsterdamGroup.getAllByTestId('offer-card');
    expect(amsterdamCards.map((card) => card.textContent)).toEqual([
      favoriteOffers[0].id,
      favoriteOffers[2].id,
    ]);

    expect(parisGroup.getByRole('link', { name: 'Paris' })).toBeInTheDocument();
    expect(parisGroup.getByTestId('offer-card')).toHaveTextContent(favoriteOffers[1].id);

    screen.getAllByTestId('offer-card').forEach((card) => {
      expect(card).toHaveAttribute('data-variant', 'favorites');
    });
  });
});
