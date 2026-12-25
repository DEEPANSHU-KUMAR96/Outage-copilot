import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { restoreSession } from '../state/authSlice';
import { tokenStorage } from '../../../utils/storage';

// Ask the server to restore the session from its HttpOnly cookie.
export const useRestoreSession = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    tokenStorage.clear();
    dispatch(restoreSession());
  }, [dispatch]);
};