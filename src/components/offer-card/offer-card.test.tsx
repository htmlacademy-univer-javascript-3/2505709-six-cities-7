import { FavoriteOffersSlice } from '../../store/favorite-offers/favorite-offers';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { APIRoute, AuthorizationStatus, NameSpace } from '../../const';
import { UserProcessSlice } from '../../store/user-process/user-process';
import { TOffer } from '../../types/offers';
import { createTestStore, makeOffer, renderWithStore } from '../../utils/test-utils';
import OfferCard from './offer-card';

describe('OfferCard', () => {
  afterEach(cleanup);

  const offer = makeOffer({ isPremium: true });

  function renderCard(offerData: TOffer, variant?: 'favorites', authorizationStatus = AuthorizationStatus.NoAuth) {
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus },
      [NameSpace.FavoriteOffersData]: {
        ...FavoriteOffersSlice.getInitialState(),
        favoriteOffers: offerData.isFavorite ? [offerData] : [],
        favoriteOffersStatus: 'success',
      },
    });

    renderWithStore(
      <Routes>
        <Route path="/" element={<OfferCard offerData={offerData} variant={variant} />} />
        <Route path={`/offer/${offerData.id}`} element={<h1>Offer details</h1>} />
        <Route path="/login" element={<h1>Sign in</h1>} />
      </Routes>, store
    );

    return apiMock;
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

  it.each(['Canal studio', 'Place image'])('should open the offer when the user clicks %s', async (name) => {
    const user = userEvent.setup();
    renderCard(offer);

    await user.click(screen.getByRole('link', { name }));

    expect(screen.getByRole('heading', { name: 'Offer details' })).toBeVisible();
  });

  it('should open sign-in when a guest tries to bookmark the offer', async () => {
    const user = userEvent.setup();
    const apiMock = renderCard(offer);

    await user.click(screen.getByRole('button', { name: 'To bookmarks' }));

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(apiMock.history.post).toHaveLength(0);
  });

  it('should display an active bookmark after an authorized user saves the offer', async () => {
    const user = userEvent.setup();
    const apiMock = renderCard(offer, undefined, AuthorizationStatus.Auth);
    const endpoint = `${APIRoute.Favorite}/${offer.id}/1`;
    const favorite = { ...offer, isFavorite: true };
    apiMock.onPost(endpoint).reply(200, favorite);
    apiMock.onGet(APIRoute.Favorite).reply(200, [favorite]);

    const bookmark = screen.getByRole('button', { name: 'To bookmarks' });
    await user.click(bookmark);

    await waitFor(() => expect(bookmark).toHaveClass('place-card__bookmark-button--active'));
    expect(apiMock.history.post.map(({ url }) => url)).toEqual([endpoint]);
  });

  it.each([[3.1, '60%'], [4.5, '100%']])('should render a rating of %s as %s filled stars', (rating, width) => {
    renderCard({ ...offer, rating });

    expect(screen.getByRole('article').querySelector('.place-card__stars span')).toHaveStyle({ width });
  });
});
