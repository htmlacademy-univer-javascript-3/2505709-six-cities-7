import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SortType } from '../../const';
import { getMockOffers } from '../../utils/mocks';
import MainSection from './main-section';

vi.mock('../offers-list/offers-list', () => ({
  default: () => <div data-testid="offers-list" />,
}));

vi.mock('../places-sorting-form/places-sorting-form', () => ({
  default: () => <div data-testid="places-sorting-form" />,
}));

vi.mock('../map/map', () => ({
  default: () => <div data-testid="map" />,
}));

describe('Component: MainSection', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render offer count, current city and child components', () => {
    const offers = getMockOffers();
    const currentCity = 'Amsterdam';

    render(
      <MainSection
        offersData={offers}
        currentCity={currentCity}
        sortType={Object.values(SortType)[0]}
        setSortType={vi.fn()}
        sortedOffers={offers}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'Places' })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        `${offers.length} places to stay in ${currentCity}`
      )
    ).toBeInTheDocument();

    expect(screen.getByTestId('places-sorting-form')).toBeInTheDocument();
    expect(screen.getByTestId('offers-list')).toBeInTheDocument();
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });
});
