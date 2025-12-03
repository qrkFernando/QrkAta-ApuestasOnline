import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { toast } from '../utils/toast';
import { TrendingUp, Zap, Lock, AlertCircle } from 'lucide-react';

interface BetCardProps {
  event: any;
  odds: any[];
  onBetPlaced: () => void;
}

const BetCard: React.FC<BetCardProps> = ({ event, odds, onBetPlaced }) => {
  const { user, isAuthenticated, refreshAuth } = useAuth();
  const [selectedOdd, setSelectedOdd] = useState<any | null>(null);
  const [betAmount, setBetAmount] = useState('10');
  const [showBetSlip, setShowBetSlip] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const potentialWinnings = selectedOdd 
    ? (parseFloat(betAmount) * parseFloat(selectedOdd.odds_value)).toFixed(2)
    : '0.00';

  const isEventLive = event.status === 'live';
  const isEventScheduled = event.status === 'scheduled';
  const canBet = isEventScheduled && isAuthenticated;

  const handleBetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedOdd) {
      toast.error('Selecciona una cuota');
      return;
    }

    if (!betAmount || parseFloat(betAmount) <= 0) {
      toast.error('Ingresa un monto válido');
      return;
    }

    if (parseFloat(betAmount) > user!.balance) {
      toast.error('Saldo insuficiente');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiService.placeBet({
        eventId: event.id,
        oddsId: selectedOdd.id,
        betAmount: parseFloat(betAmount),
        outcomeSelected: selectedOdd.outcome_name,
        oddsAtBet: parseFloat(selectedOdd.odds_value),
        betType: 'win',
      });

      toast.success('¡Apuesta realizada!');
      await refreshAuth();
      setShowBetSlip(false);
      setBetAmount('10');
      setSelectedOdd(null);
      onBetPlaced();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al realizar la apuesta');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = () => {
    if (isEventLive) return 'bg-red-500';
    if (isEventScheduled) return 'bg-green-500';
    return 'bg-gray-500';
  };

  const getStatusLabel = () => {
    if (isEventLive) return 'EN VIVO';
    if (isEventScheduled) return 'PRÓXIMAMENTE';
    return event.status?.toUpperCase();
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300">
      {/* Event Header */}
      <div className="p-4 border-b border-gray-700 bg-gray-900/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className={`${getStatusColor()} w-3 h-3 rounded-full animate-pulse`}></span>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              {getStatusLabel()}
            </span>
          </div>
          <span className="text-xs text-gray-400">
            {formatDate(event.event_date)} - {formatTime(event.event_date)}
          </span>
        </div>

        {/* Teams */}
        <div className="flex items-center justify-between">
          <div className="flex-1 text-center">
            <p className="text-sm font-semibold text-white">{event.home_team}</p>
          </div>
          <div className="px-4 text-gray-500 font-bold">vs</div>
          <div className="flex-1 text-center">
            <p className="text-sm font-semibold text-white">{event.away_team}</p>
          </div>
        </div>
      </div>

      {/* Odds Section */}
      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {odds.map((odd) => (
            <button
              key={odd.id}
              onClick={() => {
                if (canBet) {
                  setSelectedOdd(odd);
                  setShowBetSlip(true);
                }
              }}
              disabled={!canBet}
              className={`relative p-4 rounded-lg transition-all duration-200 transform hover:scale-105 ${
                selectedOdd?.id === odd.id
                  ? 'bg-emerald-600 border-2 border-emerald-400 shadow-lg'
                  : 'bg-gray-800/50 border border-gray-700 hover:border-emerald-500'
              } ${!canBet ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-1 truncate">{odd.outcome_name}</p>
                <p className="text-2xl font-bold text-white">{odd.odds_value}</p>
                <div className="mt-1 flex items-center justify-center space-x-1">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span className="text-xs text-gray-300">+{((parseFloat(odd.odds_value) - 1) * 100).toFixed(0)}%</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Bet Slip */}
      {showBetSlip && canBet && selectedOdd && (
        <div className="border-t border-gray-700 p-4 bg-gray-900/80 backdrop-blur-sm">
          <form onSubmit={handleBetSubmit} className="space-y-3">
            {/* Bet Amount */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Monto de la Apuesta</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-400">€</span>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  min="1"
                  step="1"
                  max={user?.balance}
                  className="w-full pl-8 pr-4 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:border-emerald-500"
                  placeholder="10"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Saldo: €{user?.balance.toFixed(2)}</p>
            </div>

            {/* Potential Winnings */}
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Ganancia Potencial:</span>
                <span className="text-lg font-bold text-emerald-400">€{potentialWinnings}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Si ganas: €{betAmount} × {selectedOdd.odds_value} = €{potentialWinnings}
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold rounded transition flex items-center justify-center space-x-2"
              >
                <Zap className="w-4 h-4" />
                <span>{isSubmitting ? 'Apostando...' : 'Apostar'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBetSlip(false);
                  setSelectedOdd(null);
                }}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Not Authenticated */}
      {!isAuthenticated && (
        <div className="border-t border-gray-700 p-4 bg-yellow-500/10 border-t border-yellow-500/30 text-center">
          <p className="text-sm text-yellow-400 flex items-center justify-center space-x-2">
            <AlertCircle className="w-4 h-4" />
            <span>Inicia sesión para apostar</span>
          </p>
        </div>
      )}

      {/* Event Not Active */}
      {isAuthenticated && !canBet && event.status !== 'live' && (
        <div className="border-t border-gray-700 p-4 bg-gray-700/50 text-center">
          <p className="text-sm text-gray-300 flex items-center justify-center space-x-2">
            <Lock className="w-4 h-4" />
            <span>Evento {event.status}</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default BetCard;
