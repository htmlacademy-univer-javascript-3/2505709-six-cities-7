import { TIMEOUT_SHOW_ERROR } from '../../const';
import { createTestStore } from '../../utils/test-utils';
import { getError } from './app-error-selectors';
import { processErrorHandle } from './process-error-handle';

describe('processErrorHandle', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should keep a new error visible for the full timeout when it replaces another error', async () => {
    vi.useFakeTimers();
    const { store } = createTestStore();

    processErrorHandle('First error', store.dispatch);
    expect(getError(store.getState())).toBe('First error');

    await vi.advanceTimersByTimeAsync(TIMEOUT_SHOW_ERROR - 1);
    processErrorHandle('Second error', store.dispatch);
    await vi.advanceTimersByTimeAsync(1);
    expect(getError(store.getState())).toBe('Second error');

    await vi.advanceTimersByTimeAsync(TIMEOUT_SHOW_ERROR - 1);
    expect(getError(store.getState())).toBeNull();
  });
});
