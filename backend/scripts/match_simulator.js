const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sports_betting_db',
  waitForConnections: true,
  connectionLimit: 10,
});

const MATCH_DURATION = 3 * 60 * 1000; // 3 minutes in milliseconds

// Get random result
function getRandomResult() {
  const results = ['home_win', 'away_win', 'draw'];
  return results[Math.floor(Math.random() * results.length)];
}

// Check and update match statuses
async function updateMatchStatuses() {
  const connection = await pool.getConnection();

  try {
    const now = new Date();

    // Find events that should be live
    const [scheduledEvents] = await connection.query(
      `SELECT e.*, t1.name as home_team, t2.name as away_team
       FROM events e
       LEFT JOIN teams t1 ON e.home_team_id = t1.id
       LEFT JOIN teams t2 ON e.away_team_id = t2.id
       WHERE e.status = 'scheduled' 
       AND e.event_date <= NOW()
       LIMIT 10`
    );

    for (const event of scheduledEvents) {
      // Update to live
      await connection.query(
        'UPDATE events SET status = ? WHERE id = ?',
        ['live', event.id]
      );
      console.log(`🔴 LIVE: ${event.home_team} vs ${event.away_team}`);
    }

    // Find events that should be finished
    const [liveEvents] = await connection.query(
      `SELECT e.*, t1.name as home_team, t2.name as away_team
       FROM events e
       LEFT JOIN teams t1 ON e.home_team_id = t1.id
       LEFT JOIN teams t2 ON e.away_team_id = t2.id
       WHERE e.status = 'live' 
       AND e.event_date <= DATE_SUB(NOW(), INTERVAL 3 MINUTE)
       LIMIT 10`
    );

    for (const event of liveEvents) {
      const result = getRandomResult();

      // Update event
      await connection.query(
        'UPDATE events SET status = ?, result = ? WHERE id = ?',
        ['finished', result, event.id]
      );

      // Resolve bets
      await resolveBets(connection, event.id, result);

      console.log(`✅ FINISHED: ${event.home_team} vs ${event.away_team} - Result: ${result}`);
    }
  } catch (error) {
    console.error('❌ Error updating match statuses:', error);
  } finally {
    connection.release();
  }
}

// Resolve pending bets for a finished event
async function resolveBets(connection, eventId, result) {
  try {
    const resultMap = {
      'home_win': '1 - Local',
      'away_win': '2 - Visitante',
      'draw': 'X - Empate'
    };

    const winningOutcome = resultMap[result];

    // Get all pending bets for this event
    const [pendingBets] = await connection.query(
      `SELECT b.*, o.odds_value FROM bets b
       JOIN odds o ON b.odds_id = o.id
       WHERE b.event_id = ? AND b.status = 'pending'`,
      [eventId]
    );

    for (const bet of pendingBets) {
      if (bet.outcome_selected === winningOutcome) {
        // Bet won
        const payout = bet.bet_amount * bet.odds_value;
        
        await connection.query(
          `UPDATE bets SET status = ?, settled_at = NOW(), payout_amount = ? WHERE id = ?`,
          ['won', payout, bet.id]
        );

        // Add to user balance
        await connection.query(
          `UPDATE users SET balance = balance + ? WHERE id = ?`,
          [payout, bet.user_id]
        );

        // Add transaction
        await connection.query(
          `INSERT INTO transactions (user_id, transaction_type, amount, balance_after, status)
          SELECT ?, 'bet_win', ?, balance, 'completed' FROM users WHERE id = ?`,
          [bet.user_id, payout, bet.user_id]
        );

        console.log(`  💰 User ${bet.user_id} won €${payout}`);
      } else {
        // Bet lost
        await connection.query(
          `UPDATE bets SET status = ?, settled_at = NOW(), payout_amount = 0 WHERE id = ?`,
          ['lost', bet.id]
        );

        console.log(`  ❌ User ${bet.user_id} lost €${bet.bet_amount}`);
      }
    }
  } catch (error) {
    console.error('❌ Error resolving bets:', error);
  }
}

// Start the simulation
async function start() {
  console.log('🎮 Sports Betting Simulator Started');
  console.log('⏰ Checking matches every 30 seconds...\n');

  // Check immediately
  await updateMatchStatuses();

  // Check every 30 seconds
  setInterval(async () => {
    await updateMatchStatuses();
  }, 30000);
}

start().catch(console.error);
