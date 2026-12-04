import { NameSpace } from '../../const';
import { TState } from '..';

export const getError = (state: Pick<TState, NameSpace.AppErrorData>): string | null =>
  state[NameSpace.AppErrorData].error;
