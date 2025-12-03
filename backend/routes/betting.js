const express = require('express');
const Bet = require('../models/Bet');
const { db } = require('../config/database');
const { authenticateToken, validateBetPlacement } = require('../middleware/auth');
const { validateBet, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Place a bet
router.post('/place', authenticateToken, validateBet, validateBetPlacement, async (req, res) => {
  try {
    const { eventId, oddsId, betAmount, betType, outcomeSelected } = req.body;
    const userId = req.userId;
    
    // Verify event exists and is available for betting
    const eventQuery = `
      SELECT e.*, s.name as sport_name 
      FROM events e 
      JOIN sports s ON e.sport_id = s.id 
      WHERE e.id = ? AND e.status = 'scheduled' AND e.event_date > NOW()
    `;
    const events = await db.query(eventQuery, [eventId]);
    
    if (events.length === 0) {
      return res.status(400).json({ message: 'Event not found or not available for betting' });
    }
    
    const event = events[0];
    
    // Verify odds exist and are active
    const oddsQuery = `
      SELECT o.*, bt.name as bet_type_name 
      FROM odds o 
      JOIN bet_types bt ON o.bet_type_id = bt.id 
      WHERE o.id = ? AND o.event_id = ? AND o.is_active = TRUE
    `;
    const odds = await db.query(oddsQuery, [oddsId, eventId]);
    
    if (odds.length === 0) {
      return res.status(400).json({ message: 'Odds not found or no longer active' });
    }
    
    const selectedOdds = odds[0];
    
    // Calculate potential payout
    const potentialPayout = parseFloat(betAmount) * parseFloat(selectedOdds.odds_value);
    
    // Create bet
    const bet = await Bet.create({
      userId,
      eventId,
      oddsId,
      betAmount: parseFloat(betAmount),
      potentialPayout,
      oddsAtBet: parseFloat(selectedOdds.odds_value),
      betType,
      outcomeSelected
    });
    
    res.status(201).json({
      message: 'Bet placed successfully',
      bet: bet.toJSON(),
      event: {
        id: event.id,
        name: event.event_name,
        date: event.event_date,
        sport: event.sport_name
      },
      odds: {
        id: selectedOdds.id,
        value: selectedOdds.odds_value,
        outcome: selectedOdds.outcome_name,
        betType: selectedOdds.bet_type_name
      }
    });
    
  } catch (error) {
    console.error('Place bet error:', error);
    
    if (error.message.includes('Insufficient balance')) {
      return res.status(400).json({ message: error.message });
    }
    
    res.status(500).json({ 
      message: 'Failed to place bet',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get bet details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const betId = req.params.id;
    const userId = req.userId;
    
    const bet = await Bet.findById(betId);
    
    if (!bet) {
      return res.status(404).json({ message: 'Bet not found' });
    }
    
    // Check if bet belongs to the user
    if (bet.userId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json({ bet: bet.toJSON() });
    
  } catch (error) {
    console.error('Get bet error:', error);
    res.status(500).json({ message: 'Failed to get bet details' });
  }
});

// Cancel a pending bet
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const betId = req.params.id;
    const userId = req.userId;
    
    const bet = await Bet.findById(betId);
    
    if (!bet) {
      return res.status(404).json({ message: 'Bet not found' });
    }
    
    // Check if bet belongs to the user
    if (bet.userId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Check if bet can be cancelled
    if (bet.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending bets can be cancelled' });
    }
    
    // Check if event hasn't started yet (allow cancellation up to 15 minutes before event)
    const eventQuery = 'SELECT event_date FROM events WHERE id = ?';
    const events = await db.query(eventQuery, [bet.eventId]);
    
    if (events.length === 0) {
      return res.status(400).json({ message: 'Event not found' });
    }
    
    const eventDate = new Date(events[0].event_date);
    const now = new Date();
    const timeDiff = eventDate.getTime() - now.getTime();
    const minutesUntilEvent = timeDiff / (1000 * 60);
    
    if (minutesUntilEvent < 15) {
      return res.status(400).json({ 
        message: 'Cannot cancel bet - event starts in less than 15 minutes' 
      });
    }
    
    // Cancel the bet
    await bet.cancel('Cancelled by user');
    
    res.json({
      message: 'Bet cancelled successfully',
      bet: bet.toJSON()
    });
    
  } catch (error) {
    console.error('Cancel bet error:', error);
    res.status(500).json({ message: 'Failed to cancel bet' });
  }
});

// Get user's betting statistics
router.get('/user/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    
    const stats = await Bet.getUserBetStats(userId);
    
    // Calculate win rate and profit/loss
    const winRate = stats.total_bets > 0 ? (stats.bets_won / stats.total_bets * 100) : 0;
    const profitLoss = parseFloat(stats.total_winnings) - parseFloat(stats.total_wagered);
    
    res.json({
      stats: {
        totalBets: parseInt(stats.total_bets),
        betsWon: parseInt(stats.bets_won),
        betsLost: parseInt(stats.bets_lost),
        betsPending: parseInt(stats.bets_pending),
        totalWinnings: parseFloat(stats.total_winnings),
        totalWagered: parseFloat(stats.total_wagered),
        averageBetAmount: parseFloat(stats.avg_bet_amount),
        winRate: Math.round(winRate * 100) / 100,
        profitLoss: Math.round(profitLoss * 100) / 100
      }
    });
    
  } catch (error) {
    console.error('Get bet stats error:', error);
    res.status(500).json({ message: 'Failed to get betting statistics' });
  }
});

// Get popular bets (most bet on events)
router.get('/popular/events', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const query = `
      SELECT e.id, e.event_name, e.event_date, e.status,
             t1.name as home_team, t2.name as away_team,
             s.name as sport_name,
             COUNT(b.id) as bet_count,
             SUM(b.bet_amount) as total_wagered
      FROM events e
      LEFT JOIN bets b ON e.id = b.event_id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      JOIN sports s ON e.sport_id = s.id
      WHERE e.status IN ('scheduled', 'live') 
        AND e.event_date > NOW()
      GROUP BY e.id
      ORDER BY bet_count DESC, total_wagered DESC
      LIMIT ?
    `;
    
    // Fix LIMIT issue by embedding value directly in query
    const finalQuery = query.replace('LIMIT ?', `LIMIT ${parseInt(limit)}`);
    const events = await db.query(finalQuery);
    
    res.json({ 
      popularEvents: events,
      events: events  // Para compatibilidad con el frontend
    });
    
  } catch (error) {
    console.error('Get popular events error:', error);
    res.status(500).json({ message: 'Failed to get popular events' });
  }
});

// Get recent bets (for activity feed)
router.get('/recent/activity', authenticateToken, async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const query = `
      SELECT b.id, b.bet_amount, b.potential_payout, b.status, b.placed_at,
             e.event_name, e.event_date,
             t1.name as home_team, t2.name as away_team,
             o.outcome_name, o.odds_value,
             u.username
      FROM bets b
      JOIN events e ON b.event_id = e.id
      JOIN odds o ON b.odds_id = o.id
      JOIN users u ON b.user_id = u.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE b.status IN ('won', 'lost')
      ORDER BY b.settled_at DESC
      LIMIT ?
    `;
    
    const recentBets = await db.query(query, [parseInt(limit)]);
    
    // Anonymize usernames (show only first letter + *)
    const anonymizedBets = recentBets.map(bet => ({
      ...bet,
      username: bet.username.charAt(0) + '*'.repeat(bet.username.length - 1)
    }));
    
    res.json({ recentActivity: anonymizedBets });
    
  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({ message: 'Failed to get recent betting activity' });
  }
});

// Get live bet updates for a specific event
router.get('/live/:eventId', async (req, res) => {
  try {
    const eventId = req.params.eventId;
    
    const query = `
      SELECT COUNT(*) as total_bets,
             SUM(bet_amount) as total_wagered,
             COUNT(CASE WHEN outcome_selected LIKE '%Home%' OR outcome_selected LIKE '%1%' THEN 1 END) as home_bets,
             COUNT(CASE WHEN outcome_selected LIKE '%Away%' OR outcome_selected LIKE '%2%' THEN 1 END) as away_bets,
             COUNT(CASE WHEN outcome_selected LIKE '%Draw%' OR outcome_selected LIKE '%X%' THEN 1 END) as draw_bets,
             AVG(odds_at_bet) as avg_odds
      FROM bets 
      WHERE event_id = ? AND status = 'pending'
    `;
    
    const stats = await db.query(query, [eventId]);
    
    res.json({ liveStats: stats[0] });
    
  } catch (error) {
    console.error('Get live bet stats error:', error);
    res.status(500).json({ message: 'Failed to get live betting statistics' });
  }
});

module.exports = router;