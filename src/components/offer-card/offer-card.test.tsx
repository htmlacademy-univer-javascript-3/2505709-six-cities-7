import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { NameSpace } from '../../const';
import { rootReducer } from '../../store/root-reducer';
import { TOffer } from '../../types/offers';
import { getMockOffers } from '../../utils/mocks';
import OfferCard from './offer-card';

describe('OfferCard', () => {
  afterEach(cleanup);

  const offer = {
    ...getMockOffers(1)[0],
    id: 'canal-studio',
    title: 'Canal studio',
    type: 'studio',
    price: 120,
    previewImage: '/img/canal-studio.jpg',
    isPremium: true,
    isFavorite: false,
  };

  function renderCard(offerData: TOffer, variant?: 'favorites') {
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        [NameSpace.FavoriteOffersData]: {
          favoriteOffers: offerData.isFavorite ? [offerData] : [],
          favoriteOffersStatus: 'success',
        },
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <OfferCard offerData={offerData} variant={variant} />
        </MemoryRouter>
      </Provider>
    );
  }

  it('should show the offer details, preview and premium badge in the city layout', () => {
    renderCard(offer);

    const article = screen.getByRole('article');
    const card = within(article);
    const title = card.getByRole('heading', { name: offer.title });
    const preview = card.getByRole('img', { name: 'Place image' });

    expect(article).toHaveClass('cities__card');
    expect(within(title).getByRole('link')).toHaveAttribute('href', expect.stringMatching(/^\/offer\/canal-studio$/i));
    expect(preview).toHaveAttribute('src', offer.previewImage);
    expect(preview).toHaveAttribute('width', '260');
    expect(card.getByText('€120')).toBeVisible();
    expect(card.getByText('studio')).toBeVisible();
    expect(card.getByText('Premium')).toBeVisible();
    expect(card.getByRole('button', { name: 'To bookmarks' })).not.toHaveClass('place-card__bookmark-button--active');
  });

  it('should show a compact card and the active bookmark for a saved non-premium offer', () => {
    renderCard({ ...offer, isFavorite: true, isPremium: false }, 'favorites');

    const article = screen.getByRole('article');
    const card = within(article);

    expect(article).toHaveClass('favorites__card');
    expect(card.getByRole('img', { name: 'Place image' })).toHaveAttribute('width', '150');
    expect(card.getByRole('button', { name: 'To bookmarks' })).toHaveClass('place-card__bookmark-button--active');
    expect(card.queryByText('Premium')).not.toBeInTheDocument();
  });
});
