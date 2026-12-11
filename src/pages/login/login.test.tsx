import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { NameSpace } from '../../const';
import { createTestStore } from '../../utils/test-utils';
import Login from './login';

describe('Login page', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should render the sign-in form and allow navigation home through the logo', async () => {
    const user = userEvent.setup();
    const { store } = createTestStore();
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<h1>Home</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(screen.getByPlaceholderText('Email')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: '6 cities logo' })).not.toHaveClass('header__logo-link--active');

    await user.click(screen.getByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Home' })).toBeVisible();
  });

  it('should retain the randomly selected city across rerenders and set it before navigating home', async () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.72);
    const { store } = createTestStore();
    const user = userEvent.setup();
    const renderRoutes = () => (
      <Provider store={store}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<h1>Home</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    const { rerender } = render(renderRoutes());

    expect(screen.getByRole('link', { name: 'Hamburg' })).toBeVisible();
    random.mockReturnValue(0);
    rerender(renderRoutes());

    await user.click(screen.getByRole('link', { name: 'Hamburg' }));
    expect(screen.getByRole('heading', { name: 'Home' })).toBeVisible();
    expect(store.getState()[NameSpace.OffersData].city).toBe('Hamburg');
  });
});
