import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { AuthorizationStatus, NameSpace } from '../../const';
import { rootReducer } from '../../store/root-reducer';
import { UserProcessSlice } from '../../store/user-process/user-process';
import { getMockOffers } from '../../utils/mocks';
import Header from './header';

describe('Header', () => {
  afterEach(cleanup);

  function renderHeader(authorizationStatus: AuthorizationStatus, userEmail: string | null = null) {
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus, userEmail },
        [NameSpace.FavoriteOffersData]: {
          favoriteOffers: userEmail ? getMockOffers(2) : [],
          favoriteOffersStatus: 'success',
        },
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </Provider>
    );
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
});
