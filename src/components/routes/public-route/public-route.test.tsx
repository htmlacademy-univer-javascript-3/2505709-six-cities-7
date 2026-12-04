import { cleanup, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus, NameSpace } from '../../../const';
import { UserProcessSlice } from '../../../store/user-process/user-process';
import { createTestStore, renderWithStore } from '../../../utils/test-utils';
import PublicRoute from './public-route';

describe('PublicRoute', () => {
  afterEach(cleanup);

  function renderPublicRoute(authorizationStatus: AuthorizationStatus) {
    const { store } = createTestStore({
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus },
    });

    renderWithStore(
      <Routes>
        <Route path="/login" element={<PublicRoute><h1>Sign in</h1></PublicRoute>} />
        <Route path="/" element={<h1>Home</h1>} />
      </Routes>,
      store,
      '/login'
    );
  }

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])(
    'should allow sign-in when authorization is %s',
    (authorizationStatus) => {
      renderPublicRoute(authorizationStatus);

      expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    }
  );

  it('should redirect an authorized user to the home page', async () => {
    renderPublicRoute(AuthorizationStatus.Auth);

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Sign in' })).not.toBeInTheDocument();
  });
});
