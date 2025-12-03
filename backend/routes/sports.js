const express = require('express');
const { db } = require('../config/database');
const { optionalAuth } = require('../middleware/auth');
const { validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get all sports
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT s.*, COUNT(e.id) as event_count
      FROM sports s
      LEFT JOIN events e ON s.id = e.sport_id AND e.status IN ('scheduled', 'live')
      WHERE s.is_active = TRUE
      GROUP BY s.id
      ORDER BY s.name
    `;
    
    const sports = await db.query(query);
    
    res.json({ sports });
    
  } catch (error) {
    console.error('Get sports error:', error);
    res.status(500).json({ message: 'Failed to get sports' });
  }
});

// Get upcoming events (next 24 hours) - MUST BE BEFORE /:sportId/events
router.get('/upcoming/events', async (req, res) => {
  try {
    console.log('🔜 Upcoming events endpoint called');
    const { limit = 10 } = req.query;
    console.log('Limit:', limit);
    
    // Simplificar la consulta sin usar LIMIT con parámetros preparados
    const query = `
      SELECT e.*, s.name as sport_name,
             t1.name as home_team, t1.logo_url as home_team_logo,
             t2.name as away_team, t2.logo_url as away_team_logo
      FROM events e
      JOIN sports s ON e.sport_id = s.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE e.status = 'scheduled' 
        AND e.event_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 24 HOUR)
      ORDER BY e.event_date ASC
      LIMIT ${parseInt(limit)}
    `;
    
    console.log('Executing query:', query);
    
    const upcomingEvents = await db.query(query);
    console.log('Found upcoming events:', upcomingEvents.length);
    
    res.json({ 
      upcomingEvents,
      events: upcomingEvents  // Para compatibilidad con el frontend
    });
    
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json({ message: 'Failed to get upcoming events' });
  }
});

// Get live events - MUST BE BEFORE /:sportId/events  
router.get('/live/events', async (req, res) => {
  try {
    const query = `
      SELECT e.*, s.name as sport_name,
             t1.name as home_team, t2.name as away_team,
             COUNT(DISTINCT b.id) as bet_count
      FROM events e
      JOIN sports s ON e.sport_id = s.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      LEFT JOIN bets b ON e.id = b.event_id AND b.status = 'pending'
      WHERE e.status = 'live'
      GROUP BY e.id
      ORDER BY e.event_date DESC
      LIMIT 20
    `;
    
    const liveEvents = await db.query(query);
    
    res.json({ 
      liveEvents,
      events: liveEvents  // Para compatibilidad con el frontend
    });
    
  } catch (error) {
    console.error('Get live events error:', error);
    res.status(500).json({ message: 'Failed to get live events' });
  }
});

// Search events - MUST BE BEFORE /:sportId/events
router.get('/search/events', validatePagination, async (req, res) => {
  try {
    const { q, sport, date } = req.query;
    const { page, limit, offset } = req.pagination;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters long' });
    }
    
    let query = `
      SELECT e.*, s.name as sport_name,
             t1.name as home_team, t2.name as away_team,
             MATCH(e.event_name) AGAINST(? IN NATURAL LANGUAGE MODE) as relevance
      FROM events e
      JOIN sports s ON e.sport_id = s.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE (
        MATCH(e.event_name) AGAINST(? IN NATURAL LANGUAGE MODE)
        OR e.event_name LIKE ?
        OR t1.name LIKE ?
        OR t2.name LIKE ?
      )
    `;
    
    const searchTerm = q.trim();
    const likeTerm = `%${searchTerm}%`;
    const params = [searchTerm, searchTerm, likeTerm, likeTerm, likeTerm];
    
    if (sport) {
      query += ' AND s.code = ?';
      params.push(sport);
    }
    
    if (date) {
      query += ' AND DATE(e.event_date) = ?';
      params.push(date);
    }
    
    query += ' ORDER BY relevance DESC, e.event_date ASC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    const events = await db.query(query, params);
    
    res.json({
      events,
      pagination: {
        page,
        limit,
        hasNextPage: events.length === limit,
        hasPrevPage: page > 1
      }
    });
    
  } catch (error) {
    console.error('Search events error:', error);
    res.status(500).json({ message: 'Failed to search events' });
  }
});

// Get events by sport
router.get('/:sportId/events', optionalAuth, validatePagination, async (req, res) => {
  try {
    const sportId = parseInt(req.params.sportId);
    const { page, limit, offset } = req.pagination;
    const { status, upcoming } = req.query;
    
    // Simple query without complex joins for now
    let query = `
      SELECT e.*, s.name as sport_name,
             t1.name as home_team, t1.logo_url as home_team_logo,
             t2.name as away_team, t2.logo_url as away_team_logo
      FROM events e
      JOIN sports s ON e.sport_id = s.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE e.sport_id = ?
    `;
    
    const params = [sportId];
    
    if (status && ['scheduled', 'live', 'finished'].includes(status)) {
      query += ' AND e.status = ?';
      params.push(status);
    }
    
    if (upcoming === 'true') {
      query += ' AND e.event_date > NOW()';
    }
    
    query += ` ORDER BY e.event_date ASC LIMIT ${limit} OFFSET ${offset}`;
    // params.push(limit, offset); // Use string interpolation instead of params for LIMIT/OFFSET
    
    console.log('Query:', query);
    console.log('Params:', params);
    
    const events = await db.query(query, params);
    
    // Simple count query
    let countQuery = `SELECT COUNT(*) as total FROM events e WHERE e.sport_id = ?`;
    const countParams = [sportId];
    
    if (status && ['scheduled', 'live', 'finished'].includes(status)) {
      countQuery += ' AND e.status = ?';
      countParams.push(status);
    }
    
    if (upcoming === 'true') {
      countQuery += ' AND e.event_date > NOW()';
    }
    
    const countResult = await db.query(countQuery, countParams);
    const total = countResult[0].total;
    
    res.json({
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: offset + limit < total,
        hasPrevPage: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get sport events error:', error);
    res.status(500).json({ message: 'Failed to get sport events' });
  }
});

// Get event details with odds
router.get('/events/:eventId', optionalAuth, async (req, res) => {
  try {
    const eventId = req.params.eventId;
    
    // Get event details
    const eventQuery = `
      SELECT e.*, s.name as sport_name, s.code as sport_code,
             t1.name as home_team, t1.logo_url as home_team_logo, t1.country as home_country,
             t2.name as away_team, t2.logo_url as away_team_logo, t2.country as away_country
      FROM events e
      JOIN sports s ON e.sport_id = s.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE e.id = ?
    `;
    
    const events = await db.query(eventQuery, [eventId]);
    
    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    const event = events[0];
    
    // Get odds for the event
    const oddsQuery = `
      SELECT o.*, bt.name as bet_type_name, bt.code as bet_type_code, bt.description as bet_type_description
      FROM odds o
      JOIN bet_types bt ON o.bet_type_id = bt.id
      WHERE o.event_id = ? AND o.is_active = TRUE
      ORDER BY bt.id, o.odds_value
    `;
    
    const odds = await db.query(oddsQuery, [eventId]);
    
    // Group odds by bet type
    const oddsByType = {};
    odds.forEach(odd => {
      if (!oddsByType[odd.bet_type_code]) {
        oddsByType[odd.bet_type_code] = {
          id: odd.bet_type_id,
          name: odd.bet_type_name,
          code: odd.bet_type_code,
          description: odd.bet_type_description,
          odds: []
        };
      }
      
      oddsByType[odd.bet_type_code].odds.push({
        id: odd.id,
        outcomeName: odd.outcome_name,
        oddsValue: parseFloat(odd.odds_value),
        isActive: odd.is_active,
        createdAt: odd.created_at,
        updatedAt: odd.updated_at
      });
    });
    
    // Get betting statistics for this event
    const statsQuery = `
      SELECT 
        COUNT(*) as total_bets,
        SUM(bet_amount) as total_wagered,
        AVG(bet_amount) as avg_bet_amount,
        COUNT(DISTINCT user_id) as unique_bettors
      FROM bets 
      WHERE event_id = ? AND status = 'pending'
    `;
    
    const statsResult = await db.query(statsQuery, [eventId]);
    const bettingStats = statsResult[0];
    
    res.json({
      event: {
        ...event,
        bettingStats: {
          totalBets: parseInt(bettingStats.total_bets) || 0,
          totalWagered: parseFloat(bettingStats.total_wagered) || 0,
          averageBet: parseFloat(bettingStats.avg_bet_amount) || 0,
          uniqueBettors: parseInt(bettingStats.unique_bettors) || 0
        }
      },
      odds: Object.values(oddsByType)
    });
    
  } catch (error) {
    console.error('Get event details error:', error);
    res.status(500).json({ message: 'Failed to get event details' });
  }
});

// Get odds for an event
router.get('/events/:eventId/odds', async (req, res) => {
  try {
    const eventId = req.params.eventId;
    
    // Get odds for the event
    const oddsQuery = `
      SELECT o.*, bt.name as bet_type_name, bt.code as bet_type_code
      FROM odds o
      JOIN bet_types bt ON o.bet_type_id = bt.id
      WHERE o.event_id = ? AND o.is_active = TRUE
      ORDER BY o.id ASC
    `;
    
    const odds = await db.query(oddsQuery, [eventId]);
    
    if (odds.length === 0) {
      return res.json({ odds: [] });
    }
    
    // Format the odds
    const formattedOdds = odds.map(odd => ({
      id: odd.id,
      event_id: odd.event_id,
      outcome_name: odd.outcome_name,
      odds_value: parseFloat(odd.odds_value),
      bet_type_id: odd.bet_type_id,
      bet_type_name: odd.bet_type_name,
      is_active: odd.is_active
    }));
    
    res.json({ odds: formattedOdds });
    
  } catch (error) {
    console.error('Get event odds error:', error);
    res.status(500).json({ message: 'Failed to get event odds' });
  }
});

// Get bet types for a sport
router.get('/:sportId/bet-types', async (req, res) => {
  try {
    const sportId = req.params.sportId;
    
    const query = `
      SELECT * FROM bet_types 
      WHERE (sport_id = ? OR sport_id IS NULL) AND is_active = TRUE
      ORDER BY name
    `;
    
    const betTypes = await db.query(query, [sportId]);
    
    res.json({ betTypes });
    
  } catch (error) {
    console.error('Get bet types error:', error);
    res.status(500).json({ message: 'Failed to get bet types' });
  }
});

module.exports = router;