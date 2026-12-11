import { useEffect } from 'react';
import { checkAuthAction, useAppDispatch } from '../../store';

export default function useCheckAuth() {

  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(checkAuthAction());
  }, [dispatch]);
}
