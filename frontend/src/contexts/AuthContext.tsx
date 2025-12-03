import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, AuthContextType, LoginForm, RegisterForm } from '../types';
import { apiService } from '../services/api';
import { toast } from '../utils/toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize auth state from localStorage
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('refreshToken');
      }
    }

    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginForm): Promise<void> => {
    try {
      const response = await apiService.login(credentials);
      const { user, token, refreshToken } = response.data;

      setUser(user);
      setToken(token);

      // Save to localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));

      toast.success('¡Inicio de sesión exitoso!');
    } catch (error: any) {
      let message = 'Error al iniciar sesión';
      
      if (error.response?.data?.message) {
        const serverMessage = error.response.data.message;
        // Traducir mensajes comunes del servidor
        if (serverMessage.includes('Invalid credentials') || serverMessage.includes('invalid')) {
          message = 'Credenciales incorrectas. Verifica tu email y contraseña.';
        } else if (serverMessage.includes('User not found') || serverMessage.includes('not found')) {
          message = 'Usuario no encontrado. ¿Necesitas registrarte?';
        } else if (serverMessage.includes('Account locked') || serverMessage.includes('locked')) {
          message = 'Cuenta bloqueada. Contacta al soporte.';
        } else {
          message = serverMessage;
        }
      } else if (error.code === 'NETWORK_ERROR') {
        message = 'Error de conexión. Verifica tu internet.';
      }
      
      toast.error(message);
      throw new Error(message);
    }
  };

  const register = async (userData: RegisterForm): Promise<void> => {
    try {
      const response = await apiService.register(userData);

      toast.success('¡Registro exitoso! Por favor inicia sesión.');
      // No guardamos tokens automáticamente, dejaremos que inicie sesión manualmente
    } catch (error: any) {
      let message = 'Error al registrarse';
      
      if (error.response?.data?.message) {
        const serverMessage = error.response.data.message;
        if (serverMessage.includes('already exists') || serverMessage.includes('exist')) {
          message = 'Este email ya está registrado. Intenta iniciar sesión.';
        } else if (serverMessage.includes('username')) {
          message = 'Este nombre de usuario ya está en uso. Elige otro.';
        } else if (serverMessage.includes('email')) {
          message = 'Formato de email inválido.';
        } else if (serverMessage.includes('password')) {
          message = 'La contraseña debe tener al menos 6 caracteres.';
        } else {
          message = serverMessage;
        }
      } else if (error.code === 'NETWORK_ERROR') {
        message = 'Error de conexión. Verifica tu internet.';
      }
      
      toast.error(message);
      throw new Error(message);
    }
  };

  const logout = (): void => {
    try {
      // Call logout API (optional, for server-side cleanup)
      apiService.logout().catch(() => {
        // Ignore errors on logout API call
      });
    } catch (error) {
      // Ignore errors
    }

    // Clear state and localStorage
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');

    toast.info('Sesión cerrada correctamente');
  };

  const updateUser = (updatedUser: User): void => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const refreshAuth = async (): Promise<void> => {
    try {
      const response = await apiService.getProfile();
      const { user } = response.data;
      updateUser(user);
    } catch (error) {
      console.error('Error refreshing auth:', error);
      logout();
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    login,
    register,
    logout,
    updateUser,
    refreshAuth,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;