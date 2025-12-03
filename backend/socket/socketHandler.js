const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { db } = require('../config/database');

// Store connected users and their rooms
const connectedUsers = new Map();
const eventRooms = new Map(); // eventId -> Set of socket IDs

const socketHandler = (io) => {
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (user && user.status === 'active') {
          socket.userId = user.id;
          socket.user = user;
        }
      }
      
      next();
    } catch (error) {
      console.log('Socket authentication failed:', error.message);
      // Allow anonymous connections for public data
      next();
    }
  });
  
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}${socket.userId ? ` (User: ${socket.userId})` : ' (Anonymous)'}`);
    
    // Store user connection
    if (socket.userId) {
      connectedUsers.set(socket.userId, {
        socketId: socket.id,
        user: socket.user,
        connectedAt: new Date()
      });
      
      // Join user to their personal room for notifications
      socket.join(`user_${socket.userId}`);
      
      // Send pending notifications
      sendPendingNotifications(socket);
    }
    
    // Join event room for live updates
    socket.on('join_event', (eventId) => {
      const room = `event_${eventId}`;
      socket.join(room);
      
      if (!eventRooms.has(eventId)) {
        eventRooms.set(eventId, new Set());
      }
      eventRooms.get(eventId).add(socket.id);
      
      console.log(`Socket ${socket.id} joined event room: ${eventId}`);
      
      // Send current event data
      sendEventData(socket, eventId);
    });
    
    // Leave event room
    socket.on('leave_event', (eventId) => {
      const room = `event_${eventId}`;
      socket.leave(room);
      
      if (eventRooms.has(eventId)) {
        eventRooms.get(eventId).delete(socket.id);
        
        if (eventRooms.get(eventId).size === 0) {
          eventRooms.delete(eventId);
        }
      }
      
      console.log(`Socket ${socket.id} left event room: ${eventId}`);
    });
    
    // Join sports room for live updates
    socket.on('join_sport', (sportId) => {
      const room = `sport_${sportId}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined sport room: ${sportId}`);
    });
    
    // Leave sports room
    socket.on('leave_sport', (sportId) => {
      const room = `sport_${sportId}`;
      socket.leave(room);
      console.log(`Socket ${socket.id} left sport room: ${sportId}`);
    });
    
    // Handle bet placement (real-time feedback)
    socket.on('bet_placed', (betData) => {
      if (!socket.userId) return;
      
      // Broadcast to event room (excluding sender)
      socket.to(`event_${betData.eventId}`).emit('new_bet', {
        eventId: betData.eventId,
        betAmount: betData.betAmount,
        outcome: betData.outcomeSelected,
        timestamp: new Date()
      });
      
      // Update live betting statistics
      updateEventBettingStats(betData.eventId);
    });
    
    // Handle real-time odds requests
    socket.on('request_odds_update', (eventId) => {
      sendLatestOdds(socket, eventId);
    });
    
    // Handle user balance requests
    socket.on('request_balance_update', async () => {
      if (!socket.userId) return;
      
      try {
        const user = await User.findById(socket.userId);
        socket.emit('balance_update', {
          balance: user.balance,
          timestamp: new Date()
        });
      } catch (error) {
        console.error('Error updating balance:', error);
      }
    });
    
    // Mark notification as read
    socket.on('mark_notification_read', async (notificationId) => {
      if (!socket.userId) return;
      
      try {
        await socket.user.markNotificationAsRead(notificationId);
        socket.emit('notification_marked_read', { notificationId });
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      
      // Remove user from connected users
      if (socket.userId) {
        connectedUsers.delete(socket.userId);
      }
      
      // Remove from event rooms
      eventRooms.forEach((sockets, eventId) => {
        if (sockets.has(socket.id)) {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            eventRooms.delete(eventId);
          }
        }
      });
    });
  });
  
  // Periodic updates
  setInterval(() => {
    broadcastLiveEventUpdates(io);
    broadcastOddsUpdates(io);
  }, 30000); // Every 30 seconds
  
  setInterval(() => {
    cleanupStaleConnections();
  }, 300000); // Every 5 minutes
  
  return io;
};

// Send pending notifications to newly connected user
async function sendPendingNotifications(socket) {
  if (!socket.userId) return;
  
  try {
    const notifications = await socket.user.getNotifications(true, 10); // Unread only
    
    if (notifications.length > 0) {
      socket.emit('pending_notifications', notifications);
    }
  } catch (error) {
    console.error('Error sending pending notifications:', error);
  }
}

// Send current event data
async function sendEventData(socket, eventId) {
  try {
    const eventQuery = `
      SELECT e.*, s.name as sport_name,
             t1.name as home_team, t2.name as away_team,
             COUNT(DISTINCT b.id) as bet_count,
             SUM(b.bet_amount) as total_wagered
      FROM events e
      JOIN sports s ON e.sport_id = s.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      LEFT JOIN bets b ON e.id = b.event_id AND b.status = 'pending'
      WHERE e.id = ?
      GROUP BY e.id
    `;
    
    const events = await db.query(eventQuery, [eventId]);
    
    if (events.length > 0) {
      socket.emit('event_data', events[0]);
    }
  } catch (error) {
    console.error('Error sending event data:', error);
  }
}

// Send latest odds for an event
async function sendLatestOdds(socket, eventId) {
  try {
    const oddsQuery = `
      SELECT o.*, bt.name as bet_type_name, bt.code as bet_type_code
      FROM odds o
      JOIN bet_types bt ON o.bet_type_id = bt.id
      WHERE o.event_id = ? AND o.is_active = TRUE
      ORDER BY bt.id, o.odds_value
    `;
    
    const odds = await db.query(oddsQuery, [eventId]);
    
    socket.emit('odds_update', {
      eventId,
      odds,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error sending odds update:', error);
  }
}

// Update and broadcast event betting statistics
async function updateEventBettingStats(eventId) {
  try {
    const statsQuery = `
      SELECT 
        COUNT(*) as total_bets,
        SUM(bet_amount) as total_wagered,
        COUNT(DISTINCT user_id) as unique_bettors
      FROM bets 
      WHERE event_id = ? AND status = 'pending'
    `;
    
    const stats = await db.query(statsQuery, [eventId]);
    
    if (stats.length > 0) {
      // Broadcast to all users in event room
      io.to(`event_${eventId}`).emit('betting_stats_update', {
        eventId,
        stats: stats[0],
        timestamp: new Date()
      });
    }
  } catch (error) {
    console.error('Error updating event betting stats:', error);
  }
}

// Broadcast live event updates
async function broadcastLiveEventUpdates(io) {
  try {
    const liveEventsQuery = `
      SELECT e.*, s.name as sport_name,
             t1.name as home_team, t2.name as away_team
      FROM events e
      JOIN sports s ON e.sport_id = s.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE e.status = 'live'
        AND e.updated_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)
    `;
    
    const liveEvents = await db.query(liveEventsQuery);
    
    liveEvents.forEach(event => {
      io.to(`event_${event.id}`).emit('live_event_update', {
        event,
        timestamp: new Date()
      });
      
      io.to(`sport_${event.sport_id}`).emit('sport_live_update', {
        event,
        timestamp: new Date()
      });
    });
  } catch (error) {
    console.error('Error broadcasting live event updates:', error);
  }
}

// Broadcast odds updates
async function broadcastOddsUpdates(io) {
  try {
    // Find recently updated odds
    const updatedOddsQuery = `
      SELECT DISTINCT o.event_id, e.sport_id
      FROM odds o
      JOIN events e ON o.event_id = e.id
      WHERE o.updated_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)
        AND o.is_active = TRUE
        AND e.status IN ('scheduled', 'live')
    `;
    
    const updatedEvents = await db.query(updatedOddsQuery);
    
    for (const event of updatedEvents) {
      const oddsQuery = `
        SELECT o.*, bt.name as bet_type_name, bt.code as bet_type_code
        FROM odds o
        JOIN bet_types bt ON o.bet_type_id = bt.id
        WHERE o.event_id = ? AND o.is_active = TRUE
        ORDER BY bt.id, o.odds_value
      `;
      
      const odds = await db.query(oddsQuery, [event.event_id]);
      
      // Broadcast to event room
      io.to(`event_${event.event_id}`).emit('odds_update', {
        eventId: event.event_id,
        odds,
        timestamp: new Date()
      });
      
      // Broadcast to sport room
      io.to(`sport_${event.sport_id}`).emit('sport_odds_update', {
        eventId: event.event_id,
        odds,
        timestamp: new Date()
      });
    }
  } catch (error) {
    console.error('Error broadcasting odds updates:', error);
  }
}

// Notify user about bet result
async function notifyBetResult(userId, betResult) {
  const userConnection = connectedUsers.get(userId);
  
  if (userConnection) {
    io.to(`user_${userId}`).emit('bet_result', {
      betId: betResult.id,
      status: betResult.status,
      payoutAmount: betResult.payoutAmount,
      message: betResult.status === 'won' 
        ? `Congratulations! You won €${betResult.payoutAmount.toFixed(2)}!`
        : 'Unfortunately, your bet did not win.',
      timestamp: new Date()
    });
  }
}

// Notify user about balance change
async function notifyBalanceChange(userId, newBalance, change, reason) {
  const userConnection = connectedUsers.get(userId);
  
  if (userConnection) {
    io.to(`user_${userId}`).emit('balance_change', {
      newBalance,
      change,
      reason,
      timestamp: new Date()
    });
  }
}

// Clean up stale connections
function cleanupStaleConnections() {
  const now = new Date();
  const staleThreshold = 10 * 60 * 1000; // 10 minutes
  
  connectedUsers.forEach((connection, userId) => {
    if (now - connection.connectedAt > staleThreshold) {
      connectedUsers.delete(userId);
    }
  });
  
  console.log(`Active connections: ${connectedUsers.size}`);
}

// Export functions for use in other modules
module.exports = socketHandler;
module.exports.notifyBetResult = notifyBetResult;
module.exports.notifyBalanceChange = notifyBalanceChange;
module.exports.updateEventBettingStats = updateEventBettingStats;