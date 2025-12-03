import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { SocketContextType } from '../types';
import { useAuth } from './AuthContext';
import { toast } from '../utils/toast';

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [isAuthenticated, token]);

  const connect = (): void => {
    if (socket?.connected) {
      return;
    }

    try {
      const newSocket = io('http://localhost:5001', {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

    // Connection events
    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      // Log silently in development
      if (process.env.NODE_ENV === 'development') {
        console.debug('Socket connection attempt:', error?.message);
      }
      setIsConnected(false);
    });

    // Betting-related events
    newSocket.on('bet_result', (data) => {
      if (data.status === 'won') {
        toast.success(`🎉 ${data.message}`);
      } else {
        toast.info(data.message);
      }
    });

    newSocket.on('balance_change', (data) => {
      toast.info(`Balance updated: €${data.newBalance.toFixed(2)}`);
    });

    newSocket.on('odds_update', (data) => {
      // Dispatch custom event for components to listen to
      window.dispatchEvent(new CustomEvent('odds_update', { detail: data }));
    });

    newSocket.on('live_event_update', (data) => {
      // Dispatch custom event for components to listen to
      window.dispatchEvent(new CustomEvent('live_event_update', { detail: data }));
    });

    newSocket.on('betting_stats_update', (data) => {
      // Dispatch custom event for components to listen to
      window.dispatchEvent(new CustomEvent('betting_stats_update', { detail: data }));
    });

    newSocket.on('new_bet', (data) => {
      // Dispatch custom event for components to listen to
      window.dispatchEvent(new CustomEvent('new_bet', { detail: data }));
    });

    newSocket.on('pending_notifications', (notifications) => {
      if (notifications.length > 0) {
        toast.info(`You have ${notifications.length} new notification${notifications.length > 1 ? 's' : ''}`);
      }
    });

    setSocket(newSocket);
    } catch (error) {
      console.error('Failed to initialize socket:', error);
    }
  };

  const disconnect = (): void => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
      setIsConnected(false);
    }
  };

  const joinEvent = (eventId: number): void => {
    if (socket?.connected) {
      socket.emit('join_event', eventId);
    }
  };

  const leaveEvent = (eventId: number): void => {
    if (socket?.connected) {
      socket.emit('leave_event', eventId);
    }
  };

  const joinSport = (sportId: number): void => {
    if (socket?.connected) {
      socket.emit('join_sport', sportId);
    }
  };

  const leaveSport = (sportId: number): void => {
    if (socket?.connected) {
      socket.emit('leave_sport', sportId);
    }
  };

  const requestOddsUpdate = (eventId: number): void => {
    if (socket?.connected) {
      socket.emit('request_odds_update', eventId);
    }
  };

  const requestBalanceUpdate = (): void => {
    if (socket?.connected) {
      socket.emit('request_balance_update');
    }
  };

  const markNotificationAsRead = (notificationId: number): void => {
    if (socket?.connected) {
      socket.emit('mark_notification_read', notificationId);
    }
  };

  const emitBetPlaced = (betData: any): void => {
    if (socket?.connected) {
      socket.emit('bet_placed', betData);
    }
  };

  const value: SocketContextType = {
    socket,
    isConnected,
    connect,
    disconnect,
    joinEvent,
    leaveEvent,
    joinSport,
    leaveSport,
    requestOddsUpdate,
    requestBalanceUpdate,
    markNotificationAsRead,
    emitBetPlaced,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;