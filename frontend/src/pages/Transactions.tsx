import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ArrowDownLeft, ArrowUpRight, CreditCard, Wallet } from 'lucide-react';
import { apiService } from '../services/api';
import { toast } from '../utils/toast';

interface Transaction {
  id: number;
  transaction_type: 'deposit' | 'withdrawal' | 'bet_place' | 'bet_win' | 'bet_refund';
  amount: number;
  balance_after: number;
  created_at: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  description?: string;
}

const Transactions: React.FC = () => {
  const { user, refreshAuth } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'history' | 'deposit' | 'withdraw'>('history');
  const [formData, setFormData] = useState({ amount: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadTransactions();
    const hash = window.location.hash.substring(1);
    if (hash === 'deposit' || hash === 'withdraw') {
      setActiveTab(hash as 'deposit' | 'withdraw');
    }
  }, []);

  const loadTransactions = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.getTransactions({ limit: 50 });
      setTransactions(response.data.data || []);
    } catch (error) {
      console.error('Error loading transactions:', error);
      toast.error('Error al cargar transacciones');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('Por favor ingresa un monto válido');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.deposit({ amount: parseFloat(formData.amount), type: 'deposit' });
      toast.success('Depósito realizado correctamente');
      setFormData({ amount: '' });
      
      // Refresh user data in real-time
      await refreshAuth();
      
      await loadTransactions();
      setActiveTab('history');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al realizar depósito');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('Por favor ingresa un monto válido');
      return;
    }

    if (parseFloat(formData.amount) > user!.balance) {
      toast.error('Saldo insuficiente para realizar el retiro');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.withdraw({ amount: parseFloat(formData.amount), type: 'withdrawal' });
      toast.success('Retiro realizado correctamente');
      setFormData({ amount: '' });
      
      // Refresh user data in real-time
      await refreshAuth();
      
      await loadTransactions();
      setActiveTab('history');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al realizar retiro');
    } finally {
      setIsSubmitting(false);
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

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'bet_win':
      case 'bet_refund':
        return <ArrowDownLeft className="w-5 h-5 text-emerald-500" />;
      case 'withdrawal':
      case 'bet_place':
        return <ArrowUpRight className="w-5 h-5 text-red-500" />;
      default:
        return <Wallet className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case 'deposit':
        return 'Depósito';
      case 'withdrawal':
        return 'Retiro';
      case 'bet_place':
        return 'Apuesta';
      case 'bet_win':
        return 'Ganancia de Apuesta';
      case 'bet_refund':
        return 'Devolución';
      default:
        return 'Transacción';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'failed':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completado';
      case 'pending':
        return 'Pendiente';
      case 'failed':
        return 'Fallido';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-emerald-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Transacciones</h1>
          <p className="text-gray-400">Gestiona tus depósitos, retiros y apuestas</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-8 border-b border-gray-700">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'history'
                ? 'text-emerald-400 border-b-2 border-emerald-400'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Historial
          </button>
          <button
            onClick={() => setActiveTab('deposit')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'deposit'
                ? 'text-emerald-400 border-b-2 border-emerald-400'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Depositar
          </button>
          <button
            onClick={() => setActiveTab('withdraw')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'withdraw'
                ? 'text-emerald-400 border-b-2 border-emerald-400'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Retirar
          </button>
        </div>

        {/* Tab Content */}
        <div>
          {/* History Tab */}
          {activeTab === 'history' && (
            <div>
              <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-6">
                <h2 className="text-2xl font-bold text-white mb-4">Saldo Actual</h2>
                <p className="text-5xl font-bold text-emerald-400">€{user?.balance.toFixed(2)}</p>
              </div>

              <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                {isLoading ? (
                  <div className="p-8 text-center">
                    <p className="text-gray-400">Cargando transacciones...</p>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="p-8 text-center">
                    <Wallet className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">No hay transacciones aún</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-700 border-b border-gray-600">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Tipo</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Monto</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Saldo</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Estado</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((tx) => (
                          <tr key={tx.id} className="border-b border-gray-700 hover:bg-gray-700/50 transition">
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-3">
                                {getTransactionIcon(tx.transaction_type)}
                                <span className="text-white font-medium">
                                  {getTransactionLabel(tx.transaction_type)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`font-semibold ${
                                  tx.transaction_type === 'deposit' ||
                                  tx.transaction_type === 'bet_win' ||
                                  tx.transaction_type === 'bet_refund'
                                    ? 'text-emerald-400'
                                    : 'text-red-400'
                                }`}
                              >
                                {tx.transaction_type === 'deposit' ||
                                tx.transaction_type === 'bet_win' ||
                                tx.transaction_type === 'bet_refund'
                                  ? '+'
                                  : '-'}
                                €{Math.abs(tx.amount).toFixed(2)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-white">€{tx.balance_after.toFixed(2)}</td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(tx.status)}`}>
                                {getStatusLabel(tx.status)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-400 text-sm">{formatDate(tx.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Deposit Tab */}
          {activeTab === 'deposit' && (
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
                <div className="flex items-center space-x-3 mb-6">
                  <CreditCard className="w-8 h-8 text-emerald-500" />
                  <h2 className="text-2xl font-bold text-white">Depositar Fondos</h2>
                </div>

                <form onSubmit={handleDeposit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Monto a Depositar
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-3 text-gray-400">€</span>
                      <input
                        type="number"
                        placeholder="100.00"
                        value={formData.amount}
                        onChange={(e) => setFormData({ amount: e.target.value })}
                        min="0.01"
                        step="0.01"
                        className="w-full pl-8 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
                    <p className="text-emerald-400 text-sm">
                      💡 Los depósitos se procesan instantáneamente y se acreditarán a tu cuenta.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition"
                  >
                    {isSubmitting ? 'Procesando...' : 'Depositar Ahora'}
                  </button>
                </form>
              </div>

              <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
                <h3 className="text-xl font-bold text-white mb-4">Métodos de Pago Disponibles</h3>
                <div className="space-y-3">
                  {['Tarjeta de Crédito/Débito', 'Transferencia Bancaria', 'Billetera Digital', 'PayPal'].map(
                    (method) => (
                      <div
                        key={method}
                        className="p-4 border border-gray-600 rounded-lg hover:border-emerald-500 transition cursor-pointer"
                      >
                        <p className="text-gray-300 font-medium">{method}</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Withdraw Tab */}
          {activeTab === 'withdraw' && (
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
                <div className="flex items-center space-x-3 mb-6">
                  <Wallet className="w-8 h-8 text-red-500" />
                  <h2 className="text-2xl font-bold text-white">Retirar Fondos</h2>
                </div>

                <form onSubmit={handleWithdraw} className="space-y-6">
                  <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                    <p className="text-gray-400 text-sm">Saldo Disponible</p>
                    <p className="text-3xl font-bold text-emerald-400">€{user?.balance.toFixed(2)}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Monto a Retirar
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-3 text-gray-400">€</span>
                      <input
                        type="number"
                        placeholder="50.00"
                        value={formData.amount}
                        onChange={(e) => setFormData({ amount: e.target.value })}
                        min="0.01"
                        step="0.01"
                        max={user?.balance}
                        className="w-full pl-8 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                    <p className="text-yellow-400 text-sm">
                      ⏱️ Los retiros pueden tardar 1-3 días hábiles en procesarse según el método de pago.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || parseFloat(formData.amount) > user!.balance}
                    className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition"
                  >
                    {isSubmitting ? 'Procesando...' : 'Retirar Ahora'}
                  </button>
                </form>
              </div>

              <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
                <h3 className="text-xl font-bold text-white mb-4">Cuentas de Retiro</h3>
                <div className="space-y-3">
                  <div className="p-4 border-2 border-emerald-500/50 bg-emerald-500/10 rounded-lg">
                    <p className="text-gray-300 font-medium text-sm">Cuenta Principal</p>
                    <p className="text-emerald-400 font-bold">Cuenta verificada</p>
                  </div>
                  <p className="text-gray-400 text-sm">Añade más cuentas en tu perfil para retirar a diferentes destinos.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
