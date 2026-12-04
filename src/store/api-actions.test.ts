import { configureMockStore } from '@jedmao/redux-mock-store';
import { createAPI } from '../services/api';
import thunk from 'redux-thunk';
import MockAdapter from 'axios-mock-adapter';
import { TState } from '.';
import { Action } from '@reduxjs/toolkit';
import { AppThunkDispatch, extractActionsTypes } from '../utils/mocks';
import { APIRoute, AuthorizationStatus, NameSpace } from '../const';
import { rootReducer } from './root-reducer';
import { UserProcessSlice } from './user-process/user-process';
import {
  checkAuthAction,
  fetchOffers,
  fetchFavoriteOffers,
  changeOfferFavoriteStatus,
  fetchOfferDetails,
  fetchNearbyOffers,
  fetchComments,
  sendComment,
  loginAction,
  logoutAction,
  clearErrorAction,
} from './api-actions';
import { saveToken, dropToken } from '../services/token';
import { setError } from './app-error/app-error';
import { TIMEOUT_SHOW_ERROR } from '../const';

vi.mock('../services/token', () => ({
  getToken: vi.fn(() => ''),
  saveToken: vi.fn(),
  dropToken: vi.fn(),
}));

describe('Async actions', () => {
  const axios = createAPI();
  const mockAxiosAdapter = new MockAdapter(axios);
  const middleware = [thunk.withExtraArgument(axios)];
  const mockStoreCreator = configureMockStore<TState, Action<string>, AppThunkDispatch>(middleware);
  let store: ReturnType<typeof mockStoreCreator>;

  beforeEach(() => {
    mockAxiosAdapter.reset();
    vi.clearAllMocks();

    store = mockStoreCreator({
      ...rootReducer(undefined, { type: 'test/init' }),
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus: AuthorizationStatus.Auth },
    });
  });

  describe('fetchOffers', () => {
    it('should return offers and dispatch pending and fulfilled', async () => {
      const offers = [{ id: 'offer-1' }, { id: 'offer-2' }];

      mockAxiosAdapter.onGet(APIRoute.Offers).reply(200, offers);

      const result = await store.dispatch(fetchOffers());

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchOffers.pending.type,
        fetchOffers.fulfilled.type,
      ]);
      expect(result.payload).toEqual(offers);
    });

    it('should dispatch rejected when request fails', async () => {
      mockAxiosAdapter.onGet(APIRoute.Offers).reply(500);

      await store.dispatch(fetchOffers());

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchOffers.pending.type,
        fetchOffers.rejected.type,
      ]);
    });
  });

  describe('fetchFavoriteOffers', () => {
    it('should return favorite offers and dispatch pending and fulfilled', async () => {
      const offers = [{ id: 'favorite-1' }];

      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(200, offers);

      const result = await store.dispatch(fetchFavoriteOffers());

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchFavoriteOffers.pending.type,
        fetchFavoriteOffers.fulfilled.type,
      ]);
      expect(result.payload).toEqual(offers);
    });

    it('should dispatch rejected when request fails', async () => {
      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(500);

      await store.dispatch(fetchFavoriteOffers());

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchFavoriteOffers.pending.type,
        fetchFavoriteOffers.rejected.type,
      ]);
    });
  });

  describe('changeOfferFavoriteStatus', () => {
    it.each([0, 1] as const)(
      'should return the confirmed offer for favorite status %s without waiting for a read',
      async (status) => {
        const offer = {
          id: 'offer-1',
          isFavorite: status === 1,
        };

        mockAxiosAdapter
          .onPost(`${APIRoute.Favorite}/${offer.id}/${status}`)
          .reply(200, offer);

        const result = await store.dispatch(
          changeOfferFavoriteStatus({ id: offer.id, status })
        );

        expect(extractActionsTypes(store.getActions())).toEqual([
          changeOfferFavoriteStatus.pending.type,
          changeOfferFavoriteStatus.fulfilled.type,
        ]);
        expect(result.payload).toEqual(offer);
      }
    );

    it('should not reload favorites when changing status fails', async () => {
      mockAxiosAdapter
        .onPost(`${APIRoute.Favorite}/offer-1/1`)
        .reply(500);

      await store.dispatch(
        changeOfferFavoriteStatus({ id: 'offer-1', status: 1 })
      );

      expect(extractActionsTypes(store.getActions())).toEqual([
        changeOfferFavoriteStatus.pending.type,
        changeOfferFavoriteStatus.rejected.type,
      ]);
      expect(mockAxiosAdapter.history.get).toHaveLength(0);
    });

    it('should keep the successful change separate from a later failed refresh', async () => {
      const offer = { id: 'offer-1', isFavorite: true };

      mockAxiosAdapter
        .onPost(`${APIRoute.Favorite}/offer-1/1`)
        .reply(200, offer);

      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(500);

      const result = await store.dispatch(
        changeOfferFavoriteStatus({ id: 'offer-1', status: 1 })
      );
      await store.dispatch(fetchFavoriteOffers());

      expect(extractActionsTypes(store.getActions())).toEqual([
        changeOfferFavoriteStatus.pending.type,
        changeOfferFavoriteStatus.fulfilled.type,
        fetchFavoriteOffers.pending.type,
        fetchFavoriteOffers.rejected.type,
      ]);
      expect(result.payload).toEqual(offer);
    });
  });

  describe('fetchOfferDetails', () => {
    it('should return details for the requested offer', async () => {
      const offer = { id: 'offer-1', title: 'Apartment' };

      mockAxiosAdapter
        .onGet(`${APIRoute.Offers}/${offer.id}`)
        .reply(200, offer);

      const result = await store.dispatch(fetchOfferDetails(offer.id));

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchOfferDetails.pending.type,
        fetchOfferDetails.fulfilled.type,
      ]);
      expect(result.payload).toEqual(offer);
    });

    it('should dispatch rejected when offer is not found', async () => {
      mockAxiosAdapter
        .onGet(`${APIRoute.Offers}/unknown`)
        .reply(404);

      await store.dispatch(fetchOfferDetails('unknown'));

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchOfferDetails.pending.type,
        fetchOfferDetails.rejected.type,
      ]);
    });
  });

  describe('fetchNearbyOffers', () => {
    it('should return only the first three offers', async () => {
      const offers = [
        { id: '1' },
        { id: '2' },
        { id: '3' },
        { id: '4' },
      ];

      mockAxiosAdapter
        .onGet(`${APIRoute.Offers}/offer-1/nearby`)
        .reply(200, offers);

      const result = await store.dispatch(fetchNearbyOffers('offer-1'));

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchNearbyOffers.pending.type,
        fetchNearbyOffers.fulfilled.type,
      ]);
      expect(result.payload).toEqual(offers.slice(0, 3));
    });

    it('should return all offers when there are fewer than three', async () => {
      const offers = [{ id: '1' }, { id: '2' }];

      mockAxiosAdapter
        .onGet(`${APIRoute.Offers}/offer-1/nearby`)
        .reply(200, offers);

      const result = await store.dispatch(fetchNearbyOffers('offer-1'));

      expect(result.type).toBe(fetchNearbyOffers.fulfilled.type);
      expect(result.payload).toEqual(offers);
    });

    it('should dispatch rejected when request fails', async () => {
      mockAxiosAdapter
        .onGet(`${APIRoute.Offers}/offer-1/nearby`)
        .reply(500);

      await store.dispatch(fetchNearbyOffers('offer-1'));

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchNearbyOffers.pending.type,
        fetchNearbyOffers.rejected.type,
      ]);
    });
  });

  describe('fetchComments', () => {
    it('should return comments for the requested offer', async () => {
      const comments = [
        { id: 'comment-1', comment: 'Nice apartment', rating: 5 },
      ];

      mockAxiosAdapter
        .onGet(`${APIRoute.Comments}/offer-1`)
        .reply(200, comments);

      const result = await store.dispatch(fetchComments('offer-1'));

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchComments.pending.type,
        fetchComments.fulfilled.type,
      ]);
      expect(result.payload).toEqual(comments);
    });

    it('should dispatch rejected when request fails', async () => {
      mockAxiosAdapter
        .onGet(`${APIRoute.Comments}/offer-1`)
        .reply(500);

      await store.dispatch(fetchComments('offer-1'));

      expect(extractActionsTypes(store.getActions())).toEqual([
        fetchComments.pending.type,
        fetchComments.rejected.type,
      ]);
    });
  });

  describe('sendComment', () => {
    it('should send comment and rating and return the created comment', async () => {
      const params = {
        id: 'offer-1',
        comment: 'A very comfortable apartment with a great location.',
        rating: 5,
      };
      const createdComment = {
        id: 'comment-1',
        comment: params.comment,
        rating: params.rating,
      };

      mockAxiosAdapter
        .onPost(`${APIRoute.Comments}/${params.id}`, {
          comment: params.comment,
          rating: params.rating,
        })
        .reply(200, createdComment);

      const result = await store.dispatch(sendComment(params));

      expect(extractActionsTypes(store.getActions())).toEqual([
        sendComment.pending.type,
        sendComment.fulfilled.type,
      ]);
      expect(result.payload).toEqual(createdComment);
    });

    it('should dispatch rejected when sending fails', async () => {
      mockAxiosAdapter
        .onPost(`${APIRoute.Comments}/offer-1`)
        .reply(500);

      await store.dispatch(sendComment({
        id: 'offer-1',
        comment: 'A very comfortable apartment with a great location.',
        rating: 5,
      }));

      expect(extractActionsTypes(store.getActions())).toEqual([
        sendComment.pending.type,
        sendComment.rejected.type,
      ]);
    });
  });

  describe('loginAction', () => {
    it('should send credentials, save token and return email', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'password123',
      };
      const token = 'test-token';

      mockAxiosAdapter
        .onPost(APIRoute.Login, credentials)
        .reply(200, { ...credentials, token });

      const result = await store.dispatch(loginAction(credentials));

      expect(extractActionsTypes(store.getActions())).toEqual([
        loginAction.pending.type,
        loginAction.fulfilled.type,
      ]);
      expect(result.payload).toBe(credentials.email);
      expect(saveToken).toHaveBeenCalledTimes(1);
      expect(saveToken).toHaveBeenCalledWith(token);
    });

    it('should not save token when login fails', async () => {
      mockAxiosAdapter.onPost(APIRoute.Login).reply(401);

      await store.dispatch(loginAction({
        email: 'test@example.com',
        password: 'wrong-password',
      }));

      expect(extractActionsTypes(store.getActions())).toEqual([
        loginAction.pending.type,
        loginAction.rejected.type,
      ]);
      expect(saveToken).not.toHaveBeenCalled();
    });
  });

  describe('logoutAction', () => {
    it('should delete session and remove token', async () => {
      mockAxiosAdapter.onDelete(APIRoute.Logout).reply(204);

      await store.dispatch(logoutAction());

      expect(extractActionsTypes(store.getActions())).toEqual([
        logoutAction.pending.type,
        logoutAction.fulfilled.type,
      ]);
      expect(dropToken).toHaveBeenCalledTimes(1);
    });

    it('should not remove token when request fails', async () => {
      mockAxiosAdapter.onDelete(APIRoute.Logout).reply(500);

      await store.dispatch(logoutAction());

      expect(extractActionsTypes(store.getActions())).toEqual([
        logoutAction.pending.type,
        logoutAction.rejected.type,
      ]);
      expect(dropToken).not.toHaveBeenCalled();
    });
  });

  describe('clearErrorAction', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.clearAllTimers();
      vi.useRealTimers();
    });

    it('should clear error only after the configured timeout', async () => {
      await store.dispatch(clearErrorAction());

      expect(extractActionsTypes(store.getActions())).toEqual([
        clearErrorAction.pending.type,
        clearErrorAction.fulfilled.type,
      ]);

      vi.advanceTimersByTime(TIMEOUT_SHOW_ERROR - 1);

      expect(store.getActions()).toHaveLength(2);

      vi.advanceTimersByTime(1);

      expect(store.getActions()).toHaveLength(3);
      expect(store.getActions()[2]).toEqual(setError(null));
    });
  });
  describe('checkAuthAction', () => {
    beforeEach(() => {
      store = mockStoreCreator(rootReducer(undefined, { type: 'test/init' }));
    });
    it('should dispatch "checkAuthAction.pending" and "checkAuthAction.fulfilled" with thunk "checkAuthAction',
      async () => {
        const mockUser = { email: 'test@example.com' };
        mockAxiosAdapter.onGet(APIRoute.Login).reply(200, mockUser);

        await store.dispatch(checkAuthAction());
        const actions = extractActionsTypes(store.getActions());

        expect(actions).toEqual([
          checkAuthAction.pending.type,
          checkAuthAction.fulfilled.type,
        ]);
      });
    it('should dispatch "checkAuthAction.pending" and "checkAuthAction.rejected" when server response 400', async () => {
      mockAxiosAdapter.onGet(APIRoute.Login).reply(400);

      await store.dispatch(checkAuthAction());
      const actions = extractActionsTypes(store.getActions());

      expect(actions).toEqual([
        checkAuthAction.pending.type,
        checkAuthAction.rejected.type,
      ]);
    });
  });

});
