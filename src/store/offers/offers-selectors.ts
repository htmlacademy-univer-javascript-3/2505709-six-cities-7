import { TState } from '..';
import { NameSpace, RequestStatus } from '../../const';
import { TOffers } from '../../types/offers';

export const getCity = (state: Pick<TState, NameSpace.OffersData>): string =>
  state[NameSpace.OffersData].city;

export const getOffers = (state: Pick<TState, NameSpace.OffersData>): TOffers =>
  state[NameSpace.OffersData].offers;

export const getOffersStatus = (state: Pick<TState, NameSpace.OffersData>): RequestStatus =>
  state[NameSpace.OffersData].offersStatus;
