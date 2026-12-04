import { combineReducers } from '@reduxjs/toolkit';
import { NameSpace } from '../const';
import { AppErrorSlice } from './app-error/app-error';
import { CommentsSlice } from './comments/comments';
import { NearByOffersSlice } from './near-by-offers/near-by-offers';
import { OffersSlice } from './offers/offers';
import { OfferDetailsSlice } from './offer-details/offer-details';
import { UserProcessSlice } from './user-process/user-process';
import { FavoriteOffersSlice } from './favorite-offers/favorite-offers';

export const rootReducer = combineReducers({
  [NameSpace.AppErrorData]: AppErrorSlice.reducer,
  [NameSpace.CommentsData]: CommentsSlice.reducer,
  [NameSpace.NearByOffersData]: NearByOffersSlice.reducer,
  [NameSpace.OfferDetailsData]: OfferDetailsSlice.reducer,
  [NameSpace.OffersData]: OffersSlice.reducer,
  [NameSpace.UserData]: UserProcessSlice.reducer,
  [NameSpace.FavoriteOffersData]: FavoriteOffersSlice.reducer
});
