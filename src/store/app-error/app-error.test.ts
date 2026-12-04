import { AppErrorSlice, setError } from './app-error';

describe('app error slice', () => {
  it('should return initial state with empty action', () => {
    const expectedState = { error: 'error' };
    const action = { type: '' };

    const result = AppErrorSlice.reducer(expectedState, action);

    expect(result).toBe(expectedState);
  });

  it('should return default state with undefined state and empty action', () => {
    const expectedState = { error: null };
    const action = { type: '' };

    const result = AppErrorSlice.reducer(undefined, action);

    expect(result).toEqual(expectedState);
  });

  it('shold set error woth setEror action', () => {
    const inititalState = { error: null };
    const action = setError;
    const expectedError = 'error';
    const result = AppErrorSlice.reducer(inititalState, action('error'));

    expect(result.error).toBe(expectedError);
  });


});

