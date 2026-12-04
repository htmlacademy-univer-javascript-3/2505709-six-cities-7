import { FavoriteOffersSlice } from '../../store/favorite-offers/favorite-offers';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { APIRoute, AuthorizationStatus, NameSpace, RequestStatus } from '../../const';
import { checkAuthAction, logoutAction } from '../../store/api-actions';
import { UserProcessSlice } from '../../store/user-process/user-process';
import { createTestStore, makeOffer } from '../../utils/test-utils';
import useFetchOffers from './use-fetch-offers';

describe('useFetchOffers', () => {
  afterEach(cleanup);

  function renderFetcher(store: ReturnType<typeof createTestStore>['store']) {
    function Wrapper({ children }: PropsWithChildren) {
      return <Provider store={store}>{children}</Provider>;
    }

    return renderHook(useFetchOffers, { wrapper: Wrapper });
  }

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])(
    'should load public offers once and defer favorites until authorization changes from %s',
    async (authorizationStatus) => {
      const { store, apiMock } = createTestStore({
        [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus },
      });
      const offer = makeOffer();
      apiMock.onGet(APIRoute.Offers).reply(200, [offer]);
      apiMock.onGet(APIRoute.Favorite).reply(200, [offer]);
      const { rerender } = renderFetcher(store);

      await waitFor(() => expect(store.getState()[NameSpace.OffersData].offers).toEqual([offer]));
      rerender();
      expect(apiMock.history.get.map(({ url }) => url)).toEqual([APIRoute.Offers]);

      act(() => {
        store.dispatch(checkAuthAction.fulfilled('traveler@example.com', 'auth', undefined));
      });

      await waitFor(() => expect(store.getState()[NameSpace.FavoriteOffersData].favoriteOffers).toEqual([offer]));
      rerender();
      expect(apiMock.history.get.map(({ url }) => url)).toEqual([APIRoute.Offers, APIRoute.Favorite]);
    }
  );

  it('should load both idle collections immediately for an authorized user', async () => {
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: {
        ...UserProcessSlice.getInitialState(),
        authorizationStatus: AuthorizationStatus.Auth,
      },
    });
    apiMock.onGet(APIRoute.Offers).reply(200, []);
    apiMock.onGet(APIRoute.Favorite).reply(200, []);
    renderFetcher(store);

    await waitFor(() => expect(store.getState()[NameSpace.FavoriteOffersData].favoriteOffersStatus).toBe('success'));
    expect(apiMock.history.get.map(({ url }) => url)).toEqual([APIRoute.Offers, APIRoute.Favorite]);
  });

  it.each<RequestStatus>(['loading', 'success', 'error'])(
    'should leave the collections alone when their status is %s',
    (status) => {
      const { store, apiMock } = createTestStore({
        [NameSpace.UserData]: {
          ...UserProcessSlice.getInitialState(),
          authorizationStatus: AuthorizationStatus.Auth,
        },
        [NameSpace.OffersData]: { city: 'Paris', offers: [], offersStatus: status },
        [NameSpace.FavoriteOffersData]: { ...FavoriteOffersSlice.getInitialState(), favoriteOffers: [], favoriteOffersStatus: status },
      });
      const { rerender } = renderFetcher(store);
      rerender();

      expect(apiMock.history.get).toHaveLength(0);
      expect(store.getState()[NameSpace.OffersData].offersStatus).toBe(status);
      expect(store.getState()[NameSpace.FavoriteOffersData].favoriteOffersStatus).toBe(status);
    }
  );

  it('should reload only public offers when signing out resets both collection statuses to idle', async () => {
    const offer = makeOffer();
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: {
        ...UserProcessSlice.getInitialState(),
        authorizationStatus: AuthorizationStatus.Auth,
      },
      [NameSpace.OffersData]: { city: 'Paris', offers: [], offersStatus: 'success' },
      [NameSpace.FavoriteOffersData]: { ...FavoriteOffersSlice.getInitialState(), favoriteOffers: [offer], favoriteOffersStatus: 'success' },
    });
    apiMock.onGet(APIRoute.Offers).reply(200, [offer]);
    renderFetcher(store);

    expect(apiMock.history.get).toHaveLength(0);
    act(() => {
      store.dispatch(logoutAction.fulfilled(undefined, 'logout', undefined));
    });

    await waitFor(() => expect(store.getState()[NameSpace.OffersData].offers).toEqual([offer]));
    expect(store.getState()[NameSpace.FavoriteOffersData].favoriteOffersStatus).toBe('idle');
    expect(apiMock.history.get.map(({ url }) => url)).toEqual([APIRoute.Offers]);
  });
});
