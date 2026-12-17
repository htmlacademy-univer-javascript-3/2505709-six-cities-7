import { RequestStatus } from '../../const';
import { getMockOfferDetails } from '../../utils/mocks';
import { fetchOfferDetails } from '../api-actions';
import { OfferDetailsSlice } from './offer-details';

describe('offer details slice', () => {
  it('should return initial state with empty action', () => {
    const emptyAction = { type: '' };
    const initialState = {
      ...OfferDetailsSlice.getInitialState(),
      offerDetails: getMockOfferDetails(),
      offerDetailsStatus: 'success' as RequestStatus,
      offerDetailsId: '1',
    };

    const result = OfferDetailsSlice.reducer(initialState, emptyAction);

    expect(result).toEqual(initialState);
  });

  it('should return default state with undefined state and empty action', () => {
    const emptyAction = { type: '' };
    const defaultState = {
      offerDetails: null,
      offerDetailsStatus: 'idle' as RequestStatus,
      offerDetailsId: null,
      offerDetailsRequestId: null,
      offerDetailsError: null,
    };

    const result = OfferDetailsSlice.reducer(undefined, emptyAction);

    expect(result).toEqual(defaultState);
  });

  it('should set offerDetailsStatus to \'loading\', offerDetailsId to arg and offerDetails to null when fetchOfferDetails.pending', () => {
    const expectedId = '1';
    const expectedState = {
      offerDetails: null,
      offerDetailsStatus: 'loading' as RequestStatus,
      offerDetailsId: expectedId,
      offerDetailsRequestId: '',
      offerDetailsError: null,
    };

    const result = OfferDetailsSlice.reducer(
      undefined,
      fetchOfferDetails.pending('', expectedId)
    );

    expect(result).toEqual(expectedState);
  });

  it('should set offerDetailsStatus to \'success\' and offerDetails to payload when fetchOfferDetails.fulfilled', () => {
    const expectedOfferDetails = getMockOfferDetails();
    const expectedState = {
      offerDetails: expectedOfferDetails,
      offerDetailsStatus: 'success' as RequestStatus,
      offerDetailsId: expectedOfferDetails.id,
      offerDetailsRequestId: null,
      offerDetailsError: null,
    };

    const result = OfferDetailsSlice.reducer(
      OfferDetailsSlice.reducer(undefined, fetchOfferDetails.pending('', expectedOfferDetails.id)),
      fetchOfferDetails.fulfilled(expectedOfferDetails, '', expectedOfferDetails.id)
    );

    expect(result).toEqual(expectedState);
  });

  it('should set offerDetailsStatus to \'error\' and offerDetails to null when fetchOfferDetails.rejected', () => {
    const expectedState = {
      offerDetails: null,
      offerDetailsStatus: 'error' as RequestStatus,
      offerDetailsId: '1',
      offerDetailsRequestId: null,
      offerDetailsError: null,
    };

    const result = OfferDetailsSlice.reducer(
      OfferDetailsSlice.reducer(undefined, fetchOfferDetails.pending('', '1')),
      fetchOfferDetails.rejected(null, '', '1')
    );

    expect(result).toEqual(expectedState);
  });
});
