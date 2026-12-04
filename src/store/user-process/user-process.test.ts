import { AuthorizationStatus, RequestStatus } from '../../const';
import { checkAuthAction, loginAction, logoutAction } from '../api-actions';
import { UserProcessSlice } from './user-process';

describe('user process slice', () => {
  it('should return initial state with empty action', () => {
    const emptyAction = { type: '' };
    const initialState = {
      authorizationStatus: AuthorizationStatus.Auth,
      userEmail: 'test@example.com',
      checkAuthStatus: 'success' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(initialState, emptyAction);

    expect(result).toEqual(initialState);
  });

  it('should return default state with undefined state and empty action', () => {
    const emptyAction = { type: '' };
    const defaultState = {
      authorizationStatus: AuthorizationStatus.Unknown,
      userEmail: null,
      checkAuthStatus: 'idle' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(undefined, emptyAction);

    expect(result).toEqual(defaultState);
  });

  it('should set authorizationStatus to Auth and userEmail to payload when checkAuthAction.fulfilled', () => {
    const expectedEmail = 'test@example.com';
    const expectedState = {
      authorizationStatus: AuthorizationStatus.Auth,
      userEmail: expectedEmail,
      checkAuthStatus: 'idle' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(
      undefined,
      checkAuthAction.fulfilled(expectedEmail, '', undefined)
    );

    expect(result).toEqual(expectedState);
  });

  it('should set authorizationStatus to NoAuth when checkAuthAction.rejected with payload 401', () => {
    const initialState = {
      authorizationStatus: AuthorizationStatus.Unknown,
      userEmail: null,
      checkAuthStatus: 'idle' as RequestStatus,
    };
    const expectedState = {
      authorizationStatus: AuthorizationStatus.NoAuth,
      userEmail: null,
      checkAuthStatus: 'idle' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(
      initialState,
      checkAuthAction.rejected(null, '', undefined, 401)
    );

    expect(result).toEqual(expectedState);
  });

  it('should set checkAuthStatus to \'error\' when checkAuthAction.rejected with payload not 401', () => {
    const initialState = {
      authorizationStatus: AuthorizationStatus.Unknown,
      userEmail: null,
      checkAuthStatus: 'idle' as RequestStatus,
    };
    const expectedState = {
      authorizationStatus: AuthorizationStatus.Unknown,
      userEmail: null,
      checkAuthStatus: 'error' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(
      initialState,
      checkAuthAction.rejected(null, '', undefined, 500)
    );

    expect(result).toEqual(expectedState);
  });

  it('should set authorizationStatus to NoAuth when loginAction.rejected', () => {
    const initialState = {
      authorizationStatus: AuthorizationStatus.Unknown,
      userEmail: null,
      checkAuthStatus: 'idle' as RequestStatus,
    };
    const expectedState = {
      authorizationStatus: AuthorizationStatus.NoAuth,
      userEmail: null,
      checkAuthStatus: 'idle' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(
      initialState,
      loginAction.rejected(null, '', { email: 'test@example.com', password: '123' })
    );

    expect(result).toEqual(expectedState);
  });

  it('should set authorizationStatus to Auth and userEmail to payload when loginAction.fulfilled', () => {
    const expectedEmail = 'test@example.com';
    const expectedState = {
      authorizationStatus: AuthorizationStatus.Auth,
      userEmail: expectedEmail,
      checkAuthStatus: 'idle' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(
      undefined,
      loginAction.fulfilled(expectedEmail, '', { email: expectedEmail, password: '123' })
    );

    expect(result).toEqual(expectedState);
  });

  it('should set authorizationStatus to NoAuth when logoutAction.fulfilled', () => {
    const initialState = {
      authorizationStatus: AuthorizationStatus.Auth,
      userEmail: 'test@example.com',
      checkAuthStatus: 'success' as RequestStatus,
    };
    const expectedState = {
      authorizationStatus: AuthorizationStatus.NoAuth,
      userEmail: 'test@example.com',
      checkAuthStatus: 'success' as RequestStatus,
    };

    const result = UserProcessSlice.reducer(
      initialState,
      logoutAction.fulfilled(undefined, '', undefined)
    );

    expect(result).toEqual(expectedState);
  });
});
