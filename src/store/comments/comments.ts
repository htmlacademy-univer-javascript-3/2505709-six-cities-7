import { createSlice } from '@reduxjs/toolkit';
import { NameSpace, RequestStatus } from '../../const';
import { TComment } from '../../types/comments';
import { fetchComments, sendComment } from '../api-actions';

export type TCommentSlice = {
  comments: TComment[];
  commentsStatus: RequestStatus;
  commentsOfferId: string | null;
  commentsRequestId: string | null;
}

const initialState: TCommentSlice = {
  comments: [],
  commentsStatus: RequestStatus.Idle,
  commentsOfferId: null,
  commentsRequestId: null,
};

export const CommentsSlice = createSlice({
  name: NameSpace.CommentsData,
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchComments.pending, (state, action) => {
        state.commentsStatus = RequestStatus.Loading;
        state.commentsOfferId = action.meta.arg;
        state.commentsRequestId = action.meta.requestId;
        state.comments = [];
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        if (state.commentsRequestId === action.meta.requestId) {
          const fetchedIds = new Set(action.payload.map(({ id }) => id));
          state.comments = [...state.comments.filter(({ id }) => !fetchedIds.has(id)), ...action.payload];
          state.commentsStatus = RequestStatus.Success;
          state.commentsRequestId = null;
        }
      })
      .addCase(fetchComments.rejected, (state, action) => {
        if (state.commentsRequestId === action.meta.requestId) {
          state.commentsStatus = action.meta.aborted ? RequestStatus.Idle : RequestStatus.Error;
          state.commentsRequestId = null;
        }
      })
      .addCase(sendComment.fulfilled, (state, action) => {
        if (state.commentsOfferId === action.meta.arg.id && !state.comments.some(({ id }) => id === action.payload.id)) {
          state.comments.unshift(action.payload);
          if (state.commentsStatus === RequestStatus.Error) {
            state.commentsStatus = RequestStatus.Success;
          }
        }
      });
  },
});

