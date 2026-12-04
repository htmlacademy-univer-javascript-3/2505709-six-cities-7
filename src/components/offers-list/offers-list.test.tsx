import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { rootReducer } from '../../store/root-reducer';
import { TOffers } from '../../types/offers';
import { getMockOffers } from '../../utils/mocks';
import OffersList from './offers-list';

describe('OffersList', () => {
  afterEach(cleanup);

  function renderList(offersData: TOffers) {
    const store = configureStore({ reducer: rootReducer });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <OffersList offersData={offersData} onCardHover={vi.fn()} onCardLeave={vi.fn()} />
        </MemoryRouter>
      </Provider>
    );
  }

  it('should render one card per offer in the supplied order', () => {
    const [studio, apartment] = getMockOffers(2);
    renderList([
      { ...studio, id: 'canal-studio', title: 'Canal studio' },
      { ...apartment, id: 'park-apartment', title: 'Park apartment' },
    ]);

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByRole('heading', { name: 'Canal studio' })).toBeVisible();
    expect(within(cards[1]).getByRole('heading', { name: 'Park apartment' })).toBeVisible();
  });

  it('should render no cards when the list is empty', () => {
    renderList([]);

    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });
});
