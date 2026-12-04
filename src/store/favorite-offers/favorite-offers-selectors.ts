import { createSelector } from '@reduxjs/toolkit';
import { TState } from '..';
import { NameSpace } from '../../const';
import { TFavoriteOffersSlice } from './favorite-offers';

export const getFavoriteOffers = (state: Pick<TState, NameSpace.FavoriteOffersData>) =>
  state[NameSpace.FavoriteOffersData].favoriteOffers;

export const getFavoriteOffersStatus = createSelector(
  (state: Pick<TState, NameSpace.FavoriteOffersData>) => state[NameSpace.FavoriteOffersData],
  (state: TFavoriteOffersSlice) => state.favoriteOffersStatus
);
