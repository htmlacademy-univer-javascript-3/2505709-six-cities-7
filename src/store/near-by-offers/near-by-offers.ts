import { createSlice } from '@reduxjs/toolkit';
import { TOffers } from '../../types/offers';
import { NameSpace, RequestStatus } from '../../const';
import { fetchNearbyOffers } from '../api-actions';

export type TNearByOffersSlice = {
  nearByOffers: TOffers;
  nearByOffersStatus: RequestStatus;
  nearByOffersRequestId: string | null;
};

const initialState: TNearByOffersSlice = {
  nearByOffers: [],
  nearByOffersStatus: RequestStatus.Idle,
  nearByOffersRequestId: null,
};

export const NearByOffersSlice = createSlice({
  name: NameSpace.NearByOffersData,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNearbyOffers.pending, (state, action) => {
        state.nearByOffersStatus = RequestStatus.Loading;
        state.nearByOffersRequestId = action.meta.requestId;
        state.nearByOffers = [];
      })
      .addCase(fetchNearbyOffers.fulfilled, (state, action) => {
        if (state.nearByOffersRequestId === action.meta.requestId) {
          state.nearByOffersStatus = RequestStatus.Success;
          state.nearByOffers = action.payload;
          state.nearByOffersRequestId = null;
        }
      })
      .addCase(fetchNearbyOffers.rejected, (state, action) => {
        if (state.nearByOffersRequestId === action.meta.requestId) {
          state.nearByOffersStatus = action.meta.aborted ? RequestStatus.Idle : RequestStatus.Error;
          state.nearByOffersRequestId = null;
        }
      });
  }
});

