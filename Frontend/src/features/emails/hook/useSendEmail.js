import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendEmail, selectIsSending, selectSendError } from '../state/emailSlice';

export const useSendEmail = () => {
  const dispatch = useDispatch();

  return {
    isSending: useSelector(selectIsSending),
    error: useSelector(selectSendError),
    send: useCallback((payload) => dispatch(sendEmail(payload)), [dispatch]),
  };
};