import type { AppDispatch } from '../store';
import { setError } from '../store/app-error/app-error';
import { clearErrorAction } from '../store/api-actions';

let cancelClear: (() => void) | undefined;

export const processErrorHandle = (message: string, dispatch: AppDispatch): void => {
  cancelClear?.();
  dispatch(setError(message));
  cancelClear = dispatch(clearErrorAction()).abort;
};
