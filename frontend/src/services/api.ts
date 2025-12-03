import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  AuthResponse, 
  LoginForm, 
  RegisterForm, 
  User, 
  Sport, 
  Event, 
  Bet, 
  Transaction, 
  Notification,
  PaginatedResponse,
  BetForm,
  TransactionForm,
  OddsByType
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: '/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          const refreshToken = localStorage.getItem('refreshToken');
          
          if (refreshToken) {
            try {
              const response = await this.refreshToken(refreshToken);
              localStorage.setItem('token', response.data.token);
              localStorage.setItem('refreshToken', response.data.refreshToken);
              
              // Retry the original request
              const originalRequest = error.config;
              originalRequest.headers.Authorization = `Bearer ${response.data.token}`;
              return this.api.request(originalRequest);
            } catch (refreshError) {
              // Refresh failed, redirect to login
              this.handleLogout();
              window.location.href = '/login';
            }
          } else {
            this.handleLogout();
            window.location.href = '/login';
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  private handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  // Auth endpoints
  async login(credentials: LoginForm): Promise<AxiosResponse<AuthResponse>> {
    return this.api.post('/auth/login', credentials);
  }

  async register(userData: RegisterForm): Promise<AxiosResponse<AuthResponse>> {
    return this.api.post('/auth/register', userData);
  }

  async refreshToken(refreshToken: string): Promise<AxiosResponse<AuthResponse>> {
    return this.api.post('/auth/refresh', { refreshToken });
  }

  async logout(): Promise<AxiosResponse> {
    return this.api.post('/auth/logout');
  }

  // User endpoints
  async getProfile(): Promise<AxiosResponse<{ user: User }>> {
    return this.api.get('/users/profile');
  }

  async updateProfile(data: Partial<User>): Promise<AxiosResponse<{ user: User }>> {
    return this.api.put('/users/profile', data);
  }

  async getBalance(): Promise<AxiosResponse<{ balance: number; lastUpdated: string }>> {
    return this.api.get('/users/balance');
  }

  async deposit(data: TransactionForm): Promise<AxiosResponse> {
    return this.api.post('/users/deposit', data);
  }

  async withdraw(data: TransactionForm): Promise<AxiosResponse> {
    return this.api.post('/users/withdraw', data);
  }

  async getTransactions(params?: {
    page?: number;
    limit?: number;
    type?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<PaginatedResponse<Transaction>>> {
    return this.api.get('/users/transactions', { params });
  }

  async getBettingHistory(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<AxiosResponse<PaginatedResponse<Bet>>> {
    return this.api.get('/users/bets', { params });
  }

  async getNotifications(params?: {
    page?: number;
    limit?: number;
    unread?: boolean;
  }): Promise<AxiosResponse<PaginatedResponse<Notification>>> {
    return this.api.get('/users/notifications', { params });
  }

  async markNotificationAsRead(notificationId: number): Promise<AxiosResponse> {
    return this.api.put(`/users/notifications/${notificationId}/read`);
  }

  // Sports endpoints
  async getSports(): Promise<AxiosResponse<{ sports: Sport[] }>> {
    return this.api.get('/sports');
  }

  async getSportEvents(sportId: number, params?: {
    page?: number;
    limit?: number;
    status?: string;
    upcoming?: boolean;
  }): Promise<AxiosResponse<PaginatedResponse<Event>>> {
    return this.api.get(`/sports/${sportId}/events`, { params });
  }

  async getEventDetails(eventId: number): Promise<AxiosResponse<{ event: Event; odds: OddsByType[] }>> {
    return this.api.get(`/sports/events/${eventId}`);
  }

  async getEventOdds(eventId: number): Promise<AxiosResponse<{ odds: any[] }>> {
    return this.api.get(`/sports/events/${eventId}/odds`);
  }

  async getLiveEvents(): Promise<AxiosResponse<{ liveEvents: Event[] }>> {
    return this.api.get('/sports/live/events');
  }

  async getUpcomingEvents(limit = 10): Promise<AxiosResponse<{ upcomingEvents: Event[] }>> {
    return this.api.get('/sports/upcoming/events', { params: { limit } });
  }

  async searchEvents(params: {
    q: string;
    sport?: string;
    date?: string;
    page?: number;
    limit?: number;
  }): Promise<AxiosResponse<PaginatedResponse<Event>>> {
    return this.api.get('/sports/search/events', { params });
  }

  async getBetTypes(sportId: number): Promise<AxiosResponse<{ betTypes: any[] }>> {
    return this.api.get(`/sports/${sportId}/bet-types`);
  }

  // Betting endpoints
  async placeBet(betData: BetForm): Promise<AxiosResponse<{ bet: Bet; event: any; odds: any }>> {
    return this.api.post('/betting/place', betData);
  }

  async getBetDetails(betId: number): Promise<AxiosResponse<{ bet: Bet }>> {
    return this.api.get(`/betting/${betId}`);
  }

  async cancelBet(betId: number): Promise<AxiosResponse<{ bet: Bet }>> {
    return this.api.put(`/betting/${betId}/cancel`);
  }

  async getBettingStats(): Promise<AxiosResponse<{ stats: any }>> {
    return this.api.get('/betting/user/stats');
  }

  async getPopularEvents(limit = 10): Promise<AxiosResponse<{ popularEvents: Event[] }>> {
    return this.api.get('/betting/popular/events', { params: { limit } });
  }

  async getRecentActivity(limit = 20): Promise<AxiosResponse<{ recentActivity: any[] }>> {
    return this.api.get('/betting/recent/activity', { params: { limit } });
  }

  async getLiveBetStats(eventId: number): Promise<AxiosResponse<{ liveStats: any }>> {
    return this.api.get(`/betting/live/${eventId}`);
  }

  // Transaction endpoints
  async getTransactionDetails(transactionId: number): Promise<AxiosResponse<{ transaction: Transaction }>> {
    return this.api.get(`/transactions/${transactionId}`);
  }

  async getTransactionStats(period = 30): Promise<AxiosResponse<{ stats: any }>> {
    return this.api.get('/transactions/stats', { params: { period } });
  }

  async exportTransactions(params?: {
    startDate?: string;
    endDate?: string;
    type?: string;
  }): Promise<AxiosResponse> {
    return this.api.get('/transactions/export/csv', { 
      params,
      responseType: 'blob'
    });
  }

  async getMonthlySummary(year?: number): Promise<AxiosResponse<{ monthlySummary: any[] }>> {
    return this.api.get('/transactions/summary/monthly', { 
      params: { year } 
    });
  }
}

export const apiService = new ApiService();
export default apiService;