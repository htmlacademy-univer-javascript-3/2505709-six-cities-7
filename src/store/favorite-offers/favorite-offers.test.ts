import { APIRoute, AuthorizationStatus, NameSpace, RequestStatus } from '../../const';
import { TOffer } from '../../types/offers';
import { createDeferred, createTestStore, makeOffer } from '../../utils/test-utils';
import { changeOfferFavoriteStatus, fetchFavoriteOffers, loginAction, logoutAction } from '../api-actions';
import { UserProcessSlice } from '../user-process/user-process';
import { FavoriteOffersSlice } from './favorite-offers';

describe('favorite offers slice', () => {
  const { reducer } = FavoriteOffersSlice;
  const emptyAction = { type: '' };
  const requestId = 'get-favorites';
  const initialState = FavoriteOffersSlice.getInitialState();
  const favoriteOffer = makeOffer({ isFavorite: true });
  const changeArgs = { id: favoriteOffer.id, status: 0 } as const;
  const loadedState = {
    ...initialState,
    favoriteOffers: [favoriteOffer],
    favoriteOffersStatus: RequestStatus.Success,
    hasLoadedFavorites: true,
  };
  const loadingState = reducer(loadedState, fetchFavoriteOffers.pending(requestId, undefined));

  it('should start with an empty idle collection', () => {
    expect(reducer(undefined, emptyAction)).toMatchObject({ favoriteOffers: [], favoriteOffersStatus: RequestStatus.Idle });
  });

  it('should preserve the current state on an unrelated action', () => {
    expect(reducer(loadedState, emptyAction)).toBe(loadedState);
  });

  it('should keep the current offers while loading the server list', () => {
    expect(loadingState).toMatchObject({ favoriteOffers: [favoriteOffer], favoriteOffersStatus: RequestStatus.Loading });
  });

  it('should replace the collection with the current server response', () => {
    const offers = [makeOffer({ id: 'another-offer' })];
    const action = fetchFavoriteOffers.fulfilled(offers, requestId, undefined);

    expect(reducer(loadingState, action)).toMatchObject({ favoriteOffers: offers, favoriteOffersStatus: RequestStatus.Success });
  });

  it('should retain the last confirmed collection if refreshing fails', () => {
    const action = fetchFavoriteOffers.rejected(new Error('Request failed'), requestId, undefined);

    expect(reducer(loadingState, action)).toMatchObject({ favoriteOffers: [favoriteOffer], favoriteOffersStatus: RequestStatus.Error });
  });

  it('should lock only the affected bookmark while changing it', () => {
    const action = changeOfferFavoriteStatus.pending('post', changeArgs);

    expect(reducer(loadedState, action)).toEqual({ ...loadedState, pendingChanges: { [favoriteOffer.id]: 'post' } });
  });

  it('should preserve the confirmed removal when an overlapping refresh returns stale data', () => {
    const pending = reducer(loadingState, changeOfferFavoriteStatus.pending('post', changeArgs));
    const confirmed = reducer(pending, changeOfferFavoriteStatus.fulfilled({ ...favoriteOffer, isFavorite: false }, 'post', changeArgs));

    expect(confirmed.favoriteOffers).toEqual([]);
    expect(reducer(confirmed, fetchFavoriteOffers.fulfilled([favoriteOffer], requestId, undefined)).favoriteOffers).toEqual([]);
  });

  it('should unlock the bookmark and preserve the collection if removal fails', () => {
    const pending = reducer(loadedState, changeOfferFavoriteStatus.pending('post', changeArgs));
    const failure = changeOfferFavoriteStatus.rejected(new Error('Request failed'), 'post', changeArgs);

    expect(reducer(pending, failure)).toEqual(loadedState);
  });

  it('should discard favorites and ignore outstanding results after logout or a new login', () => {
    const pending = reducer(loadingState, changeOfferFavoriteStatus.pending('post', changeArgs));
    const refreshed = fetchFavoriteOffers.fulfilled([favoriteOffer], requestId, undefined);
    const saved = changeOfferFavoriteStatus.fulfilled(favoriteOffer, 'post', changeArgs);
    const loggedOut = reducer(pending, logoutAction.fulfilled(undefined, 'logout', undefined));
    const newSession = reducer(pending, loginAction.fulfilled('other@example.com', 'login', { email: 'other@example.com', password: 'a1' }));

    expect(reducer(reducer(loggedOut, refreshed), saved)).toEqual(initialState);
    expect(reducer(reducer(newSession, refreshed), saved)).toEqual({ ...initialState, sessionEmail: 'other@example.com' });
  });

  it('should skip a duplicate POST, accept independent POSTs and preserve both after a failed GET', async () => {
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus: AuthorizationStatus.Auth },
    });
    const first = createDeferred<[number, TOffer]>();
    const second = makeOffer({ id: 'second-offer', isFavorite: true });
    apiMock.onPost(`${APIRoute.Favorite}/${favoriteOffer.id}/1`).reply(() => first.promise);
    apiMock.onPost(`${APIRoute.Favorite}/${second.id}/1`).reply(200, second);
    apiMock.onGet(APIRoute.Favorite).networkError();

    const firstChange = store.dispatch(changeOfferFavoriteStatus({ id: favoriteOffer.id, status: 1 }));
    const duplicate = await store.dispatch(changeOfferFavoriteStatus({ id: favoriteOffer.id, status: 1 }));
    expect(changeOfferFavoriteStatus.rejected.match(duplicate)).toBe(true);
    await store.dispatch(changeOfferFavoriteStatus({ id: second.id, status: 1 }));
    first.resolve([200, favoriteOffer]);
    await firstChange;
    await store.dispatch(fetchFavoriteOffers());

    expect(apiMock.history.post).toHaveLength(2);
    expect(store.getState()[NameSpace.FavoriteOffersData]).toMatchObject({
      favoriteOffers: [second, favoriteOffer],
      favoriteOffersStatus: RequestStatus.Error,
    });
  });
});
