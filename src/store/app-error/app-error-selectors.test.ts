import { NameSpace } from '../../const';
import { getError } from './app-error-selectors';

describe('AppError selectors', () => {
  const state = {
    [NameSpace.AppErrorData]: {
      error: 'AppError',
    }
  };

  it('should return app error from state', () => {
    const { error } = state[NameSpace.AppErrorData];
    const result = getError(state);
    expect(result).toBe(error);
  });
});

