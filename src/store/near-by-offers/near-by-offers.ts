import { createSlice } from '@reduxjs/toolkit';
import { TOffers } from '../../types/offers';
import { NameSpace, RequestStatus } from '../../const';
import { fetchNearbyOffers } from '../api-actions';

export type TNearByOffersSlice = {
  nearByOffers: TOffers;
  nearByOffersStatus: RequestStatus;
};

const initialState: TNearByOffersSlice = {
  nearByOffers: [],
  nearByOffersStatus: 'idle',
};

export const NearByOffersSlice = createSlice({
  name: NameSpace.NearByOffersData,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNearbyOffers.pending, (state) => {
        state.nearByOffersStatus = 'loading';
        state.nearByOffers = [];
      })
      .addCase(fetchNearbyOffers.fulfilled, (state, action) => {
        state.nearByOffersStatus = 'success';
        state.nearByOffers = action.payload;
      })
      .addCase(fetchNearbyOffers.rejected, (state) => {
        state.nearByOffersStatus = 'error';
        state.nearByOffers = [];
      });
  }
});

