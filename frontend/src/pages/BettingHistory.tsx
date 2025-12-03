import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Trophy, Target } from 'lucide-react';
import { apiService } from '../services/api';
import { toast } from '../utils/toast';

interface Bet {
  id: number;
  event_id: number;
  bet_amount: number;
  potential_payout: number;
  status: 'pending' | 'won' | 'lost' | 'cancelled' | 'refunded';
  placed_at: string;
  settled_at?: string;
  payout_amount: number;
  outcome_selected: string;
  odds_at_bet: number;
  event_name?: string;
}

const BettingHistory: React.FC = () => {
  const [bets, setBets] = useState<Bet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBets: 0,
    wonBets: 0,
    lostBets: 0,
    totalStaked: 0,
    totalWinnings: 0,
  });
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadBets();
  }, []);

  const loadBets = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.getBettingHistory({ limit: 100 });
      setBets(response.data.data || []);

      const allBets = response.data.data || [];
      const won = allBets.filter((b: Bet) => b.status === 'won').length;
      const lost = allBets.filter((b: Bet) => b.status === 'lost').length;
      const totalStaked = allBets.reduce((sum: number, b: Bet) => sum + b.bet_amount, 0);
      const totalWon = allBets.reduce((sum: number, b: Bet) => sum + (b.payout_amount || 0), 0);

      setStats({
        totalBets: allBets.length,
        wonBets: won,
        lostBets: lost,
        totalStaked: totalStaked,
        totalWinnings: totalWon,
      });
    } catch (error) {
      console.error('Error loading bets:', error);
      toast.error('Error al cargar historial de apuestas');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'won':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'lost':
        return 'bg-red-500/20 text-red-400';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'cancelled':
      case 'refunded':
        return 'bg-gray-500/20 text-gray-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'won':
        return '✓ Ganada';
      case 'lost':
        return '✗ Perdida';
      case 'pending':
        return '⏳ Pendiente';
      case 'cancelled':
        return 'Cancelada';
      case 'refunded':
        return 'Devuelta';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'won':
        return <TrendingUp className="w-5 h-5 text-emerald-400" />;
      case 'lost':
        return <TrendingDown className="w-5 h-5 text-red-400" />;
      case 'pending':
        return <Target className="w-5 h-5 text-yellow-400" />;
      default:
        return <Trophy className="w-5 h-5 text-gray-400" />;
    }
  };

  const filteredBets =
    filterStatus === 'all' ? bets : bets.filter((bet) => bet.status === filterStatus);

  const winRate = stats.totalBets > 0 ? ((stats.wonBets / stats.totalBets) * 100).toFixed(1) : 0;
  const roi =
    stats.totalStaked > 0 ? (((stats.totalWinnings - stats.totalStaked) / stats.totalStaked) * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-emerald-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Historial de Apuestas</h1>
          <p className="text-gray-400">Revisa todas tus apuestas y resultados</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Total de Apuestas</p>
            <p className="text-3xl font-bold text-white">{stats.totalBets}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Apuestas Ganadas</p>
            <p className="text-3xl font-bold text-emerald-400">{stats.wonBets}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Apuestas Perdidas</p>
            <p className="text-3xl font-bold text-red-400">{stats.lostBets}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Tasa de Ganar</p>
            <p className="text-3xl font-bold text-white">{winRate}%</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">ROI</p>
            <p className={`text-3xl font-bold ${parseFloat(roi) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {roi}%
            </p>
          </div>
        </div>

        {/* Money Stats */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Total Apostado</p>
            <p className="text-4xl font-bold text-white">€{stats.totalStaked.toFixed(2)}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Total Ganado</p>
            <p className="text-4xl font-bold text-emerald-400">€{stats.totalWinnings.toFixed(2)}</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-2 mb-8 overflow-x-auto">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
              filterStatus === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:text-white border border-gray-700'
            }`}
          >
            Todas ({stats.totalBets})
          </button>
          <button
            onClick={() => setFilterStatus('won')}
            className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
              filterStatus === 'won'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:text-white border border-gray-700'
            }`}
          >
            Ganadas ({stats.wonBets})
          </button>
          <button
            onClick={() => setFilterStatus('lost')}
            className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
              filterStatus === 'lost'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:text-white border border-gray-700'
            }`}
          >
            Perdidas ({stats.lostBets})
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
              filterStatus === 'pending'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:text-white border border-gray-700'
            }`}
          >
            Pendientes
          </button>
        </div>

        {/* Bets Table */}
        <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
          {isLoading ? (
            <div className="p-8 text-center">
              <p className="text-gray-400">Cargando apuestas...</p>
            </div>
          ) : filteredBets.length === 0 ? (
            <div className="p-8 text-center">
              <Trophy className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No hay apuestas con este filtro</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700 border-b border-gray-600">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Evento</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Resultado</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Apuesta</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Cuota</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Posible Pago</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Ganancia</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Estado</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBets.map((bet) => (
                    <tr key={bet.id} className="border-b border-gray-700 hover:bg-gray-700/50 transition">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white font-medium">{bet.event_name || `Evento #${bet.event_id}`}</p>
                          <p className="text-gray-400 text-sm">{bet.outcome_selected}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white">{bet.odds_at_bet.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className="text-emerald-400 font-semibold">€{bet.bet_amount.toFixed(2)}</span>
                      </td>
                      <td className="px-6 py-4 text-white">{bet.odds_at_bet.toFixed(2)}x</td>
                      <td className="px-6 py-4 text-white">€{bet.potential_payout.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-semibold ${
                            bet.payout_amount > 0 ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {bet.payout_amount > 0 ? '+' : '-'}€{Math.abs(
                            bet.payout_amount - bet.bet_amount
                          ).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(bet.status)}
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(bet.status)}`}>
                            {getStatusLabel(bet.status)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-sm">{formatDate(bet.placed_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-6">
          <h3 className="text-emerald-400 font-semibold mb-2">💡 Consejos para Apostar</h3>
          <ul className="text-emerald-300 space-y-1 text-sm">
            <li>• Establece límites de gasto y respétalos siempre</li>
            <li>• Estudia las cuotas antes de realizar una apuesta</li>
            <li>• Diversifica tus apuestas para minimizar riesgos</li>
            <li>• Mantén un registro de tus apuestas para mejorar tu estrategia</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BettingHistory;
