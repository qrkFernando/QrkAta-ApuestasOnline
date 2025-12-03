// User types
export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth: string;
  balance: number;
  status: 'active' | 'suspended' | 'banned';
  emailVerified: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
  refreshToken: string;
}

// Sports and Events
export interface Sport {
  id: number;
  name: string;
  code: string;
  description: string;
  is_active: boolean;
  event_count?: number;
}

export interface Team {
  id: number;
  name: string;
  logo_url?: string;
  country?: string;
}

export interface Event {
  id: number;
  sport_id: number;
  home_team_id?: number;
  away_team_id?: number;
  event_name: string;
  event_date: string;
  venue?: string;
  status: 'scheduled' | 'live' | 'finished' | 'cancelled' | 'postponed';
  home_score?: number;
  away_score?: number;
  result?: 'home_win' | 'away_win' | 'draw' | 'cancelled';
  sport_name?: string;
  home_team?: string;
  away_team?: string;
  home_team_logo?: string;
  away_team_logo?: string;
  bet_count?: number;
  odds_count?: number;
  total_wagered?: number;
  bettingStats?: {
    totalBets: number;
    totalWagered: number;
    averageBet: number;
    uniqueBettors: number;
  };
}

// Betting types
export interface BetType {
  id: number;
  name: string;
  code: string;
  description: string;
  sport_id?: number;
}

export interface Odds {
  id: number;
  event_id: number;
  bet_type_id: number;
  outcome_name: string;
  odds_value: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OddsByType {
  id: number;
  name: string;
  code: string;
  description: string;
  odds: {
    id: number;
    outcomeName: string;
    oddsValue: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }[];
}

export interface Bet {
  id: number;
  userId: number;
  eventId: number;
  oddsId: number;
  betAmount: number;
  potentialPayout: number;
  oddsAtBet: number;
  betType: string;
  outcomeSelected: string;
  status: 'pending' | 'won' | 'lost' | 'cancelled' | 'refunded';
  placedAt: string;
  settledAt?: string;
  payoutAmount: number;
  event_name?: string;
  event_date?: string;
  home_team?: string;
  away_team?: string;
  outcome_name?: string;
  odds_value?: number;
}

// Transactions
export interface Transaction {
  id: number;
  user_id: number;
  transaction_type: 'deposit' | 'withdrawal' | 'bet_place' | 'bet_win' | 'bet_refund';
  amount: number;
  balance_after: number;
  description?: string;
  reference_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  created_at: string;
  processed_at?: string;
  bet_details?: any;
}

// Notifications
export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'bet_result' | 'deposit' | 'withdrawal' | 'promotion' | 'system';
  is_read: boolean;
  related_bet_id?: number;
  created_at: string;
}

// API Response types
export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total?: number;
  totalPages?: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: PaginationInfo;
}

// Socket.IO event types
export interface SocketEvents {
  // Server to client
  balance_update: (data: { balance: number; timestamp: string }) => void;
  bet_result: (data: { betId: number; status: string; payoutAmount: number; message: string; timestamp: string }) => void;
  odds_update: (data: { eventId: number; odds: Odds[]; timestamp: string }) => void;
  live_event_update: (data: { event: Event; timestamp: string }) => void;
  betting_stats_update: (data: { eventId: number; stats: any; timestamp: string }) => void;
  new_bet: (data: { eventId: number; betAmount: number; outcome: string; timestamp: string }) => void;
  
  // Client to server
  join_event: (eventId: number) => void;
  leave_event: (eventId: number) => void;
  join_sport: (sportId: number) => void;
  leave_sport: (sportId: number) => void;
  bet_placed: (betData: any) => void;
  request_odds_update: (eventId: number) => void;
  request_balance_update: () => void;
  mark_notification_read: (notificationId: number) => void;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth: string;
}

export interface BetForm {
  eventId: number;
  oddsId: number;
  betAmount: number;
  betType: string;
  outcomeSelected: string;
}

export interface TransactionForm {
  type: 'deposit' | 'withdrawal';
  amount: number;
}

// Context types
export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginForm) => Promise<void>;
  register: (userData: RegisterForm) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
  refreshAuth: () => Promise<void>;
}

export interface SocketContextType {
  socket: any; // Socket instance
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  joinEvent: (eventId: number) => void;
  leaveEvent: (eventId: number) => void;
  joinSport: (sportId: number) => void;
  leaveSport: (sportId: number) => void;
  requestOddsUpdate: (eventId: number) => void;
  requestBalanceUpdate: () => void;
  markNotificationAsRead: (notificationId: number) => void;
  emitBetPlaced: (betData: any) => void;
}