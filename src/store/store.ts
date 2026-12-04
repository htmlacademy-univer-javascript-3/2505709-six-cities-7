import { configureStore } from '@reduxjs/toolkit';
import { attachErrorNotification, createAPI } from '../services/api';
import { processErrorHandle } from '../services/process-error-handle';
import { rootReducer } from './root-reducer';

export const api = createAPI();

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: {
        extraArgument: api,
      },
    }),
});

attachErrorNotification(api, (message) => processErrorHandle(message, store.dispatch));

export type TState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
