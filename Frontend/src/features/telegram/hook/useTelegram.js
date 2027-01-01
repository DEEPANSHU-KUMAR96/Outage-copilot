import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTelegramStatus,
  createTelegramLink,
  disconnectTelegram,
  clearTelegramLink,
  selectTelegram,
} from '../state/telegramSlice';

const WAITING_POLL_MS = 3000;

export const useTelegram = () => {
  const dispatch = useDispatch();
  const { isConnected, link, isWorking, error } = useSelector(selectTelegram);

  // First load
  useEffect(() => {
    dispatch(fetchTelegramStatus());
  }, [dispatch]);

  // While a link is waiting for the user to press Start in Telegram
  const expiresAt = link?.expiresAt;
  useEffect(() => {
    if (!expiresAt) return undefined;

    const check = () => {
      if (!document.hidden) dispatch(fetchTelegramStatus());
    };
    const timer = setInterval(check, WAITING_POLL_MS);
    // The link stops working after 15 minutes, so stop showing it
    const expiry = setTimeout(
      () => dispatch(clearTelegramLink()),
      Math.max(0, new Date(expiresAt).getTime() - Date.now())
    );
    document.addEventListener('visibilitychange', check); // user comes back from Telegram

    return () => {
      clearInterval(timer);
      clearTimeout(expiry);
      document.removeEventListener('visibilitychange', check);
    };
  }, [expiresAt, dispatch]);

  return {
    isConnected,
    link,
    isWorking,
    error,
    connect: useCallback(() => dispatch(createTelegramLink()), [dispatch]),
    cancel: useCallback(() => dispatch(clearTelegramLink()), [dispatch]),
    disconnect: useCallback(() => dispatch(disconnectTelegram()), [dispatch]),
  };
};