import { RequestStatus, DEFAULT_CITY } from '../../const';
import { getMockOffers } from '../../utils/mocks';
import { fetchOffers, logoutAction } from '../api-actions';
import { OffersSlice, changeCity } from './offers';

describe('offers slice', () => {
  it('should return initial state with empty action', () => {
    const emptyAction = { type: '' };
    const initialState = {
      city: 'Paris',
      offers: getMockOffers(),
      offersStatus: 'success' as RequestStatus,
    };

    const result = OffersSlice.reducer(initialState, emptyAction);

    expect(result).toEqual(initialState);
  });

  it('should return default state with undefined state and empty action', () => {
    const emptyAction = { type: '' };
    const defaultState = {
      city: DEFAULT_CITY,
      offers: [],
      offersStatus: 'idle' as RequestStatus,
    };

    const result = OffersSlice.reducer(undefined, emptyAction);

    expect(result).toEqual(defaultState);
  });

  it('should change city when changeCity action dispatched', () => {
    const expectedCity = 'Amsterdam';
    const initialState = {
      city: DEFAULT_CITY,
      offers: getMockOffers(),
      offersStatus: 'success' as RequestStatus,
    };

    const result = OffersSlice.reducer(initialState, changeCity(expectedCity));

    expect(result.city).toBe(expectedCity);
  });

  it('should set offersStatus to \'loading\' when fetchOffers.pending', () => {
    const expectedState = {
      city: DEFAULT_CITY,
      offers: [],
      offersStatus: 'loading' as RequestStatus,
    };

    const result = OffersSlice.reducer(undefined, fetchOffers.pending);

    expect(result).toEqual(expectedState);
  });

  it('should set offersStatus to \'success\' and offers to payload when fetchOffers.fulfilled', () => {
    const expectedOffers = getMockOffers();
    const expectedState = {
      city: DEFAULT_CITY,
      offers: expectedOffers,
      offersStatus: 'success' as RequestStatus,
    };

    const result = OffersSlice.reducer(
      undefined,
      fetchOffers.fulfilled(expectedOffers, '', undefined)
    );

    expect(result).toEqual(expectedState);
  });

  it('should set offersStatus to \'error\' and offers to \'[]\' when fetchOffers.rejected', () => {
    const expectedState = {
      city: DEFAULT_CITY,
      offers: [],
      offersStatus: 'error' as RequestStatus,
    };

    const result = OffersSlice.reducer(undefined, fetchOffers.rejected);

    expect(result).toEqual(expectedState);
  });

  it('should reset offersStatus to \'idle\' and offers to \'[]\' when logoutAction.fulfilled', () => {
    const initialState = {
      city: 'Paris',
      offers: getMockOffers(),
      offersStatus: 'success' as RequestStatus,
    };
    const expectedState = {
      city: 'Paris',
      offers: [],
      offersStatus: 'idle' as RequestStatus,
    };

    const result = OffersSlice.reducer(
      initialState,
      logoutAction.fulfilled(undefined, '', undefined)
    );

    expect(result).toEqual(expectedState);
  });
});
