import { FavoriteOffersSlice } from './favorite-offers';
import { NameSpace, RequestStatus } from '../../const';
import { getMockOffers } from '../../utils/mocks';
import { getFavoriteOffers, getFavoriteOffersStatus } from './favorite-offers-selectors';

describe('favorite offers selector', () => {
  const state = {
    [NameSpace.FavoriteOffersData]: {
      ...FavoriteOffersSlice.getInitialState(),
      favoriteOffers: getMockOffers(),
      favoriteOffersStatus: 'idle' as RequestStatus
    }
  };

  it('should return favorite offers from state', () => {
    const { favoriteOffers } = state[NameSpace.FavoriteOffersData];
    const result = getFavoriteOffers(state);
    expect(result).toBe(favoriteOffers);
  });

  it('should return favorite offers status from state', () => {
    const { favoriteOffersStatus } = state[NameSpace.FavoriteOffersData];
    const result = getFavoriteOffersStatus(state);
    expect(result).toBe(favoriteOffersStatus);
  });
});
