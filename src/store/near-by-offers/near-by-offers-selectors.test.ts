import { NearByOffersSlice } from './near-by-offers';
import { NameSpace, RequestStatus } from '../../const';
import { getMockOffers } from '../../utils/mocks';
import { getNearByOffers, getNearByOffersStatus } from './near-by-offers-selectors';

describe('Near by offers selector', () => {
  const state = {
    [NameSpace.NearByOffersData]: {
      ...NearByOffersSlice.getInitialState(),
      nearByOffers: getMockOffers(),
      nearByOffersStatus: 'idle' as RequestStatus
    }
  };

  it('should return near by offers from state', () => {
    const { nearByOffers } = state[NameSpace.NearByOffersData];
    const result = getNearByOffers(state);
    expect(result).toBe(nearByOffers);
  });

  it('should return near by offers status from state', () => {
    const { nearByOffersStatus } = state[NameSpace.NearByOffersData];
    const result = getNearByOffersStatus(state);
    expect(result).toBe(nearByOffersStatus);
  });
});
