import { RequestStatus } from '../../const';
import { TComment } from '../../types/comments';
import { getMockComments } from '../../utils/mocks';
import { fetchComments, sendComment } from '../api-actions';
import { CommentsSlice, } from './comments';

describe('comments slice', () => {
  it('should return initial state with empty action', () => {
    const emptyAction = { type: '' };
    const initialState = {
      comments: [],
      commentsStatus: 'loading' as RequestStatus,
    };

    const result = CommentsSlice.reducer(initialState, emptyAction);

    expect(result).toEqual(initialState);
  });

  it('should return default state with undefined state and empty action', () => {
    const emptyAction = { type: '' };
    const defaultState = {
      comments: [],
      commentsStatus: 'idle' as RequestStatus,
    };

    const result = CommentsSlice.reducer(undefined, emptyAction);

    expect(result).toEqual(defaultState);
  });

  it('should change comments status to succes when fetchComments.fulfilled', () => {
    const expectedCommentsStatus: RequestStatus = 'success';

    const result = CommentsSlice.reducer(undefined, fetchComments.fulfilled);

    expect(result.commentsStatus).toBe(expectedCommentsStatus);
  });

  it('should set comments when fetchComments.fulfilled', () => {
    const expectedComments = getMockComments();

    const result = CommentsSlice.reducer(undefined, fetchComments.fulfilled(expectedComments, '', ''));

    expect(result.comments).toBe(expectedComments);
  });

  it('should change comments status to \'loading\' and comments to \'[]\' when fetchComments.pending', () => {
    const expectedState = {
      comments: [],
      commentsStatus: 'loading',
    };

    const result = CommentsSlice.reducer(undefined, fetchComments.pending);

    expect(result).toEqual(expectedState);
  });

  it('should change comments status to \'eroor\' and comments to \'[]\' when fetchComments.rejected', () => {
    const expectedState = {
      comments: [],
      commentsStatus: 'error',
    };

    const result = CommentsSlice.reducer(undefined, fetchComments.rejected);

    expect(result).toEqual(expectedState);
  });

  it('should add new comment on first position in comments when sendComment.fulfilled', () => {
    const mockComments = getMockComments() as TComment[];
    const initialState = {
      comments: mockComments,
      commentsStatus: 'succes' as RequestStatus,
    };

    const result = CommentsSlice.reducer(initialState, sendComment.fulfilled(mockComments[0], '', { comment: '123', id: '123', rating: 2 }));
    expect(result.comments).toEqual([mockComments[0], ...mockComments]);
  });
});
