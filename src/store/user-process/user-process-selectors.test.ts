import { NameSpace, AuthorizationStatus, RequestStatus } from '../../const';
import {
  getAuthorizationStatus,
  getUserEmail,
  getCheckAuthStatus,
} from './user-process-selectors';

describe('User process selector', () => {
  const state = {
    [NameSpace.UserData]: {
      authorizationStatus: AuthorizationStatus.NoAuth,
      userEmail: 'test@example.com',
      checkAuthStatus: 'success' as RequestStatus,
    },
  };

  it('should return authorization status from state', () => {
    const { authorizationStatus } = state[NameSpace.UserData];
    const result = getAuthorizationStatus(state);
    expect(result).toBe(authorizationStatus);
  });

  it('should return user email from state', () => {
    const { userEmail } = state[NameSpace.UserData];
    const result = getUserEmail(state);
    expect(result).toBe(userEmail);
  });

  it('should return check auth status from state', () => {
    const { checkAuthStatus } = state[NameSpace.UserData];
    const result = getCheckAuthStatus(state);
    expect(result).toBe(checkAuthStatus);
  });
});
