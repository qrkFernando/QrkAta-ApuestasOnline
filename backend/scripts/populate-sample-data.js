const { db } = require('../config/database');

async function populateSampleData() {
  try {
    await db.connect();
    console.log('🔄 Poblando base de datos con datos de muestra...');

    // Verificar si ya hay suficientes datos
    const eventCount = await db.query('SELECT COUNT(*) as count FROM events');
    if (eventCount[0].count > 20) {
      console.log('✅ La base de datos ya tiene suficientes eventos');
      return;
    }

    // Obtener deportes existentes
    const sports = await db.query('SELECT * FROM sports ORDER BY id');
    console.log('Deportes encontrados:', sports.length);

    // Crear equipos adicionales si no existen
    const teams = [
      // Fútbol
      { name: 'Real Madrid', sport_id: 1, country: 'España', logo_url: '/images/teams/real-madrid.png' },
      { name: 'Barcelona', sport_id: 1, country: 'España', logo_url: '/images/teams/barcelona.png' },
      { name: 'Manchester United', sport_id: 1, country: 'Inglaterra', logo_url: '/images/teams/manchester-united.png' },
      { name: 'Liverpool', sport_id: 1, country: 'Inglaterra', logo_url: '/images/teams/liverpool.png' },
      { name: 'Bayern Munich', sport_id: 1, country: 'Alemania', logo_url: '/images/teams/bayern-munich.png' },
      { name: 'PSG', sport_id: 1, country: 'Francia', logo_url: '/images/teams/psg.png' },
      { name: 'AC Milan', sport_id: 1, country: 'Italia', logo_url: '/images/teams/ac-milan.png' },
      { name: 'Juventus', sport_id: 1, country: 'Italia', logo_url: '/images/teams/juventus.png' },
      
      // Baloncesto
      { name: 'Los Angeles Lakers', sport_id: 2, country: 'USA', logo_url: '/images/teams/lakers.png' },
      { name: 'Golden State Warriors', sport_id: 2, country: 'USA', logo_url: '/images/teams/warriors.png' },
      { name: 'Boston Celtics', sport_id: 2, country: 'USA', logo_url: '/images/teams/celtics.png' },
      { name: 'Miami Heat', sport_id: 2, country: 'USA', logo_url: '/images/teams/heat.png' },
      
      // Tenis (jugadores individuales como "equipos")
      { name: 'Novak Djokovic', sport_id: 3, country: 'Serbia', logo_url: '/images/players/djokovic.png' },
      { name: 'Rafael Nadal', sport_id: 3, country: 'España', logo_url: '/images/players/nadal.png' },
      { name: 'Carlos Alcaraz', sport_id: 3, country: 'España', logo_url: '/images/players/alcaraz.png' },
      { name: 'Jannik Sinner', sport_id: 3, country: 'Italia', logo_url: '/images/players/sinner.png' }
    ];

    for (const team of teams) {
      try {
        await db.query(
          'INSERT IGNORE INTO teams (name, sport_id, country, logo_url) VALUES (?, ?, ?, ?)',
          [team.name, team.sport_id, team.country, team.logo_url]
        );
      } catch (error) {
        console.log(`Equipo ${team.name} ya existe`);
      }
    }

    // Obtener todos los equipos
    const allTeams = await db.query('SELECT * FROM teams ORDER BY sport_id, name');
    console.log('Equipos creados/encontrados:', allTeams.length);

    // Crear eventos para los próximos días
    const events = [];
    const now = new Date();

    // Eventos de fútbol
    const footballTeams = allTeams.filter(t => t.sport_id === 1);
    if (footballTeams.length >= 8) {
      for (let i = 0; i < 12; i++) {
        const eventDate = new Date(now);
        eventDate.setHours(now.getHours() + (i * 6) + Math.random() * 48);
        
        const homeTeam = footballTeams[Math.floor(Math.random() * footballTeams.length)];
        let awayTeam = footballTeams[Math.floor(Math.random() * footballTeams.length)];
        while (awayTeam.id === homeTeam.id) {
          awayTeam = footballTeams[Math.floor(Math.random() * footballTeams.length)];
        }

        events.push({
          event_name: `${homeTeam.name} vs ${awayTeam.name}`,
          sport_id: 1,
          home_team_id: homeTeam.id,
          away_team_id: awayTeam.id,
          event_date: eventDate.toISOString().slice(0, 19).replace('T', ' '),
          status: Math.random() > 0.8 ? 'live' : 'scheduled'
        });
      }
    }

    // Eventos de baloncesto
    const basketballTeams = allTeams.filter(t => t.sport_id === 2);
    if (basketballTeams.length >= 4) {
      for (let i = 0; i < 8; i++) {
        const eventDate = new Date(now);
        eventDate.setHours(now.getHours() + (i * 8) + Math.random() * 72);
        
        const homeTeam = basketballTeams[Math.floor(Math.random() * basketballTeams.length)];
        let awayTeam = basketballTeams[Math.floor(Math.random() * basketballTeams.length)];
        while (awayTeam.id === homeTeam.id) {
          awayTeam = basketballTeams[Math.floor(Math.random() * basketballTeams.length)];
        }

        events.push({
          event_name: `${homeTeam.name} vs ${awayTeam.name}`,
          sport_id: 2,
          home_team_id: homeTeam.id,
          away_team_id: awayTeam.id,
          event_date: eventDate.toISOString().slice(0, 19).replace('T', ' '),
          status: Math.random() > 0.9 ? 'live' : 'scheduled'
        });
      }
    }

    // Eventos de tenis
    const tennisPlayers = allTeams.filter(t => t.sport_id === 3);
    if (tennisPlayers.length >= 4) {
      for (let i = 0; i < 6; i++) {
        const eventDate = new Date(now);
        eventDate.setHours(now.getHours() + (i * 12) + Math.random() * 96);
        
        const player1 = tennisPlayers[Math.floor(Math.random() * tennisPlayers.length)];
        let player2 = tennisPlayers[Math.floor(Math.random() * tennisPlayers.length)];
        while (player2.id === player1.id) {
          player2 = tennisPlayers[Math.floor(Math.random() * tennisPlayers.length)];
        }

        events.push({
          event_name: `${player1.name} vs ${player2.name}`,
          sport_id: 3,
          home_team_id: player1.id,
          away_team_id: player2.id,
          event_date: eventDate.toISOString().slice(0, 19).replace('T', ' '),
          status: 'scheduled'
        });
      }
    }

    // Insertar eventos
    for (const event of events) {
      try {
        const result = await db.query(
          'INSERT INTO events (event_name, sport_id, home_team_id, away_team_id, event_date, status) VALUES (?, ?, ?, ?, ?, ?)',
          [event.event_name, event.sport_id, event.home_team_id, event.away_team_id, event.event_date, event.status]
        );
        
        const eventId = result.insertId;
        
        // Crear cuotas para cada evento
        const betTypes = await db.query('SELECT * FROM bet_types WHERE sport_id = ? OR sport_id IS NULL', [event.sport_id]);
        
        for (const betType of betTypes) {
          if (betType.code === 'match_winner') {
            // Cuotas para ganador del partido
            const homeOdds = 1.5 + Math.random() * 2; // 1.5 - 3.5
            const awayOdds = 1.5 + Math.random() * 2;
            
            await db.query(
              'INSERT INTO odds (event_id, bet_type_id, outcome_name, odds_value) VALUES (?, ?, ?, ?)',
              [eventId, betType.id, 'Local', homeOdds.toFixed(2)]
            );
            
            await db.query(
              'INSERT INTO odds (event_id, bet_type_id, outcome_name, odds_value) VALUES (?, ?, ?, ?)',
              [eventId, betType.id, 'Visitante', awayOdds.toFixed(2)]
            );
            
            if (event.sport_id !== 3) { // No empate en tenis
              const drawOdds = 2.5 + Math.random() * 2;
              await db.query(
                'INSERT INTO odds (event_id, bet_type_id, outcome_name, odds_value) VALUES (?, ?, ?, ?)',
                [eventId, betType.id, 'Empate', drawOdds.toFixed(2)]
              );
            }
          }
        }
        
      } catch (error) {
        console.error('Error creando evento:', event.event_name, error.message);
      }
    }

    console.log('✅ Datos de muestra creados exitosamente');
    console.log(`📊 ${events.length} eventos creados`);
    
    // Verificar datos finales
    const finalEventCount = await db.query('SELECT COUNT(*) as count FROM events');
    console.log(`📈 Total de eventos en BD: ${finalEventCount[0].count}`);

  } catch (error) {
    console.error('❌ Error poblando datos:', error);
  } finally {
    process.exit(0);
  }
}

populateSampleData();