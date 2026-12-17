import { OfferDetailsSlice } from './offer-details';
import { NameSpace, RequestStatus } from '../../const';
import { getMockOfferDetails } from '../../utils/mocks';
import { getOfferDetails, getOfferDetailsId, getOfferDetailsStatus } from './offer-details.selectors';

describe('offer details selectors', () => {
  const mockOfferDetails = getMockOfferDetails();
  const state = {
    [NameSpace.OfferDetailsData]: {
      ...OfferDetailsSlice.getInitialState(),
      offerDetails: mockOfferDetails,
      offerDetailsStatus: 'idle' as RequestStatus,
      offerDetailsId: mockOfferDetails.id
    }
  };

  it('should return offer details from state', () => {
    const { offerDetails } = state[NameSpace.OfferDetailsData];
    const result = getOfferDetails(state);
    expect(result).toBe(offerDetails);
  });

  it('should return offer details status from state', () => {
    const { offerDetailsStatus } = state[NameSpace.OfferDetailsData];
    const result = getOfferDetailsStatus(state);
    expect(result).toBe(offerDetailsStatus);
  });

  it('should return offer details id from state', () => {
    const { offerDetailsId } = state[NameSpace.OfferDetailsData];
    const result = getOfferDetailsId(state);
    expect(result).toBe(offerDetailsId);
  });
});
