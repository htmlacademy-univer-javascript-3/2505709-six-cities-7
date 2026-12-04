import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { AuthorizationStatus, NameSpace, RequestStatus } from '../const';
import { FavoriteOffersSlice } from '../store/favorite-offers/favorite-offers';
import { OffersSlice } from '../store/offers/offers';
import { rootReducer } from '../store/root-reducer';
import { UserProcessSlice } from '../store/user-process/user-process';
import App from './app';

vi.mock('../hooks/use-fetch-offers/use-fetch-offers', () => ({ default: vi.fn() }));
vi.mock('../hooks/use-check-auth/use-check-auth', () => ({ default: vi.fn() }));
vi.mock('../components/offer-content/offer-content', () => ({
  default: ({ id }: { id: string }) => <h1>Offer {id}</h1>,
}));

type AppState = {
  authorizationStatus?: AuthorizationStatus;
  offersStatus?: RequestStatus;
  checkAuthStatus?: RequestStatus;
};

function renderApp(path: string, {
  authorizationStatus = AuthorizationStatus.NoAuth,
  offersStatus = 'success',
  checkAuthStatus = 'idle',
}: AppState = {}) {
  window.history.replaceState(null, '', path);
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      [NameSpace.OffersData]: { ...OffersSlice.getInitialState(), offersStatus },
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus, checkAuthStatus },
      [NameSpace.FavoriteOffersData]: {
        ...FavoriteOffersSlice.getInitialState(),
        favoriteOffersStatus: RequestStatus.Success,
        hasLoadedFavorites: true,
      },
    },
  });

  return render(
    <Provider store={store}>
      <App />
    </Provider>
  );
}

describe('App routing', () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, '', '/');
  });

  it('should render the home page at / for a guest', () => {
    renderApp('/');

    expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Paris' })).toBeVisible();
  });

  it('should render the sign-in page at /login for a guest', () => {
    renderApp('/login');

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(window.location.pathname).toBe('/login');
  });

  it('should redirect a signed-in user from /login to /', async () => {
    renderApp('/login', { authorizationStatus: AuthorizationStatus.Auth });

    expect(await screen.findByRole('heading', { name: 'Cities' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('should render /favorites for a signed-in user', () => {
    renderApp('/favorites', { authorizationStatus: AuthorizationStatus.Auth });

    expect(screen.getByText('Nothing yet saved.')).toBeVisible();
    expect(window.location.pathname).toBe('/favorites');
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])(
    'should redirect from /favorites to /login when authorization is %s',
    async (authorizationStatus) => {
      renderApp('/favorites', {
        authorizationStatus,
        checkAuthStatus: authorizationStatus === AuthorizationStatus.Unknown ? 'error' : 'idle',
      });

      expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible();
      expect(window.location.pathname).toBe('/login');
    }
  );

  it.each([
    { path: '/Offer/canal-studio', id: 'canal-studio', authorizationStatus: AuthorizationStatus.Auth },
    { path: '/offer/park-apartment', id: 'park-apartment', authorizationStatus: AuthorizationStatus.NoAuth },
  ])('should render $path and pass the offer id to its content', ({ path, id, authorizationStatus }) => {
    renderApp(path, { authorizationStatus });

    expect(screen.getByRole('heading', { name: `Offer ${id}` })).toBeVisible();
    expect(window.location.pathname).toBe(path);
  });

  it.each(['/unknown-page', '/Offer'])('should render 404 at %s with a link to the home page', (path) => {
    renderApp(path);

    expect(screen.getByRole('heading', { name: 'Страница не найдена' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'На главную' })).toHaveAttribute('href', '/');
    expect(window.location.pathname).toBe(path);
  });

  it('should render the loading screen while authorization is unknown', () => {
    const { container } = renderApp('/login', { authorizationStatus: AuthorizationStatus.Unknown });

    expect(container.querySelector('.spinner')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Sign in' })).not.toBeInTheDocument();
  });

  it('should render the loading screen while offers are loading', () => {
    const { container } = renderApp('/', { offersStatus: 'loading' });

    expect(container.querySelector('.spinner')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Cities' })).not.toBeInTheDocument();
  });
});
