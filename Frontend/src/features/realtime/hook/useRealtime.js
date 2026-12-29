import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { connectSocket, disconnectSocket } from '../../../socket/socketClient';
import { SOCKET_EVENTS } from '../../../constants/socket';
import { selectUser } from '../../auth/state/authSlice';
import { fetchDashboard } from '../../status/state/statusSlice';
import { fetchEmailStatus } from '../../emails/state/emailSlice';

export const useRealtime = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!user) return undefined;

    const socket = connectSocket();

    const refreshStatus = () => dispatch(fetchDashboard());
    const refreshJob = ({ jobId }) => dispatch(fetchEmailStatus(jobId));
    const handleConnect = () => {
      setIsConnected(true);
      refreshStatus(); // catch up on anything missed while offline
    };
    const handleDisconnect = () => setIsConnected(false);
    const handleConnectError = (err) => {
      setIsConnected(false);
      console.warn('Socket connection error:', err.message);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on(SOCKET_EVENTS.STATUS_UPDATED, refreshStatus);
    socket.on(SOCKET_EVENTS.EMAIL_UPDATED, refreshJob);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off(SOCKET_EVENTS.STATUS_UPDATED, refreshStatus);
      socket.off(SOCKET_EVENTS.EMAIL_UPDATED, refreshJob);
      disconnectSocket();
      setIsConnected(false);
    };
  }, [dispatch, user]);

  return { isConnected };
};
