import { TState } from '..';
import { NameSpace, RequestStatus } from '../../const';
import { TOffers } from '../../types/offers';

export const getNearByOffers = (state: Pick<TState, NameSpace.NearByOffersData>): TOffers =>
  state[NameSpace.NearByOffersData].nearByOffers;

export const getNearByOffersStatus = (state: Pick<TState, NameSpace.NearByOffersData>): RequestStatus =>
  state[NameSpace.NearByOffersData].nearByOffersStatus;

