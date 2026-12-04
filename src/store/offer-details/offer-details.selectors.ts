import { TState } from '..';
import { NameSpace, RequestStatus } from '../../const';
import { TOfferDetails } from '../../types/offerDetails';

export const getOfferDetails = (state: Pick<TState, NameSpace.OfferDetailsData>): TOfferDetails | null =>
  state[NameSpace.OfferDetailsData].offerDetails;

export const getOfferDetailsId = (state: Pick<TState, NameSpace.OfferDetailsData>): string | null =>
  state[NameSpace.OfferDetailsData].offerDetailsId;

export const getOfferDetailsStatus = (state: Pick<TState, NameSpace.OfferDetailsData>): RequestStatus =>
  state[NameSpace.OfferDetailsData].offerDetailsStatus;
