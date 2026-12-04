import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getMockOffers } from '../../../utils/mocks';
import OffersNear from './offers-near-section';

vi.mock('../../offer-card/offer-card', () => ({
  default: ({ offerData }: { offerData: { id: string } }) => (
    <div data-testid="offer-card">{offerData.id}</div>
  ),
}));

describe('Component: OffersNear', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render heading and nearby offer cards', () => {
    const nearbyOffers = getMockOffers().map((offer, index) => ({
      ...offer,
      id: `nearby-${index + 1}`,
    }));

    render(<OffersNear nearbyOffers={nearbyOffers} />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Other places in the neighbourhood',
      })
    ).toBeInTheDocument();

    const cards = screen.getAllByTestId('offer-card');

    expect(cards).toHaveLength(nearbyOffers.length);

    nearbyOffers.forEach((offer, index) => {
      expect(cards[index]).toHaveTextContent(offer.id);
    });
  });

  it('should render heading without cards when offers are empty', () => {
    render(<OffersNear nearbyOffers={[]} />);

    expect(
      screen.getByRole('heading', {
        name: 'Other places in the neighbourhood',
      })
    ).toBeInTheDocument();

    expect(screen.queryAllByTestId('offer-card')).toHaveLength(0);
  });
});
