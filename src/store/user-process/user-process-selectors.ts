import { TState } from '..';
import { AuthorizationStatus, NameSpace, RequestStatus } from '../../const';

export const getAuthorizationStatus = (state: Pick<TState, NameSpace.UserData>): AuthorizationStatus =>
  state[NameSpace.UserData].authorizationStatus;

export const getUserEmail = (state: Pick<TState, NameSpace.UserData>): string | null =>
  state[NameSpace.UserData].userEmail;

export const getCheckAuthStatus = (state: Pick<TState, NameSpace.UserData>): RequestStatus =>
  state[NameSpace.UserData].checkAuthStatus;
