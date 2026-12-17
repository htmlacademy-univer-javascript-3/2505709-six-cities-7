import { createSlice } from '@reduxjs/toolkit';
import { NameSpace, RequestStatus } from '../../const';
import { TOffer, TOffers } from '../../types/offers';
import { changeOfferFavoriteStatus, checkAuthAction, fetchFavoriteOffers, loginAction, logoutAction } from '../api-actions';

export type TFavoriteOffersSlice = {
  favoriteOffers: TOffers;
  favoriteOffersStatus: RequestStatus;
  hasLoadedFavorites: boolean;
  favoritesRequestId: string | null;
  pendingChanges: Record<string, string>;
  confirmedChanges: Record<string, TOffer | null>;
  sessionEmail: string | null;
};

const initialState: TFavoriteOffersSlice = {
  favoriteOffers: [],
  favoriteOffersStatus: RequestStatus.Idle,
  hasLoadedFavorites: false,
  favoritesRequestId: null,
  pendingChanges: {},
  confirmedChanges: {},
  sessionEmail: null,
};

function updateFavorites(offers: TOffers, id: string, favorite: TOffer | null): TOffers {
  if (!favorite) {
    return offers.filter((offer) => offer.id !== id);
  }
  return offers.some((offer) => offer.id === id)
    ? offers.map((offer) => offer.id === id ? favorite : offer)
    : [...offers, favorite];
}

export const FavoriteOffersSlice = createSlice({
  name: NameSpace.FavoriteOffersData,
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchFavoriteOffers.pending, (state, action) => {
        state.favoriteOffersStatus = RequestStatus.Loading;
        state.favoritesRequestId = action.meta.requestId;
        state.confirmedChanges = {};
      })
      .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
        if (state.favoritesRequestId !== action.meta.requestId) {
          return;
        }
        state.favoriteOffers = Object.entries(state.confirmedChanges).reduce(
          (offers, [id, favorite]) => updateFavorites(offers, id, favorite), action.payload
        );
        state.favoriteOffersStatus = RequestStatus.Success;
        state.hasLoadedFavorites = true;
        state.favoritesRequestId = null;
        state.confirmedChanges = {};
      })
      .addCase(fetchFavoriteOffers.rejected, (state, action) => {
        if (state.favoritesRequestId === action.meta.requestId) {
          state.favoriteOffersStatus = RequestStatus.Error;
          state.favoritesRequestId = null;
          state.confirmedChanges = {};
        }
      })
      .addCase(changeOfferFavoriteStatus.pending, (state, action) => {
        state.pendingChanges[action.meta.arg.id] = action.meta.requestId;
      })
      .addCase(changeOfferFavoriteStatus.fulfilled, (state, action) => {
        const { id } = action.meta.arg;
        if (state.pendingChanges[id] !== action.meta.requestId) {
          return;
        }
        const favorite = action.payload.isFavorite ? action.payload : null;
        state.favoriteOffers = updateFavorites(state.favoriteOffers, id, favorite);
        if (state.favoritesRequestId !== null) {
          state.confirmedChanges[id] = favorite;
        }
        delete state.pendingChanges[id];
      })
      .addCase(changeOfferFavoriteStatus.rejected, (state, action) => {
        const { id } = action.meta.arg;
        if (state.pendingChanges[id] === action.meta.requestId) {
          delete state.pendingChanges[id];
        }
      })
      .addCase(checkAuthAction.fulfilled, (state, action) => {
        if (state.sessionEmail !== action.payload) {
          return { ...initialState, sessionEmail: action.payload };
        }
      })
      .addCase(checkAuthAction.rejected, (_state, action) => {
        if (action.payload === 401) {
          return initialState;
        }
      })
      .addCase(loginAction.fulfilled, (_state, action) => ({ ...initialState, sessionEmail: action.payload }))
      .addCase(logoutAction.fulfilled, () => initialState);
  }
});

