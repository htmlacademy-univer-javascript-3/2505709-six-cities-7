import { FavoriteOffersSlice } from '../../store/favorite-offers/favorite-offers';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { APIRoute, AuthorizationStatus, NameSpace } from '../../const';
import { UserProcessSlice } from '../../store/user-process/user-process';
import { createTestStore, makeOffer } from '../../utils/test-utils';
import { useFavorite } from './use-favorite';

describe('useFavorite', () => {
  afterEach(cleanup);

  function renderFavorite(authorizationStatus: AuthorizationStatus, initiallyFavorite = false) {
    const offer = makeOffer({ isFavorite: initiallyFavorite });
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus },
      [NameSpace.FavoriteOffersData]: {
        ...FavoriteOffersSlice.getInitialState(),
        favoriteOffers: initiallyFavorite ? [offer] : [],
        favoriteOffersStatus: 'success',
      },
    });
    function Wrapper({ children }: PropsWithChildren) {
      return (
        <Provider store={store}>
          <MemoryRouter>{children}</MemoryRouter>
        </Provider>
      );
    }

    const hook = renderHook(({ id }) => {
      const favorite = useFavorite(id);
      const { pathname } = useLocation();
      return { ...favorite, pathname };
    }, { initialProps: { id: offer.id }, wrapper: Wrapper });

    return { ...hook, offer, apiMock };
  }

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])(
    'should redirect to sign-in without changing favorites when authorization is %s',
    (authorizationStatus) => {
      const { result, apiMock } = renderFavorite(authorizationStatus);

      act(() => result.current.handleFavoriteClick());

      expect(result.current.pathname).toBe('/login');
      expect(result.current.isFavorite).toBe(false);
      expect(apiMock.history.post).toHaveLength(0);
    }
  );

  it.each([
    { initiallyFavorite: false, status: 1, expectedFavorite: true },
    { initiallyFavorite: true, status: 0, expectedFavorite: false },
  ])('should send status $status and reflect the server confirmation', async ({ initiallyFavorite, status, expectedFavorite }) => {
    const { result, offer, apiMock } = renderFavorite(AuthorizationStatus.Auth, initiallyFavorite);
    const updatedOffer = { ...offer, isFavorite: expectedFavorite };
    const endpoint = `${APIRoute.Favorite}/${offer.id}/${status}`;
    apiMock.onPost(endpoint).reply(200, updatedOffer);

    expect(result.current.isFavorite).toBe(initiallyFavorite);
    act(() => result.current.handleFavoriteClick());

    await waitFor(() => expect(result.current.isFavorite).toBe(expectedFavorite));
    expect(apiMock.history.post.map(({ url }) => url)).toEqual([endpoint]);
    expect(apiMock.history.get).toHaveLength(0);
    expect(result.current.pathname).toBe('/');
  });

  it('should resolve the bookmark for the current offer id', () => {
    const { result, rerender, apiMock } = renderFavorite(AuthorizationStatus.Auth, true);

    expect(result.current.isFavorite).toBe(true);
    rerender({ id: 'another-offer' });

    expect(result.current.isFavorite).toBe(false);
    expect(apiMock.history.post).toHaveLength(0);
  });
});
