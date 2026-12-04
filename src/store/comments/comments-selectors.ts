import { TState } from '..';
import { NameSpace, RequestStatus } from '../../const';
import { TComments } from '../../types/comments';

export const getComments = (state: Pick<TState, NameSpace.CommentsData>): TComments =>
  state[NameSpace.CommentsData].comments;

export const getCommentsStatus = (state: Pick<TState, NameSpace.CommentsData>): RequestStatus =>
  state[NameSpace.CommentsData].commentsStatus;
