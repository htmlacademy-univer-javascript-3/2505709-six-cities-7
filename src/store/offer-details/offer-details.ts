import { createSlice } from '@reduxjs/toolkit';
import { NameSpace, RequestStatus } from '../../const';
import { fetchOfferDetails } from '../api-actions';
import type { OfferLoadError, TOfferDetails } from '../../types/offer-details';


export type TOfferDetailsSlice = {
  offerDetails: TOfferDetails | null;
  offerDetailsStatus: RequestStatus;
  offerDetailsId: string | null;
  offerDetailsRequestId: string | null;
  offerDetailsError: OfferLoadError | null;
}
const initialState: TOfferDetailsSlice = {
  offerDetails: null,
  offerDetailsStatus: RequestStatus.Idle,
  offerDetailsId: null,
  offerDetailsRequestId: null,
  offerDetailsError: null,
};

export const OfferDetailsSlice = createSlice({
  name: NameSpace.OfferDetailsData,
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchOfferDetails.pending, (state, action) => {
        state.offerDetailsStatus = RequestStatus.Loading;
        state.offerDetailsId = action.meta.arg;
        state.offerDetailsRequestId = action.meta.requestId;
        state.offerDetails = null;
        state.offerDetailsError = null;
      })
      .addCase(fetchOfferDetails.fulfilled, (state, action) => {
        if (state.offerDetailsRequestId === action.meta.requestId) {
          state.offerDetailsStatus = RequestStatus.Success;
          state.offerDetails = action.payload;
          state.offerDetailsRequestId = null;
        }
      })
      .addCase(fetchOfferDetails.rejected, (state, action) => {
        if (state.offerDetailsRequestId === action.meta.requestId) {
          state.offerDetailsStatus = action.meta.aborted ? RequestStatus.Idle : RequestStatus.Error;
          state.offerDetailsError = action.payload ?? null;
          state.offerDetailsRequestId = null;
        }
      });
  }
});
