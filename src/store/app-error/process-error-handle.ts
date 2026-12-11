import type { AppDispatch } from '../store';
import { setError } from './app-error';
import { clearErrorAction } from '../api-actions';

let cancelClear: (() => void) | undefined;

export const processErrorHandle = (message: string, dispatch: AppDispatch): void => {
  cancelClear?.();
  dispatch(setError(message));
  cancelClear = dispatch(clearErrorAction()).abort;
};
