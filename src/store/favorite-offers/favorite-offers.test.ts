import { getMockOffers } from '../../utils/mocks';
import { changeOfferFavoriteStatus, fetchFavoriteOffers, logoutAction } from '../api-actions';
import { FavoriteOffersSlice, TFavoriteOffersSlice } from './favorite-offers';

describe('favorite offers slice', () => {
  const { reducer } = FavoriteOffersSlice;
  const emptyAction = { type: '' };
  const requestId = 'request-id';
  const favoriteOffer = { ...getMockOffers(1)[0], isFavorite: true };
  const changeFavoriteArgs = { id: favoriteOffer.id, status: 0 };
  const initialState: TFavoriteOffersSlice = {
    favoriteOffers: [],
    favoriteOffersStatus: 'idle',
  };
  const loadedState: TFavoriteOffersSlice = {
    favoriteOffers: [favoriteOffer],
    favoriteOffersStatus: 'success',
  };
  const loadingState: TFavoriteOffersSlice = {
    ...loadedState,
    favoriteOffersStatus: 'loading',
  };

  it('should return the initial state when state is undefined', () => {
    expect(reducer(undefined, emptyAction)).toEqual(initialState);
  });

  it('should preserve the current state on an unrelated action', () => {
    expect(reducer(loadedState, emptyAction)).toBe(loadedState);
  });

  it('should set loading and keep the current offers when fetchFavoriteOffers is pending', () => {
    const action = fetchFavoriteOffers.pending(requestId, undefined);

    expect(reducer(loadedState, action)).toEqual(loadingState);
  });

  it('should replace the current offers and set success when fetchFavoriteOffers is fulfilled', () => {
    const fetchedOffers = getMockOffers(2);
    const action = fetchFavoriteOffers.fulfilled(fetchedOffers, requestId, undefined);

    expect(reducer(loadingState, action)).toEqual({
      favoriteOffers: fetchedOffers,
      favoriteOffersStatus: 'success',
    });
  });

  it('should clear the current offers and set error when fetchFavoriteOffers is rejected', () => {
    const action = fetchFavoriteOffers.rejected(new Error('Request failed'), requestId, undefined);

    expect(reducer(loadingState, action)).toEqual({
      favoriteOffers: [],
      favoriteOffersStatus: 'error',
    });
  });

  it('should set loading and keep the current offers when changeOfferFavoriteStatus is pending', () => {
    const action = changeOfferFavoriteStatus.pending(requestId, changeFavoriteArgs);

    expect(reducer(loadedState, action)).toEqual(loadingState);
  });

  it('should set success and keep the current offers when changeOfferFavoriteStatus is fulfilled', () => {
    const updatedOffer = { ...favoriteOffer, isFavorite: false };
    const action = changeOfferFavoriteStatus.fulfilled(updatedOffer, requestId, changeFavoriteArgs);

    expect(reducer(loadingState, action)).toEqual(loadedState);
  });

  it('should set error and keep the current offers when changeOfferFavoriteStatus is rejected', () => {
    const action = changeOfferFavoriteStatus.rejected(new Error('Request failed'), requestId, changeFavoriteArgs);

    expect(reducer(loadingState, action)).toEqual({
      ...loadedState,
      favoriteOffersStatus: 'error',
    });
  });

  it('should reset the state when logoutAction is fulfilled', () => {
    const action = logoutAction.fulfilled(undefined, requestId, undefined);

    expect(reducer(loadedState, action)).toEqual(initialState);
  });
});
