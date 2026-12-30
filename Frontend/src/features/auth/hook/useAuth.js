import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  registerUser,
  logout,
  clearAuthError,
  selectUser,
  selectIsInitializing,
  selectIsSubmitting,
  selectAuthError,
  googleLogin,
} from '../state/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();

  return {
    user: useSelector(selectUser),
    isInitializing: useSelector(selectIsInitializing),
    isSubmitting: useSelector(selectIsSubmitting),
    error: useSelector(selectAuthError),
    login: useCallback((credentials) => dispatch(loginUser(credentials)), [dispatch]),
    register: useCallback((details) => dispatch(registerUser(details)), [dispatch]),
    logout: useCallback(() => dispatch(logout()), [dispatch]),
    googleLogin: useCallback((credential) => dispatch(googleLogin(credential)), [dispatch]),
    clearError: useCallback(() => dispatch(clearAuthError()), [dispatch]),
  };
};