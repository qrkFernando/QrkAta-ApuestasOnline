const { connectDB, db } = require('../config/database');

async function updateEventDates() {
  try {
    console.log('🔄 Actualizando fechas de eventos...');
    
    await connectDB();
    
    const now = new Date();
    const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
    const inThreeHours = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const inSixHours = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    const inTwentyHours = new Date(now.getTime() + 20 * 60 * 60 * 1000);
    const inFiveMinutes = new Date(now.getTime() + 5 * 60 * 1000);
    
    // Actualizar algunos eventos para que estén en las próximas 24 horas
    const updates = [
      { id: 1, date: inThreeHours, status: 'scheduled' }, // Real Madrid vs Barcelona
      { id: 4, date: inSixHours, status: 'scheduled' }, // Lakers vs Warriors
      { id: 6, date: inTwentyHours, status: 'scheduled' }, // Djokovic vs Nadal
      { id: 2, date: inOneHour, status: 'scheduled' }, // Alianza Lima vs Universitario
      
      // Crear un evento en vivo para demostración
      { id: 5, date: inFiveMinutes, status: 'live' } // Bulls vs Celtics
    ];
    
    for (const update of updates) {
      await db.query(
        'UPDATE events SET event_date = ?, status = ? WHERE id = ?',
        [update.date, update.status, update.id]
      );
      console.log(`✅ Evento ${update.id} actualizado`);
    }
    
    console.log('🎉 Fechas de eventos actualizadas correctamente!');
    
  } catch (error) {
    console.error('❌ Error actualizando eventos:', error);
    throw error;
  }
}

async function main() {
  try {
    await updateEventDates();
    console.log('✅ Script completado!');
    process.exit(0);
  } catch (error) {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { updateEventDates };