import { FavoriteOffersSlice } from '../../store/favorite-offers/favorite-offers';
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { APIRoute, AuthorizationStatus, NameSpace, RequestStatus } from '../../const';
import { UserProcessSlice } from '../../store/user-process/user-process';
import { TOffers } from '../../types/offers';
import { createTestStore, makeOffer, renderWithStore } from '../../utils/test-utils';
import Favorites from './favorites';

describe('Favorites page', () => {
  afterEach(cleanup);

  const favorite = makeOffer({ isFavorite: true });

  function renderFavorites(favoriteOffersStatus: RequestStatus, favoriteOffers: TOffers = []) {
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: {
        ...UserProcessSlice.getInitialState(),
        authorizationStatus: AuthorizationStatus.Auth,
        userEmail: 'traveler@example.com',
      },
      [NameSpace.FavoriteOffersData]: {
        ...FavoriteOffersSlice.getInitialState(), favoriteOffersStatus, favoriteOffers,
        hasLoadedFavorites: favoriteOffers.length > 0 || favoriteOffersStatus === 'success',
      },
    });

    const view = renderWithStore(
      <Routes>
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/" element={<h1>Home</h1>} />
      </Routes>, store, '/favorites'
    );
    return { ...view, apiMock };
  }

  it('should show the spinner while favorites are loading', () => {
    const { container } = renderFavorites('loading');

    expect(container.querySelector('.spinner')).toBeVisible();
    expect(screen.queryByRole('main')).not.toBeInTheDocument();
  });

  it('should retain the saved listing when refreshing favorites fails', () => {
    renderFavorites('error', [favorite]);

    expect(screen.getByText('Could not refresh favorites.')).toBeVisible();
    expect(screen.getByRole('heading', { name: favorite.title })).toBeVisible();
    expect(screen.queryByText('Nothing yet saved.')).not.toBeInTheDocument();
  });

  it('should distinguish an initial server failure from an empty collection and retry', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderFavorites('error');
    apiMock.onGet(APIRoute.Favorite).reply(200, [favorite]);

    expect(screen.queryByText('Nothing yet saved.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: favorite.title })).toBeVisible();
  });

  it('should remove the last saved offer and allow navigation home from the footer', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderFavorites('success', [favorite]);
    const endpoint = `${APIRoute.Favorite}/${favorite.id}/0`;
    apiMock.onPost(endpoint).reply(200, { ...favorite, isFavorite: false });
    apiMock.onGet(APIRoute.Favorite).reply(200, []);

    const card = within(screen.getByRole('article'));
    expect(card.getByRole('heading', { name: favorite.title })).toBeVisible();
    await user.click(card.getByRole('button', { name: 'To bookmarks' }));

    expect(await screen.findByText('Nothing yet saved.')).toBeVisible();
    expect(screen.getByRole('main').parentElement).toHaveClass('page--favorites-empty');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(apiMock.history.post.map(({ url }) => url)).toEqual([endpoint]);

    const footer = within(screen.getByRole('contentinfo'));
    await user.click(footer.getByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Home' })).toBeVisible();
  });
});
