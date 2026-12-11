import { RequestStatus } from '../../const';
import { getMockComments } from '../../utils/mocks';
import { fetchComments, sendComment } from '../api-actions';
import { CommentsSlice } from './comments';

describe('comments slice', () => {
  it('should return initial state with empty action', () => {
    const emptyAction = { type: '' };
    const initialState = {
      ...CommentsSlice.getInitialState(),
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
      commentsOfferId: null,
      commentsRequestId: null,
    };

    const result = CommentsSlice.reducer(undefined, emptyAction);

    expect(result).toEqual(defaultState);
  });

  it('should change comments status to success when fetchComments.fulfilled', () => {
    const expectedCommentsStatus: RequestStatus = 'success';

    const loading = CommentsSlice.reducer(undefined, fetchComments.pending('request', 'offer'));
    const result = CommentsSlice.reducer(loading, fetchComments.fulfilled([], 'request', 'offer'));

    expect(result.commentsStatus).toBe(expectedCommentsStatus);
  });

  it('should set comments when fetchComments.fulfilled', () => {
    const expectedComments = getMockComments();

    const loading = CommentsSlice.reducer(undefined, fetchComments.pending('request', 'offer'));
    const result = CommentsSlice.reducer(loading, fetchComments.fulfilled(expectedComments, 'request', 'offer'));

    expect(result.comments).toEqual(expectedComments);
  });

  it('should change comments status to \'loading\' and comments to \'[]\' when fetchComments.pending', () => {
    const expectedState = {
      comments: [],
      commentsStatus: 'loading',
      commentsOfferId: 'offer',
      commentsRequestId: 'request',
    };

    const result = CommentsSlice.reducer(undefined, fetchComments.pending('request', 'offer'));

    expect(result).toEqual(expectedState);
  });

  it('should change comments status to error when fetchComments is rejected', () => {
    const expectedState = {
      comments: [],
      commentsStatus: 'error',
      commentsOfferId: 'offer',
      commentsRequestId: null,
    };

    const loading = CommentsSlice.reducer(undefined, fetchComments.pending('request', 'offer'));
    const result = CommentsSlice.reducer(loading, fetchComments.rejected(new Error('offline'), 'request', 'offer'));

    expect(result).toEqual(expectedState);
  });

  it('should add new comment on first position in comments when sendComment.fulfilled', () => {
    const mockComments = getMockComments();
    const newComment = { ...mockComments[0], id: 'new-comment' };
    const initialState = {
      ...CommentsSlice.getInitialState(),
      comments: mockComments,
      commentsStatus: RequestStatus.Success,
      commentsOfferId: '123',
    };

    const result = CommentsSlice.reducer(initialState, sendComment.fulfilled(newComment, '', { comment: '123', id: '123', rating: 2 }));
    expect(result.comments).toEqual([newComment, ...mockComments]);
  });

  it('should ignore a completed POST for the previous offer after navigation', () => {
    const [post, nextReview] = getMockComments(2);
    const first = CommentsSlice.reducer(undefined, fetchComments.pending('first', 'offer-a'));
    const loading = CommentsSlice.reducer(first, fetchComments.pending('next', 'offer-b'));
    const current = CommentsSlice.reducer(loading, fetchComments.fulfilled([nextReview], 'next', 'offer-b'));
    const latePost = sendComment.fulfilled(post, 'post', { id: 'offer-a', comment: post.comment, rating: post.rating });

    expect(CommentsSlice.reducer(current, latePost)).toBe(current);
  });

  it('should retain a confirmed comment when the concurrent GET for the same offer returns an older list', () => {
    const [saved, older] = getMockComments(2).map((comment, index) => ({ ...comment, id: `review-${index}` }));
    const loading = CommentsSlice.reducer(undefined, fetchComments.pending('request', 'offer'));
    const confirmed = CommentsSlice.reducer(loading, sendComment.fulfilled(saved, 'post', {
      id: 'offer', comment: saved.comment, rating: saved.rating,
    }));
    const fetched = fetchComments.fulfilled([older], 'request', 'offer');

    expect(CommentsSlice.reducer(confirmed, fetched).comments).toEqual([saved, older]);
  });
});
