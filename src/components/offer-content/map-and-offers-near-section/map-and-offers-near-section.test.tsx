import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAppSelector } from '../../../store/store-hooks';
import {
  getNearByOffers,
  getNearByOffersStatus,
} from '../../../store/near-by-offers/near-by-offers-selectors';
import {
  getMockOfferDetails,
  getMockOffers,
} from '../../../utils/mocks';
import Map from '../../map/map';
import OffersNear from './offers-near-section';
import MapAndOffersNearSection from './map-and-offers-near-section';

vi.mock('../../../store/store-hooks', () => ({
  useAppSelector: vi.fn(),
}));

vi.mock('../../spinner/spinner', () => ({
  default: () => <div data-testid="spinner" />,
}));

vi.mock('../../map/map', () => ({
  default: vi.fn(() => <div data-testid="map" />),
}));

vi.mock('./offers-near-section', () => ({
  default: vi.fn(() => <div data-testid="offers-near" />),
}));

describe('Component: MapAndOffersNearSection', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it.each(['idle', 'loading'])(
    'should render spinner when status is %s',
    (status) => {
      vi.mocked(useAppSelector).mockImplementation((selector) =>
        selector === getNearByOffers ? [] : status
      );

      render(
        <MapAndOffersNearSection currentOffer={getMockOfferDetails()} />
      );

      expect(screen.getByTestId('spinner')).toBeInTheDocument();
      expect(screen.queryByTestId('map')).not.toBeInTheDocument();
      expect(screen.queryByTestId('offers-near')).not.toBeInTheDocument();
    }
  );

  it('should render nothing when the request fails even with nearby offers in state', () => {
    const nearbyOffers = getMockOffers(1);
    vi.mocked(useAppSelector).mockImplementation((selector) =>
      selector === getNearByOffers ? nearbyOffers : 'error'
    );

    const { container } = render(
      <MapAndOffersNearSection currentOffer={getMockOfferDetails()} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('should show only the current marker when the successful request returns no nearby offers', () => {
    vi.mocked(useAppSelector).mockImplementation((selector) =>
      selector === getNearByOffers ? [] : 'success'
    );

    const currentOffer = getMockOfferDetails();
    render(<MapAndOffersNearSection currentOffer={currentOffer} />);

    expect(screen.getByTestId('map')).toBeVisible();
    expect(screen.queryByTestId('offers-near')).not.toBeInTheDocument();
    expect(vi.mocked(Map).mock.calls[0][0]).toMatchObject({ offersData: [currentOffer], activeOfferId: currentOffer.id });
  });

  it('should render map and nearby offers with correct data', () => {
    const currentOffer = getMockOfferDetails();
    const nearbyOffers = getMockOffers();

    vi.mocked(useAppSelector).mockImplementation((selector) => {
      if (selector === getNearByOffers) {
        return nearbyOffers;
      }

      if (selector === getNearByOffersStatus) {
        return 'success';
      }

      throw new Error('Unexpected selector');
    });

    render(
      <MapAndOffersNearSection currentOffer={currentOffer} />
    );

    expect(screen.getByTestId('map')).toBeInTheDocument();
    expect(screen.getByTestId('offers-near')).toBeInTheDocument();
    expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();

    const mapProps = vi.mocked(Map).mock.calls[0][0];
    const offersNearProps = vi.mocked(OffersNear).mock.calls[0][0];

    expect(mapProps.offersData).toEqual([
      currentOffer,
      ...nearbyOffers,
    ]);
    expect(mapProps.activeOfferId).toBe(currentOffer.id);
    expect(offersNearProps.nearbyOffers).toEqual(nearbyOffers);
  });
});
