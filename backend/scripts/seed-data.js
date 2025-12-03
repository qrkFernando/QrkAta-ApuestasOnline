const bcrypt = require('bcryptjs');
const { db, connectDB } = require('../config/database');

const seedData = async () => {
  try {
    console.log('🌱 Iniciando inserción de datos de ejemplo...');
    
    // Conectar a la base de datos
    await connectDB();

    // 1. Insertar deportes
    console.log('📊 Insertando deportes...');
    await db.query('DELETE FROM sports');
    await db.query('ALTER TABLE sports AUTO_INCREMENT = 1');
    
    const sports = [
      ['Fútbol', 'FB', 'Fútbol profesional y amateur'],
      ['Básquetbol', 'BB', 'Básquetbol profesional'], 
      ['Tenis', 'TN', 'Tenis individual y dobles'],
      ['Vóleibol', 'VB', 'Vóleibol indoor y playa'],
      ['Béisbol', 'BS', 'Béisbol profesional']
    ];
    
    for (const [name, code, description] of sports) {
      await db.query(
        'INSERT INTO sports (name, code, description) VALUES (?, ?, ?)',
        [name, code, description]
      );
    }

    // 2. Insertar equipos
    console.log('⚽ Insertando equipos...');
    await db.query('DELETE FROM teams');
    await db.query('ALTER TABLE teams AUTO_INCREMENT = 1');
    
    const teams = [
      // Fútbol equipos
      ['Real Madrid', 1, 'España', null],
      ['Barcelona', 1, 'España', null],
      ['Alianza Lima', 1, 'Perú', null],
      ['Universitario', 1, 'Perú', null],
      ['Sporting Cristal', 1, 'Perú', null],
      ['Melgar', 1, 'Perú', null],
      
      // Básquetbol equipos
      ['Lakers', 2, 'USA', null],
      ['Warriors', 2, 'USA', null],
      ['Bulls', 2, 'USA', null],
      ['Celtics', 2, 'USA', null],
      
      // Tenis (jugadores individuales)
      ['Novak Djokovic', 3, 'Serbia', null],
      ['Rafael Nadal', 3, 'España', null],
      ['Carlos Alcaraz', 3, 'España', null],
      ['Jannik Sinner', 3, 'Italia', null]
    ];
    
    for (const [name, sportId, country, logoUrl] of teams) {
      await db.query(
        'INSERT INTO teams (name, sport_id, country, logo_url) VALUES (?, ?, ?, ?)',
        [name, sportId, country, logoUrl]
      );
    }

    // 3. Insertar eventos
    console.log('🏆 Insertando eventos...');
    await db.query('DELETE FROM events');
    await db.query('ALTER TABLE events AUTO_INCREMENT = 1');
    
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const dayAfter = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const events = [
      // Fútbol
      ['Real Madrid vs Barcelona', 1, 1, 2, tomorrow, 'scheduled', 0, 0],
      ['Alianza Lima vs Universitario', 1, 3, 4, dayAfter, 'scheduled', 0, 0],
      ['Sporting Cristal vs Melgar', 1, 5, 6, nextWeek, 'scheduled', 0, 0],
      
      // Básquetbol
      ['Lakers vs Warriors', 2, 7, 8, tomorrow, 'scheduled', 0, 0],
      ['Bulls vs Celtics', 2, 9, 10, dayAfter, 'scheduled', 0, 0],
      
      // Tenis
      ['Djokovic vs Nadal', 3, 11, 12, tomorrow, 'scheduled', 0, 0],
      ['Alcaraz vs Sinner', 3, 13, 14, dayAfter, 'scheduled', 0, 0]
    ];
    
    for (const [name, sportId, homeTeamId, awayTeamId, eventDate, status, homeScore, awayScore] of events) {
      await db.query(`
        INSERT INTO events (event_name, sport_id, home_team_id, away_team_id, 
                           event_date, status, home_score, away_score) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [name, sportId, homeTeamId, awayTeamId, eventDate, status, homeScore, awayScore]);
    }

    // 4. Insertar tipos de apuesta
    console.log('🎯 Insertando tipos de apuesta...');
    await db.query('DELETE FROM bet_types');
    await db.query('ALTER TABLE bet_types AUTO_INCREMENT = 1');
    
    const betTypes = [
      ['Resultado del Partido', 'match_result', 'Ganador del encuentro', null],
      ['Total de Goles', 'total_goals', 'Más o menos goles', 1],
      ['Total de Puntos', 'total_points', 'Más o menos puntos', 2]
    ];
    
    for (const [name, code, description, sportId] of betTypes) {
      await db.query(
        'INSERT INTO bet_types (name, code, description, sport_id) VALUES (?, ?, ?, ?)',
        [name, code, description, sportId]
      );
    }

    // 5. Insertar cuotas (odds)
    console.log('💰 Insertando cuotas...');
    await db.query('DELETE FROM odds');
    await db.query('ALTER TABLE odds AUTO_INCREMENT = 1');
    
    // Obtener eventos y tipos de apuesta insertados
    const eventResults = await db.query('SELECT id FROM events');
    const matchResultType = await db.query('SELECT id FROM bet_types WHERE code = "match_result"');
    
    for (const event of eventResults) {
      if (matchResultType.length > 0) {
        const betTypeId = matchResultType[0].id;
        
        // Cuotas para resultado del partido (1X2)
        await db.query(`
          INSERT INTO odds (event_id, bet_type_id, outcome_name, odds_value, is_active) 
          VALUES 
          (?, ?, 'Local', ?, TRUE),
          (?, ?, 'Empate', ?, TRUE),
          (?, ?, 'Visitante', ?, TRUE)
        `, [
          event.id, betTypeId, (2.1 + Math.random() * 1.5).toFixed(2),
          event.id, betTypeId, (3.2 + Math.random() * 0.8).toFixed(2), 
          event.id, betTypeId, (2.8 + Math.random() * 1.2).toFixed(2)
        ]);
      }
    }

    // 6. Crear usuario de prueba
    console.log('👤 Creando usuario de prueba...');
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    try {
      await db.query(`
        INSERT INTO users (first_name, last_name, username, email, password_hash, balance, status, email_verified) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, ['Test', 'User', 'testuser', 'test@qrkata.com', hashedPassword, 1000.00, 'active', true]);
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') {
        throw error;
      }
      console.log('ℹ️  Usuario de prueba ya existe');
    }

    console.log('✅ Datos de ejemplo insertados correctamente!');
    console.log('📝 Usuario de prueba: test@qrkata.com / 123456');
    console.log('💰 Saldo inicial: $1000');
    
  } catch (error) {
    console.error('❌ Error insertando datos:', error);
    throw error;
  }
};

// Ejecutar si se llama directamente
if (require.main === module) {
  seedData()
    .then(() => {
      console.log('🎉 Proceso completado!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Error fatal:', error);
      process.exit(1);
    });
}

module.exports = { seedData };