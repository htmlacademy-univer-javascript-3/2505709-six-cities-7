import { RequestStatus } from '../../const';
import { getMockOffers } from '../../utils/mocks';
import { fetchNearbyOffers } from '../api-actions';
import { NearByOffersSlice } from './near-by-offers';

describe('near by offers slice', () => {
  it('should return initial state with empty action', () => {
    const emptyAction = { type: '' };
    const initialState = {
      ...NearByOffersSlice.getInitialState(),
      nearByOffers: getMockOffers(),
      nearByOffersStatus: 'success' as RequestStatus,
    };

    const result = NearByOffersSlice.reducer(initialState, emptyAction);

    expect(result).toEqual(initialState);
  });

  it('should return default state with undefined state and empty action', () => {
    const emptyAction = { type: '' };
    const defaultState = {
      nearByOffers: [],
      nearByOffersStatus: 'idle' as RequestStatus,
      nearByOffersRequestId: null,
    };

    const result = NearByOffersSlice.reducer(undefined, emptyAction);

    expect(result).toEqual(defaultState);
  });

  it('should set nearByOffersStatus to \'loading\' and nearByOffers to \'[]\' when fetchNearbyOffers.pending', () => {
    const expectedState = {
      nearByOffers: [],
      nearByOffersStatus: 'loading' as RequestStatus,
      nearByOffersRequestId: 'request',
    };

    const result = NearByOffersSlice.reducer(undefined, fetchNearbyOffers.pending('request', 'offer'));

    expect(result).toEqual(expectedState);
  });

  it('should set nearByOffersStatus to \'success\' and nearByOffers to payload when fetchNearbyOffers.fulfilled', () => {
    const expectedOffers = getMockOffers();
    const expectedState = {
      nearByOffers: expectedOffers,
      nearByOffersStatus: 'success' as RequestStatus,
      nearByOffersRequestId: null,
    };

    const result = NearByOffersSlice.reducer(
      NearByOffersSlice.reducer(undefined, fetchNearbyOffers.pending('request', 'offer')),
      fetchNearbyOffers.fulfilled(expectedOffers, 'request', 'offer')
    );

    expect(result).toEqual(expectedState);
  });

  it('should set nearByOffersStatus to \'error\' and nearByOffers to \'[]\' when fetchNearbyOffers.rejected', () => {
    const expectedState = {
      nearByOffers: [],
      nearByOffersStatus: 'error' as RequestStatus,
      nearByOffersRequestId: null,
    };

    const loading = NearByOffersSlice.reducer(undefined, fetchNearbyOffers.pending('request', 'offer'));
    const result = NearByOffersSlice.reducer(loading, fetchNearbyOffers.rejected(new Error('offline'), 'request', 'offer'));

    expect(result).toEqual(expectedState);
  });
});
