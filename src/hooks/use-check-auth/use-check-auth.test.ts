import { cleanup, renderHook } from '@testing-library/react';
import * as actions from '../../store/api-actions';
import { useAppDispatch } from '../../store/store-hooks';
import useCheckAuth from './use-check-auth';

vi.mock('../../store/store-hooks', () => ({ useAppDispatch: vi.fn() }));

describe('useCheckAuth', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('should dispatch the authorization check on mount and only repeat it if dispatch changes', () => {
    const firstDispatch = vi.fn();
    const nextDispatch = vi.fn();
    const checkAuth = vi.spyOn(actions, 'checkAuthAction');
    vi.mocked(useAppDispatch).mockReturnValue(firstDispatch);

    const { rerender } = renderHook(useCheckAuth);

    expect(checkAuth).toHaveBeenCalledTimes(1);
    expect(firstDispatch.mock.calls).toEqual([[checkAuth.mock.results[0].value]]);

    rerender();
    expect(checkAuth).toHaveBeenCalledTimes(1);

    vi.mocked(useAppDispatch).mockReturnValue(nextDispatch);
    rerender();

    expect(checkAuth).toHaveBeenCalledTimes(2);
    expect(nextDispatch.mock.calls).toEqual([[checkAuth.mock.results[1].value]]);
    expect(firstDispatch).toHaveBeenCalledTimes(1);
  });
});
