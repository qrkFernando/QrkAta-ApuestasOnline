import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Phone, Calendar, User, Edit2, LogOut, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { apiService } from '../services/api';
import { toast } from '../utils/toast';

interface UserStats {
  totalBets: number;
  wonBets: number;
  totalDeposited: number;
  totalWithdrawn: number;
}

const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<UserStats>({
    totalBets: 0,
    wonBets: 0,
    totalDeposited: 0,
    totalWithdrawn: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setIsLoading(true);
      const bettingStats = await apiService.getBettingStats();
      const transactions = await apiService.getTransactions({ limit: 100 });
      
      const won = bettingStats.data.stats?.wonBets || 0;
      const total = bettingStats.data.stats?.totalBets || 0;
      
      let deposited = 0;
      let withdrawn = 0;
      
      if (transactions.data.data) {
        transactions.data.data.forEach((tx: any) => {
          if (tx.transaction_type === 'deposit') {
            deposited += parseFloat(tx.amount);
          } else if (tx.transaction_type === 'withdrawal') {
            withdrawn += parseFloat(tx.amount);
          }
        });
      }
      
      setStats({
        totalBets: total,
        wonBets: won,
        totalDeposited: deposited,
        totalWithdrawn: withdrawn,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Sesión cerrada correctamente');
  };

  const handleSaveProfile = async () => {
    try {
      await apiService.updateProfile(formData);
      setIsEditing(false);
      toast.success('Perfil actualizado correctamente');
    } catch (error) {
      toast.error('Error al actualizar el perfil');
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const winRate = stats.totalBets > 0 ? ((stats.wonBets / stats.totalBets) * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-emerald-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Mi Perfil</h1>
          <p className="text-gray-400">Gestiona tu cuenta y visualiza tus estadísticas</p>
        </div>

        {/* Profile Card */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Profile Info */}
          <div className="md:col-span-2 bg-gray-800 rounded-xl p-8 border border-gray-700">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {user?.firstName} {user?.lastName}
                  </h2>
                  <p className="text-emerald-400">@{user?.username}</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="p-2 hover:bg-gray-700 rounded-lg transition text-gray-300 hover:text-white"
              >
                <Edit2 className="w-5 h-5" />
              </button>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Apellido</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Teléfono</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex space-x-2 pt-4">
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white transition"
                  >
                    Guardar
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-white transition"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-gray-300">
                  <Mail className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm text-gray-400">Correo</p>
                    <p className="text-white">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-gray-300">
                  <Phone className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm text-gray-400">Teléfono</p>
                    <p className="text-white">{user?.phone || 'No especificado'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-gray-300">
                  <Calendar className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm text-gray-400">Fecha de Nacimiento</p>
                    <p className="text-white">{formatDate(user?.dateOfBirth || '')}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-gray-300 pt-2 border-t border-gray-700">
                  <p className="text-sm text-gray-400">Estado</p>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm">
                    {user?.status === 'active' ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Balance Card */}
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl p-8 border border-emerald-500">
            <p className="text-emerald-100 text-sm mb-2">Saldo Actual</p>
            <h3 className="text-4xl font-bold text-white mb-6">€{user?.balance.toFixed(2)}</h3>
            <div className="space-y-3">
              <a
                href="/transactions#deposit"
                className="block w-full px-4 py-2 bg-white text-emerald-700 font-semibold rounded hover:bg-emerald-50 transition text-center"
              >
                Depositar
              </a>
              <a
                href="/transactions#withdraw"
                className="block w-full px-4 py-2 border-2 border-white text-white font-semibold rounded hover:bg-emerald-600 transition text-center"
              >
                Retirar
              </a>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Total de Apuestas</p>
            <p className="text-3xl font-bold text-white">{stats.totalBets}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Apuestas Ganadas</p>
            <p className="text-3xl font-bold text-emerald-400">{stats.wonBets}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Tasa de Ganar</p>
            <p className="text-3xl font-bold text-white">{winRate}%</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-2">Cuenta Desde</p>
            <p className="text-lg font-bold text-white">{formatDate(user?.createdAt || '')}</p>
          </div>
        </div>

        {/* Money Stats */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center space-x-3 mb-4">
              <ArrowDownLeft className="w-6 h-6 text-emerald-500" />
              <h3 className="text-lg font-semibold text-white">Total Depositado</h3>
            </div>
            <p className="text-3xl font-bold text-white">€{stats.totalDeposited.toFixed(2)}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center space-x-3 mb-4">
              <ArrowUpRight className="w-6 h-6 text-red-500" />
              <h3 className="text-lg font-semibold text-white">Total Retirado</h3>
            </div>
            <p className="text-3xl font-bold text-white">€{stats.totalWithdrawn.toFixed(2)}</p>
          </div>
        </div>

        {/* Logout Button */}
        <div className="flex justify-end">
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition flex items-center space-x-2"
          >
            <LogOut className="w-5 h-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
