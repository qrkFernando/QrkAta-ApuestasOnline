import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { Event, Sport } from '../types';
import { 
  Zap, 
  Trophy, 
  Users, 
  Shield, 
  Clock, 
  Calendar,
  ArrowRight,
  Star
} from 'lucide-react';

const Home: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [liveEvents, setLiveEvents] = useState<Event[]>([]);
  const [, setPopularEvents] = useState<Event[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      const [
        upcomingResponse,
        liveResponse,
        popularResponse,
        sportsResponse
      ] = await Promise.allSettled([
        apiService.getUpcomingEvents(6),
        apiService.getLiveEvents(),
        apiService.getPopularEvents(6),
        apiService.getSports()
      ]);

      if (upcomingResponse.status === 'fulfilled') {
        setUpcomingEvents(upcomingResponse.value.data.upcomingEvents || []);
      }
      if (liveResponse.status === 'fulfilled') {
        setLiveEvents(liveResponse.value.data.liveEvents || []);
      }
      if (popularResponse.status === 'fulfilled') {
        setPopularEvents(popularResponse.value.data.popularEvents || []);
      }
      if (sportsResponse.status === 'fulfilled') {
        setSports(sportsResponse.value.data.sports || []);
      }
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setIsLoading(false);
    }
  };





  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <div className="text-center">
            <div className="flex justify-center items-center space-x-4 mb-8">
              <div className="p-4 bg-gradient-to-br from-emerald-500/20 to-green-500/20 backdrop-blur-sm rounded-2xl border border-emerald-500/30">
                <Zap className="h-16 w-16 text-emerald-400" />
              </div>
              <h1 className="text-7xl font-black bg-gradient-to-r from-emerald-400 via-emerald-300 to-green-400 bg-clip-text text-transparent">
                QrkAta
              </h1>
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
              La plataforma de apuestas deportivas{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">
                más emocionante
              </span>{' '}
              del Perú
            </h2>
            
            <p className="text-lg md:text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed">
              Vive la adrenalina de las apuestas deportivas con las mejores cuotas, 
              eventos en vivo y la seguridad que mereces.
            </p>
            
            {!isAuthenticated ? (
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link
                  to="/register"
                  className="btn-primary text-lg px-10 py-4 inline-flex items-center justify-center shadow-2xl"
                >
                  Registrarse Gratis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/sports"
                  className="btn-secondary text-lg px-10 py-4 inline-flex items-center justify-center shadow-2xl"
                >
                  Explorar Deportes
                </Link>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-2xl text-emerald-300 mb-4">
                  ¡Bienvenido de vuelta, <strong>{user?.firstName}</strong>!
                </div>
                <Link
                  to="/dashboard"
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl inline-flex items-center justify-center"
                >
                  Ir al Panel
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              ¿Por qué elegir QrkAta?
            </h2>
            <p className="text-xl text-gray-600">
              La plataforma más confiable y emocionante del mercado
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">100% Seguro</h3>
              <p className="text-gray-700">
                Tus datos y dinero están protegidos con la más alta tecnología de encriptación
              </p>
            </div>
            
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Tiempo Real</h3>
              <p className="text-gray-700">
                Cuotas actualizadas al instante y transmisiones en vivo de todos los eventos
              </p>
            </div>
            
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Mejores Cuotas</h3>
              <p className="text-gray-700">
                Las cuotas más competitivas del mercado para maximizar tus ganancias
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{sports.length || '15'}+</h3>
              <p className="text-emerald-100">Deportes Disponibles</p>
            </div>
            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{liveEvents.length || '24'}+</h3>
              <p className="text-emerald-100">Eventos en Vivo</p>
            </div>
            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{upcomingEvents.length || '150'}+</h3>
              <p className="text-emerald-100">Próximos Eventos</p>
            </div>
            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-4xl font-bold mb-2">50K+</h3>
              <p className="text-emerald-100">Usuarios Activos</p>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Sports Section */}
      <div className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Deportes Populares</h2>
            <p className="text-xl text-gray-600">
              Las mejores cuotas en los deportes más emocionantes
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Fútbol', icon: '⚽', events: '45+', description: 'Liga 1, Copa Libertadores, Champions League' },
              { name: 'Básquetbol', icon: '🏀', events: '12+', description: 'NBA, Liga Nacional, Euroliga' },
              { name: 'Tenis', icon: '🎾', events: '20+', description: 'ATP, WTA, Grand Slams' }
            ].map((sport, index) => (
              <Link
                key={index}
                to="/sports"
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
              >
                <div className="text-6xl mb-4 text-center">{sport.icon}</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">{sport.name}</h3>
                <p className="text-emerald-600 font-semibold text-center mb-4">{sport.events} eventos activos</p>
                <p className="text-gray-600 text-center">{sport.description}</p>
                <div className="mt-6 text-center">
                  <span className="text-emerald-600 font-medium group-hover:text-emerald-700">
                    Ver eventos →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>



      {/* Testimonials & CTA Section */}
      <div className="bg-gradient-to-r from-gray-900 to-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              ¿Qué dicen nuestros usuarios?
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              {
                name: "Carlos R.",
                comment: "Las mejores cuotas que he encontrado. He ganado más aquí que en cualquier otra plataforma.",
                rating: 5
              },
              {
                name: "María S.",
                comment: "La interfaz es súper fácil de usar y los pagos son instantáneos. ¡Excelente servicio!",
                rating: 5
              },
              {
                name: "Diego M.",
                comment: "Me encanta poder ver los partidos en vivo mientras apuesto. QrkAta es increíble.",
                rating: 5
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white/10 backdrop-blur rounded-2xl p-6 text-white">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="mb-4 italic">"{testimonial.comment}"</p>
                <p className="font-semibold text-emerald-300">- {testimonial.name}</p>
              </div>
            ))}
          </div>
          
          {!isAuthenticated && (
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white mb-4">
                ¿Listo para empezar a ganar?
              </h3>
              <p className="text-xl text-gray-300 mb-8">
                Únete a miles de usuarios que confían en QrkAta
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl inline-flex items-center justify-center"
                >
                  Crear Cuenta Gratis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/sports"
                  className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 inline-flex items-center justify-center"
                >
                  Ver Eventos
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;