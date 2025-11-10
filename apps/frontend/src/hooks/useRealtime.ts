import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { connectSocket, disconnectSocket } from '../lib/socket';
import { useAuth } from './useAuth';
import { queryClient } from '../lib/queryClient';

export const useRealtime = () => {
  const { token } = useAuth();

  useEffect(() => {
    if (!token) {
      disconnectSocket();
      return;
    }
    const socket = connectSocket(token);

    const invalidate = () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    };

    socket.on('reservation.created', (data) => {
      toast.success(`Nueva reserva confirmada para mesa ${data.tableNumber}`);
      invalidate();
    });
    socket.on('reservation.updated', () => {
      toast.success('Reserva actualizada');
      invalidate();
    });
    socket.on('reservation.cancelled', () => {
      toast.error('Reserva cancelada');
      invalidate();
    });
    socket.on('table.updated', () => {
      toast.success('Mesa actualizada');
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    });

    return () => {
      socket.removeAllListeners();
      disconnectSocket();
    };
  }, [token]);
};
