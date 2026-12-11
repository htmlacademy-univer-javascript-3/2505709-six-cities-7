import { FavoriteOffersSlice } from '../../store/favorite-offers/favorite-offers';
import { act, cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import leaflet from 'leaflet';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { APIRoute, AuthorizationStatus, NameSpace } from '../../const';
import { UserProcessSlice } from '../../store/user-process/user-process';
import type { TOfferDetails, TOffers } from '../../types';
import { createDeferred, createTestStore, makeOffer, renderWithStore } from '../../utils/test-utils';
import NotFound from '../not-found/not-found';
import Offer from './offer';

describe('Offer page and content', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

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

  function CurrentPath() {
    const { pathname } = useLocation();
    return <output aria-label="Current path">{pathname}</output>;
  }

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
        ...FavoriteOffersSlice.getInitialState(),
        favoriteOffers: authorizationStatus === AuthorizationStatus.Auth ? [offer] : [],
        favoriteOffersStatus: 'success',
      },
    });
    mockOfferRequests(apiMock, offer.id, details, nearby);

    const view = renderWithStore(
      <>
        <CurrentPath />
        <Routes>
          <Route path="/offer/:id" element={<Offer />} />
          <Route path="/login" element={<h1>Sign in</h1>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </>, store, `/offer/${offer.id}`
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

  it('should show just the active marker at the current offer when there are no nearby offers', async () => {
    const marker = vi.spyOn(leaflet, 'marker');
    const location = { latitude: 48.877, longitude: 2.364, zoom: 13 };
    const { container } = renderOfferPage({ ...offer, location });

    await waitFor(() => expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(1));
    expect(marker).toHaveBeenCalledWith([location.latitude, location.longitude], expect.anything());
    expect(container.querySelector('.leaflet-marker-icon')).toHaveAttribute('src', 'img/pin-active.svg');
    expect(screen.queryByRole('heading', { name: 'Other places in the neighbourhood' })).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('should keep the current marker active when hovering over the first three nearby offers', async () => {
    const user = userEvent.setup();
    const nearby = Array.from({ length: 4 }, (_, index) => makeOffer({
      id: `nearby-${index}`,
      title: `Nearby place ${index}`,
      location: { ...offer.location, latitude: offer.location.latitude + (index + 1) * 0.001 },
    }));
    const { container } = renderOfferPage(offer, { nearby });
    const cards = await screen.findAllByRole('article');
    const getMarkerIcons = () => Array.from(container.querySelectorAll('.leaflet-marker-icon'), (icon) => icon.getAttribute('src'));
    const expectedIcons = ['img/pin-active.svg', 'img/pin.svg', 'img/pin.svg', 'img/pin.svg'];

    expect(cards).toHaveLength(3);
    expect(screen.queryByText(nearby[3].title)).not.toBeInTheDocument();
    expect(getMarkerIcons()).toEqual(expectedIcons);
    await user.hover(cards[0]);
    expect(getMarkerIcons()).toEqual(expectedIcons);
  });

  it('should show the 404 page in place when the requested offer does not exist', async () => {
    renderOfferPage(null);

    expect(await screen.findByRole('heading', { name: 'Страница не найдена' })).toBeVisible();
    expect(screen.getByLabelText('Current path')).toHaveTextContent(`/offer/${offer.id}`);
  });

  it('should retry a temporary failure without treating it as a 404', async () => {
    const user = userEvent.setup();
    const endpoint = `${APIRoute.Offers}/${offer.id}`;
    const { store, apiMock } = createTestStore();
    apiMock.onGet(endpoint).replyOnce(503, { message: 'Please retry in a moment' });
    mockOfferRequests(apiMock, offer.id, offer);
    renderWithStore(<Routes><Route path="/offer/:id" element={<Offer />} /></Routes>, store, `/offer/${offer.id}`);

    expect(await screen.findByRole('heading', { name: 'Could not load this offer' })).toBeVisible();
    expect(screen.getByText('Please retry in a moment')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: offer.title })).toBeVisible();
  });

  it('should show six photos, the original average and rounded stars, with singular text and a non-Pro host', async () => {
    const images = Array.from({ length: 7 }, (_value, index) => `/img/photo-${index + 1}.jpg`);
    const { container } = renderOfferPage({
      ...offer,
      images,
      rating: 4.5,
      bedrooms: 1,
      maxAdults: 1,
      host: { ...offer.host, isPro: false },
    });

    expect(await screen.findByRole('heading', { name: offer.title })).toBeVisible();
    expect(screen.getAllByRole('img', { name: 'Photo studio' }).map((image) => image.getAttribute('src')))
      .toEqual(images.slice(0, 6));
    expect(screen.getByText('4.5')).toBeVisible();
    expect(container.querySelector('.offer__stars span')).toHaveStyle({ width: '100%' });
    expect(screen.getByText('1 Bedroom')).toBeVisible();
    expect(screen.getByText('Max 1 adult')).toBeVisible();
    expect(screen.getByRole('img', { name: 'Host avatar' }).parentElement).not.toHaveClass('offer__avatar-wrapper--pro');
    expect(screen.queryByText('Pro')).not.toBeInTheDocument();
  });

  it('should keep the new offer, reviews and nearby cards when the previous responses arrive late', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    const oldDetails = createDeferred<[number, TOfferDetails]>();
    const oldNearby = createDeferred<[number, TOffers]>();
    const oldComments = createDeferred<[number, typeof review[]]>();
    const nextOffer = { ...offer, ...nearbyOffer };
    const nextNearby = makeOffer({ id: 'new-nearby', title: 'New nearby place' });
    apiMock.onGet(`${APIRoute.Offers}/${offer.id}`).reply(() => oldDetails.promise);
    apiMock.onGet(`${APIRoute.Offers}/${offer.id}/nearby`).reply(() => oldNearby.promise);
    apiMock.onGet(`${APIRoute.Comments}/${offer.id}`).reply(() => oldComments.promise);
    mockOfferRequests(apiMock, nextOffer.id, nextOffer, [nextNearby]);

    renderWithStore(
      <>
        <Link to={`/offer/${nextOffer.id}`}>Open next offer</Link>
        <Routes><Route path="/offer/:id" element={<Offer />} /></Routes>
      </>, store, `/offer/${offer.id}`
    );
    await waitFor(() => expect(apiMock.history.get).toHaveLength(3));
    await user.click(screen.getByRole('link', { name: 'Open next offer' }));
    expect(await screen.findByRole('heading', { level: 1, name: nextOffer.title })).toBeVisible();

    await act(async () => {
      oldDetails.resolve([200, offer]);
      oldNearby.resolve([200, [makeOffer({ id: 'old-nearby', title: 'Old nearby place' })]]);
      oldComments.resolve([200, [{ ...review, comment: 'Old offer review' }]]);
      await Promise.all([oldDetails.promise, oldNearby.promise, oldComments.promise]);
    });

    expect(await screen.findByText(review.comment)).toBeVisible();
    expect(screen.getByRole('link', { name: nextNearby.title })).toBeVisible();
    expect(screen.queryByText(offer.title)).not.toBeInTheDocument();
    expect(screen.queryByText('Old nearby place')).not.toBeInTheDocument();
    expect(screen.queryByText('Old offer review')).not.toBeInTheDocument();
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
