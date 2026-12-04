import { FavoriteOffersSlice } from '../../store/favorite-offers/favorite-offers';
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { APIRoute, AuthorizationStatus, NameSpace } from '../../const';
import { dropToken, getToken, saveToken } from '../../services/token';
import { UserProcessSlice } from '../../store/user-process/user-process';
import { createTestStore, makeOffer, renderWithStore } from '../../utils/test-utils';
import Header from './header';

describe('Header', () => {
  afterEach(() => {
    cleanup();
    dropToken();
  });

  function renderHeader(authorizationStatus: AuthorizationStatus, userEmail: string | null = null) {
    const { store, apiMock } = createTestStore({
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus, userEmail },
      [NameSpace.FavoriteOffersData]: {
        ...FavoriteOffersSlice.getInitialState(),
        favoriteOffers: userEmail ? [makeOffer(), makeOffer({ id: 'second-offer' })] : [],
        favoriteOffersStatus: 'success',
      },
    });

    renderWithStore(
      <>
        <Header />
        <Routes>
          <Route path="/" element={<h1>Home page</h1>} />
          <Route path="/login" element={<h1>Sign-in page</h1>} />
          <Route path="/favorites" element={<h1>Favorites page</h1>} />
        </Routes>
      </>, store
    );

    return apiMock;
  }

  it('should show a home link and a sign-in link for guests', () => {
    renderHeader(AuthorizationStatus.NoAuth);

    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('should show the user email and favorites count in the profile link', () => {
    const userEmail = 'traveler@example.com';
    renderHeader(AuthorizationStatus.Auth, userEmail);

    const profileLink = screen.getByRole('link', { name: /traveler@example\.com/ });
    expect(profileLink).toHaveAttribute('href', '/favorites');
    expect(within(profileLink).getByText(userEmail)).toBeVisible();
    expect(within(profileLink).getByText('2')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
  });

  it('should navigate to sign-in and back home through the logo', async () => {
    const user = userEvent.setup();
    renderHeader(AuthorizationStatus.NoAuth);

    await user.click(screen.getByRole('link', { name: 'Sign in' }));
    expect(screen.getByRole('heading', { name: 'Sign-in page' })).toBeVisible();

    await user.click(screen.getByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Home page' })).toBeVisible();
  });

  it('should navigate to favorites and switch to the guest menu after signing out', async () => {
    const user = userEvent.setup();
    saveToken('test-token');
    const apiMock = renderHeader(AuthorizationStatus.Auth, 'traveler@example.com');
    apiMock.onDelete(APIRoute.Logout).reply(204);

    await user.click(screen.getByRole('link', { name: /traveler@example\.com/ }));
    expect(screen.getByRole('heading', { name: 'Favorites page' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    expect(apiMock.history.delete.map(({ url }) => url)).toEqual([APIRoute.Logout]);
    expect(getToken()).toBe('');
  });
});
