import React, { useState, useEffect } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { apiService } from '../services/api';
import { Sport, Event } from '../types';
import BetCard from '../components/BetCard';

const Sports: React.FC = () => {
  const [selectedSport, setSelectedSport] = useState<number>(1);
  const [events, setEvents] = useState<Event[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);
  const [oddsByEvent, setOddsByEvent] = useState<{[key: number]: any[]}>({});

  useEffect(() => {
    loadSportsData();
  }, []);

  useEffect(() => {
    if (selectedSport) {
      loadSportEvents();
    }

    // Refresh every 10 seconds
    const interval = setInterval(() => {
      if (selectedSport) {
        loadSportEvents(true);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [selectedSport]);

  const loadSportsData = async () => {
    try {
      const response = await apiService.getSports();
      const sportsData = response.data.sports || [];
      setSports(sportsData);
      if (sportsData.length > 0) {
        setSelectedSport(sportsData[0].id);
      }
    } catch (error) {
      console.error('Error loading sports:', error);
    }
  };

  const loadSportEvents = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const response = await apiService.getSportEvents(selectedSport, { limit: 50 });
      const eventsData = response.data.events || [];
      setEvents(eventsData);

      // Load odds for each event
      const oddsData: {[key: number]: any[]} = {};
      for (const event of eventsData) {
        try {
          const oddsResponse = await apiService.getEventOdds(event.id);
          oddsData[event.id] = oddsResponse.data.odds || [];
        } catch (err) {
          console.error('Error loading odds for event', event.id, err);
          oddsData[event.id] = [];
        }
      }
      setOddsByEvent(oddsData);
    } catch (error) {
      console.error('Error loading sport events:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleBetPlaced = () => {
    loadSportEvents(true);
  };

  const getSportIcon = (sportId: number) => {
    const icons: {[key: number]: string} = {
      1: '⚽',
      2: '🎾',
      3: '🏀',
      4: '⚾',
      5: '🏒'
    };
    return icons[sportId] || '🎯';
  };

  const eventsByStatus = {
    live: events.filter((e) => e.status === 'live'),
    scheduled: events.filter((e) => e.status === 'scheduled'),
    finished: events.filter((e) => e.status === 'finished')
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-emerald-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-white flex items-center space-x-3">
                <Activity className="w-10 h-10 text-emerald-400" />
                <span>Apostar en Vivo</span>
              </h1>
              <p className="text-gray-400 mt-2">Selecciona un deporte y elige tu apuesta</p>
            </div>
            <button
              onClick={() => loadSportEvents()}
              className="p-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg transition"
              title="Refrescar eventos"
            >
              <RotateCcw className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Sports Tabs */}
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {sports.map((sport) => (
              <button
                key={sport.id}
                onClick={() => setSelectedSport(sport.id)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  selectedSport === sport.id
                    ? 'bg-emerald-600 text-white shadow-lg scale-105'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <span className="mr-2">{getSportIcon(sport.id)}</span>
                {sport.name}
              </button>
            ))}
          </div>
        </div>

        {/* Live Events Section */}
        {eventsByStatus.live.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
              <span>Eventos en Vivo</span>
              <span className="text-sm text-gray-400">({eventsByStatus.live.length})</span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {eventsByStatus.live.map((event) => (
                <BetCard
                  key={event.id}
                  event={event}
                  odds={oddsByEvent[event.id] || []}
                  onBetPlaced={handleBetPlaced}
                />
              ))}
            </div>
          </div>
        )}

        {/* Scheduled Events Section */}
        {eventsByStatus.scheduled.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <span>Próximos Eventos</span>
              <span className="text-sm text-gray-400">({eventsByStatus.scheduled.length})</span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {eventsByStatus.scheduled.map((event) => (
                <BetCard
                  key={event.id}
                  event={event}
                  odds={oddsByEvent[event.id] || []}
                  onBetPlaced={handleBetPlaced}
                />
              ))}
            </div>
          </div>
        )}

        {/* Finished Events Section */}
        {eventsByStatus.finished.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-400 mb-4 flex items-center space-x-2">
              <span className="w-3 h-3 bg-gray-500 rounded-full"></span>
              <span>Eventos Finalizados</span>
              <span className="text-sm text-gray-500">({eventsByStatus.finished.length})</span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {eventsByStatus.finished.map((event) => (
                <BetCard
                  key={event.id}
                  event={event}
                  odds={oddsByEvent[event.id] || []}
                  onBetPlaced={handleBetPlaced}
                />
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
          </div>
        )}

        {/* Empty State */}
        {!loading && events.length === 0 && (
          <div className="text-center py-12">
            <Activity className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400">No hay eventos disponibles</h3>
            <p className="text-gray-500 mt-2">Los eventos aparecerán aquí cuando estén disponibles</p>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-6">
          <h3 className="text-emerald-400 font-semibold mb-2">💡 Cómo Apostar</h3>
          <ul className="text-emerald-300 space-y-1 text-sm">
            <li>• Selecciona un deporte arriba</li>
            <li>• Elige una de las cuotas disponibles</li>
            <li>• Ingresa tu monto y confirma la apuesta</li>
            <li>• El resultado se determina automáticamente en 3 minutos</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Sports;
