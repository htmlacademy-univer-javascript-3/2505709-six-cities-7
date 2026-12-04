import { configureStore, PreloadedState } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { TState } from '../store';
import { attachErrorNotification, createAPI } from '../services/api';
import { setError } from '../store/app-error/app-error';
import { rootReducer } from '../store/root-reducer';
import { TOffer } from '../types/offers';

export function createTestStore(preloadedState?: PreloadedState<TState>) {
  const api = createAPI();
  const apiMock = new MockAdapter(api, { onNoMatch: 'throwException' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }),
  });
  attachErrorNotification(api, (message) => {
    store.dispatch(setError(message));
  });

  return { store, apiMock };
}

export function renderWithStore(ui: ReactElement, store: ReturnType<typeof createTestStore>['store'], path = '/') {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </Provider>
  );
}

export function makeOffer(overrides: Partial<TOffer> = {}): TOffer {
  const location = { latitude: 48.8566, longitude: 2.3522, zoom: 12 };
  return {
    id: 'canal-studio',
    title: 'Canal studio',
    type: 'studio',
    price: 120,
    previewImage: '/img/canal-studio.jpg',
    city: { name: 'Paris', location },
    location,
    isFavorite: false,
    isPremium: false,
    rating: 4,
    ...overrides,
  };
}

export function createDeferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((finish) => {
    resolve = finish;
  });
  return { promise, resolve };
}
