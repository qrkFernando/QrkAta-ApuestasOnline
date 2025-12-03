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

// Configuration for different sports
const SPORTS_CONFIG = {
  1: { name: 'Fútbol', outcomes: ['1 - Local', 'X - Empate', '2 - Visitante'] },
  2: { name: 'Tenis', outcomes: ['Jugador 1', 'Jugador 2'] },
  3: { name: 'Baloncesto', outcomes: ['Local +', 'Visitante +'] },
  4: { name: 'Béisbol', outcomes: ['Local', 'Visitante'] },
  5: { name: 'Hockey', outcomes: ['Local', 'Visitante'] }
};

const MATCH_DURATION = 3; // 3 minutes in minutes

// Generate realistic odds (like a real bookmaker)
function generateOdds(sportId) {
  const config = SPORTS_CONFIG[sportId];
  if (!config) return [];

  const odds = [];
  if (config.outcomes.length === 3) {
    // Football: 1X2 odds
    odds.push({ outcome: '1 - Local', odd: (1.5 + Math.random() * 1.5).toFixed(2) });
    odds.push({ outcome: 'X - Empate', odd: (2.5 + Math.random() * 1.5).toFixed(2) });
    odds.push({ outcome: '2 - Visitante', odd: (1.5 + Math.random() * 1.5).toFixed(2) });
  } else {
    // Others: Winner odds
    odds.push({ outcome: config.outcomes[0], odd: (1.8 + Math.random() * 1.2).toFixed(2) });
    odds.push({ outcome: config.outcomes[1], odd: (1.8 + Math.random() * 1.2).toFixed(2) });
  }

  return odds;
}

// Get random winner
function getRandomWinner(totalOutcomes) {
  return Math.floor(Math.random() * totalOutcomes) + 1;
}

async function populateEvents() {
  const connection = await pool.getConnection();

  try {
    console.log('🔄 Creating bet types...');

    // Create bet types if they don't exist
    const betTypes = [
      { name: 'Ganador del Partido', code: 'WIN', description: 'Apuesta al ganador', sport_id: 1 },
      { name: 'Ganador del Partido', code: 'WIN', description: 'Apuesta al ganador', sport_id: 2 },
      { name: 'Ganador del Partido', code: 'WIN', description: 'Apuesta al ganador', sport_id: 3 },
      { name: 'Ganador del Partido', code: 'WIN', description: 'Apuesta al ganador', sport_id: 4 },
      { name: 'Ganador del Partido', code: 'WIN', description: 'Apuesta al ganador', sport_id: 5 },
    ];

    for (const btType of betTypes) {
      await connection.query(
        `INSERT IGNORE INTO bet_types (name, code, description, sport_id, created_at) 
        VALUES (?, ?, ?, ?, NOW())`,
        [btType.name, btType.code + btType.sport_id, btType.description, btType.sport_id]
      );
    }

    console.log('✅ Bet types created!');
    console.log('🔄 Populating events...');

    // Get all sports
    const [sports] = await connection.query('SELECT id FROM sports WHERE id BETWEEN 1 AND 5');

    for (const sport of sports) {
      const sportId = sport.id;
      const config = SPORTS_CONFIG[sportId];

      // Get teams for this sport
      const [teams] = await connection.query(
        'SELECT id FROM teams WHERE sport_id = ? LIMIT 12',
        [sportId]
      );

      if (teams.length < 2) {
        console.log(`⚠️  Not enough teams for sport ${sportId}`);
        continue;
      }

      // Create 11 events (3 minutes apart)
      for (let i = 0; i < 11; i++) {
        const team1 = teams[Math.floor(Math.random() * teams.length)];
        let team2 = teams[Math.floor(Math.random() * teams.length)];

        // Ensure different teams
        while (team2.id === team1.id) {
          team2 = teams[Math.floor(Math.random() * teams.length)];
        }

        const eventDate = new Date(Date.now() + i * MATCH_DURATION * 60 * 1000);

        const eventResult = await connection.query(
          `INSERT INTO events 
          (sport_id, home_team_id, away_team_id, event_name, event_date, status, created_at) 
          VALUES (?, ?, ?, ?, ?, 'scheduled', NOW())`,
          [
            sportId,
            team1.id,
            team2.id,
            `${team1.name} vs ${team2.name}`,
            eventDate
          ]
        );

        const eventId = eventResult[0].insertId;

        // Get the bet type ID for this sport
        const [betTypeResult] = await connection.query(
          'SELECT id FROM bet_types WHERE sport_id = ? LIMIT 1',
          [sportId]
        );

        if (!betTypeResult.length) {
          console.log(`⚠️  No bet type for sport ${sportId}`);
          continue;
        }

        const betTypeId = betTypeResult[0].id;

        // Add odds for this event
        const odds = generateOdds(sportId);
        for (const odd of odds) {
          await connection.query(
            `INSERT INTO odds (event_id, bet_type_id, outcome_name, odds_value, created_at) 
            VALUES (?, ?, ?, ?, NOW())`,
            [eventId, betTypeId, odd.outcome, odd.odd]
          );
        }

        console.log(`✅ Created event: ${eventId}`);
      }
    }

    console.log('✅ All events populated successfully!');
  } catch (error) {
    console.error('❌ Error populating events:', error);
  } finally {
    connection.release();
    pool.end();
  }
}

// Run the population
populateEvents();
