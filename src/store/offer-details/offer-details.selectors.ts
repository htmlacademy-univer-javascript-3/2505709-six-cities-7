import { NameSpace, type RequestStatus } from '../../const';
import type { OfferLoadError, TOfferDetails } from '../../types/offer-details';
import type { TOfferDetailsSlice } from './offer-details';

type OfferDetailsState = Record<NameSpace.OfferDetailsData, TOfferDetailsSlice>;

export const getOfferDetails = (state: OfferDetailsState): TOfferDetails | null =>
  state[NameSpace.OfferDetailsData].offerDetails;

export const getOfferDetailsId = (state: OfferDetailsState): string | null =>
  state[NameSpace.OfferDetailsData].offerDetailsId;

export const getOfferDetailsStatus = (state: OfferDetailsState): RequestStatus =>
  state[NameSpace.OfferDetailsData].offerDetailsStatus;

export const getOfferDetailsError = (state: OfferDetailsState): OfferLoadError | null =>
  state[NameSpace.OfferDetailsData].offerDetailsError;
