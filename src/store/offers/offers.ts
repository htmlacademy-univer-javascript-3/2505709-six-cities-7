import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DEFAULT_CITY, NameSpace, RequestStatus } from '../../const';
import { TOffers } from '../../types/offers';
import { fetchOffers, logoutAction } from '../api-actions';


export type TOffersSlice = {
  city: string;
  offers: TOffers;
  offersStatus: RequestStatus;
};
const initialState: TOffersSlice = {
  city: DEFAULT_CITY,
  offers: [],
  offersStatus: RequestStatus.Idle
};


export const OffersSlice = createSlice({
  name: NameSpace.OffersData,
  initialState,
  reducers: {
    changeCity: (state, action: PayloadAction<string>) => {
      state.city = action.payload;
    }
  },
  extraReducers(builder) {
    builder
      .addCase(fetchOffers.pending, (state) => {
        state.offersStatus = RequestStatus.Loading;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        state.offersStatus = RequestStatus.Success;
        state.offers = action.payload;
      })
      .addCase(fetchOffers.rejected, (state) => {
        state.offersStatus = RequestStatus.Error;
        state.offers = [];
      })
      .addCase(logoutAction.fulfilled, (state) => {
        state.offersStatus = RequestStatus.Idle;
        state.offers = [];
      });
  },
});

export const changeCity = OffersSlice.actions.changeCity;

