import { cleanup, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus, NameSpace } from '../../../const';
import { UserProcessSlice } from '../../../store/user-process/user-process';
import { createTestStore, renderWithStore } from '../../../utils/test-utils';
import PrivateRoute from './private-route';

describe('PrivateRoute', () => {
  afterEach(cleanup);

  function renderPrivateRoute(authorizationStatus: AuthorizationStatus) {
    const { store } = createTestStore({
      [NameSpace.UserData]: { ...UserProcessSlice.getInitialState(), authorizationStatus },
    });

    renderWithStore(
      <Routes>
        <Route path="/favorites" element={<PrivateRoute><h1>My favorites</h1></PrivateRoute>} />
        <Route path="/login" element={<h1>Sign in</h1>} />
      </Routes>,
      store,
      '/favorites'
    );
  }

  it('should render protected content for an authorized user', () => {
    renderPrivateRoute(AuthorizationStatus.Auth);

    expect(screen.getByRole('heading', { name: 'My favorites' })).toBeVisible();
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])(
    'should redirect to sign-in when authorization is %s',
    async (authorizationStatus) => {
      renderPrivateRoute(authorizationStatus);

      expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible();
      expect(screen.queryByRole('heading', { name: 'My favorites' })).not.toBeInTheDocument();
    }
  );
});
