import { CommentsSlice } from './comments';
import { NameSpace } from '../../const';
import { getMockComments } from '../../utils/mocks';
import { getComments, getCommentsStatus } from './comments-selectors';
import { RequestStatus } from '../../const';

describe('Comments selectors', () => {
  const state = {
    [NameSpace.CommentsData]: {
      ...CommentsSlice.getInitialState(),
      comments: getMockComments(),
      commentsStatus: 'idle' as RequestStatus
    }
  };

  it('should return comments from state', () => {
    const { comments } = state[NameSpace.CommentsData];
    const result = getComments(state);
    expect(result).toBe(comments);
  });

  it('should return commentsStatus from state', () => {
    const { commentsStatus } = state[NameSpace.CommentsData];
    const result = getCommentsStatus(state);
    expect(result).toBe(commentsStatus);
  });
});
