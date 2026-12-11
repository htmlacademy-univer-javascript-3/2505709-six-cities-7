import { TState } from '..';
import { NameSpace } from '../../const';

export const getFavoriteOffers = (state: Pick<TState, NameSpace.FavoriteOffersData>) =>
  state[NameSpace.FavoriteOffersData].favoriteOffers;

export const getFavoriteOffersStatus = (state: Pick<TState, NameSpace.FavoriteOffersData>) =>
  state[NameSpace.FavoriteOffersData].favoriteOffersStatus;
