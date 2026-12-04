import { NameSpace, RequestStatus } from '../../const';
import { getMockOffers } from '../../utils/mocks';
import { getCity, getOffers, getOffersStatus } from './offers-selectors';

describe('Offers selector', () => {
  const mockOffers = getMockOffers();

  const state = {
    [NameSpace.OffersData]: {
      city: 'Paris',
      offers: mockOffers,
      offersStatus: 'idle' as RequestStatus,
    },
  };

  it('should return city from state', () => {
    const { city } = state[NameSpace.OffersData];
    const result = getCity(state);
    expect(result).toBe(city);
  });

  it('should return offers from state', () => {
    const { offers } = state[NameSpace.OffersData];
    const result = getOffers(state);
    expect(result).toBe(offers);
  });

  it('should return offers status from state', () => {
    const { offersStatus } = state[NameSpace.OffersData];
    const result = getOffersStatus(state);
    expect(result).toBe(offersStatus);
  });
});
