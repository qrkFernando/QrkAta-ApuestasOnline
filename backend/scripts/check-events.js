const { connectDB, db } = require('../config/database');

async function checkEvents() {
  try {
    await connectDB();
    
    // Obtener todos los eventos
    const events = await db.query('SELECT id, event_name, event_date, status FROM events ORDER BY event_date');
    console.log('📅 Eventos en la base de datos:');
    events.forEach(e => {
      console.log(`${e.id}: ${e.event_name} - ${e.event_date} - ${e.status}`);
    });
    
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    console.log(`\n🕐 Rango de búsqueda:`);
    console.log(`Ahora: ${now.toISOString()}`);
    console.log(`En 24h: ${in24h.toISOString()}`);
    
    // Buscar eventos próximos
    const upcoming = await db.query(`
      SELECT id, event_name, event_date, status 
      FROM events 
      WHERE status = 'scheduled' 
        AND event_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 24 HOUR)
      ORDER BY event_date
    `);
    
    console.log(`\n🔜 Eventos próximos encontrados: ${upcoming.length}`);
    upcoming.forEach(e => {
      console.log(`- ${e.event_name} (${e.event_date})`);
    });
    
    // También buscar eventos en vivo
    const live = await db.query(`SELECT id, event_name, status FROM events WHERE status = 'live'`);
    console.log(`\n🔴 Eventos en vivo: ${live.length}`);
    live.forEach(e => {
      console.log(`- ${e.event_name}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkEvents();