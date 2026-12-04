import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { APIRoute, AuthorizationStatus, NameSpace } from '../../const';
import { UserProcessSlice } from '../../store/user-process/user-process';
import { TOfferDetails } from '../../types/offerDetails';
import { TOffers } from '../../types/offers';
import { createTestStore, makeOffer, renderWithStore } from '../../utils/test-utils';
import NotFound from '../not-found/not-found';
import Offer from './offer';

vi.mock('../../components/map/map', () => ({ default: () => <div data-testid="offer-map" /> }));

describe('Offer page and content', () => {
  afterEach(cleanup);

  const offer: TOfferDetails = {
    ...makeOffer({ isPremium: true }),
    description: 'A quiet studio by the canal.',
    bedrooms: 2,
    goods: ['Wi-Fi', 'Kitchen'],
    host: { name: 'Nina', avatarUrl: '/img/nina.jpg', isPro: true },
    images: ['/img/studio-1.jpg', '/img/studio-2.jpg'],
    maxAdults: 3,
  };
  const nearbyOffer = makeOffer({ id: 'park-apartment', title: 'Park apartment' });
  const review = {
    id: 'review-1',
    date: '2026-12-01',
    user: { name: 'Alex', avatarUrl: '/img/alex.jpg', isPro: false },
    comment: 'Lovely neighborhood.',
    rating: 5,
  };

  function mockOfferRequests(
    apiMock: ReturnType<typeof createTestStore>['apiMock'],
    id: string,
    details: TOfferDetails | null,
    nearby: TOffers = []
  ) {
    apiMock.onGet(`${APIRoute.Offers}/${id}`).reply(details ? 200 : 404, details);
    apiMock.onGet(`${APIRoute.Offers}/${id}/nearby`).reply(200, nearby);
    apiMock.onGet(`${APIRoute.Comments}/${id}`).reply(200, [review]);
  }

  function renderOfferPage(details: TOfferDetails | null, {
    authorizationStatus = AuthorizationStatus.NoAuth,
    nearby = [],
  }: { authorizationStatus?: AuthorizationStatus; nearby?: TOffers } = {}) {
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus },
      [NameSpace.FavoriteOffersData]: {
        favoriteOffers: authorizationStatus === AuthorizationStatus.Auth ? [offer] : [],
        favoriteOffersStatus: 'success',
      },
    });
    mockOfferRequests(apiMock, offer.id, details, nearby);

    const view = renderWithStore(
      <Routes>
        <Route path="/Offer/:id" element={<Offer />} />
        <Route path="/login" element={<h1>Sign in</h1>} />
        <Route path="*" element={<NotFound />} />
      </Routes>, store, `/offer/${offer.id}`
    );

    return { ...view, apiMock };
  }

  it('should load the offer, show its details and load another id when a nearby offer is opened', async () => {
    const user = userEvent.setup();
    const { container, apiMock } = renderOfferPage(offer, { nearby: [nearbyOffer] });
    const nextOffer = { ...offer, ...nearbyOffer, description: 'An apartment next to the park.' };
    mockOfferRequests(apiMock, nextOffer.id, nextOffer);

    expect(container.querySelector('.spinner')).toBeVisible();
    expect(await screen.findByRole('heading', { name: offer.title })).toBeVisible();
    expect(screen.getAllByRole('img', { name: 'Photo studio' }).map((image) => image.getAttribute('src')))
      .toEqual(offer.images);
    expect(screen.getByText('Premium')).toBeVisible();
    expect(screen.getByText('Wi-Fi')).toBeVisible();
    expect(screen.getByText('2 Bedrooms')).toBeVisible();
    expect(screen.getByText('Max 3 adults')).toBeVisible();
    expect(screen.getByText('Nina')).toBeVisible();
    expect(screen.getByText('Pro')).toBeVisible();
    expect(screen.getByText(offer.description)).toBeVisible();
    expect(await screen.findByText(review.comment)).toBeVisible();
    expect(screen.queryByRole('textbox', { name: 'Your review' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: nearbyOffer.title }));

    expect(await screen.findByRole('heading', { level: 1, name: nextOffer.title })).toBeVisible();
    expect(screen.getByText(nextOffer.description)).toBeVisible();
    expect(apiMock.history.get.map(({ url }) => url)).toEqual([
      `${APIRoute.Offers}/${offer.id}`,
      `${APIRoute.Offers}/${offer.id}/nearby`,
      `${APIRoute.Comments}/${offer.id}`,
      `${APIRoute.Offers}/${nextOffer.id}`,
      `${APIRoute.Offers}/${nextOffer.id}/nearby`,
      `${APIRoute.Comments}/${nextOffer.id}`,
    ]);
  });

  it('should show the 404 page when the offer request fails', async () => {
    renderOfferPage(null);

    expect(await screen.findByRole('heading', { name: 'Страница не найдена' })).toBeVisible();
  });

  it('should open the sign-in page when a guest clicks the offer bookmark', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderOfferPage(offer);

    await user.click(await screen.findByRole('button', { name: 'To bookmarks' }));

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(apiMock.history.post).toHaveLength(0);
  });

  it('should expose the review form and update the bookmark after a signed-in user removes it', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderOfferPage(offer, { authorizationStatus: AuthorizationStatus.Auth, nearby: [nearbyOffer] });
    const endpoint = `${APIRoute.Favorite}/${offer.id}/0`;
    apiMock.onPost(endpoint).reply(200, { ...offer, isFavorite: false });
    apiMock.onGet(APIRoute.Favorite).reply(200, []);

    expect(await screen.findByRole('textbox', { name: 'Your review' })).toBeVisible();
    const bookmark = screen.getByRole('button', { name: 'In bookmarks' });
    await user.click(bookmark);

    await waitFor(() => expect(bookmark).toHaveAccessibleName('To bookmarks'));
    expect(apiMock.history.post.map(({ url }) => url)).toEqual([endpoint]);
  });
});
