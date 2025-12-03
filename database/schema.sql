-- Sports Betting Platform Database Schema

CREATE DATABASE IF NOT EXISTS sports_betting_db;
USE sports_betting_db;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    balance DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('active', 'suspended', 'banned') DEFAULT 'active',
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    failed_login_attempts INT DEFAULT 0,
    account_locked_until TIMESTAMP NULL
);

-- Sports categories
CREATE TABLE sports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Teams
CREATE TABLE teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    sport_id INT,
    country VARCHAR(50),
    logo_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE
);

-- Events (matches/games)
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sport_id INT NOT NULL,
    home_team_id INT,
    away_team_id INT,
    event_name VARCHAR(200) NOT NULL,
    event_date DATETIME NOT NULL,
    venue VARCHAR(100),
    status ENUM('scheduled', 'live', 'finished', 'cancelled', 'postponed') DEFAULT 'scheduled',
    home_score INT DEFAULT 0,
    away_score INT DEFAULT 0,
    result ENUM('home_win', 'away_win', 'draw', 'cancelled') NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE,
    FOREIGN KEY (home_team_id) REFERENCES teams(id) ON DELETE SET NULL,
    FOREIGN KEY (away_team_id) REFERENCES teams(id) ON DELETE SET NULL
);

-- Bet types
CREATE TABLE bet_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    sport_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE
);

-- Odds for events
CREATE TABLE odds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    bet_type_id INT NOT NULL,
    outcome_name VARCHAR(100) NOT NULL,
    odds_value DECIMAL(5,2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (bet_type_id) REFERENCES bet_types(id) ON DELETE CASCADE,
    INDEX idx_event_active (event_id, is_active),
    INDEX idx_odds_value (odds_value)
);

-- User bets
CREATE TABLE bets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    odds_id INT NOT NULL,
    bet_amount DECIMAL(10,2) NOT NULL,
    potential_payout DECIMAL(10,2) NOT NULL,
    odds_at_bet DECIMAL(5,2) NOT NULL,
    bet_type VARCHAR(50) NOT NULL,
    outcome_selected VARCHAR(100) NOT NULL,
    status ENUM('pending', 'won', 'lost', 'cancelled', 'refunded') DEFAULT 'pending',
    placed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    settled_at TIMESTAMP NULL,
    payout_amount DECIMAL(10,2) DEFAULT 0.00,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (odds_id) REFERENCES odds(id) ON DELETE CASCADE,
    INDEX idx_user_bets (user_id, placed_at DESC),
    INDEX idx_event_bets (event_id),
    INDEX idx_bet_status (status)
);

-- Transaction history
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    transaction_type ENUM('deposit', 'withdrawal', 'bet_place', 'bet_win', 'bet_refund') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    balance_after DECIMAL(10,2) NOT NULL,
    description TEXT,
    reference_id VARCHAR(100), -- For external payment references
    status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_transactions (user_id, created_at DESC),
    INDEX idx_transaction_type (transaction_type),
    INDEX idx_transaction_status (status)
);

-- User sessions for security
CREATE TABLE user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session_token (session_token),
    INDEX idx_user_sessions (user_id, is_active)
);

-- Notifications
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('bet_result', 'deposit', 'withdrawal', 'promotion', 'system') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    related_bet_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (related_bet_id) REFERENCES bets(id) ON DELETE SET NULL,
    INDEX idx_user_notifications (user_id, created_at DESC),
    INDEX idx_unread_notifications (user_id, is_read)
);

-- Insert initial data
INSERT INTO sports (name, code, description) VALUES
('Football', 'FOOT', 'Association Football (Soccer)'),
('Basketball', 'BASK', 'Basketball matches and tournaments'),
('Tennis', 'TENN', 'Tennis matches and tournaments'),
('American Football', 'NFL', 'American Football games'),
('Baseball', 'BASE', 'Baseball games and series');

INSERT INTO bet_types (name, code, description, sport_id) VALUES
('Match Result', '1X2', 'Home Win, Draw, Away Win', 1),
('Over/Under Goals', 'OU', 'Total goals over or under specified number', 1),
('Both Teams to Score', 'BTTS', 'Both teams will score during the match', 1),
('Match Winner', 'MW', 'Winner of the match', 2),
('Total Points', 'TP', 'Total points scored in the game', 2),
('Match Winner', 'MW', 'Winner of the match', 3),
('Set Winner', 'SW', 'Winner of specific set', 3);

-- Create indexes for performance
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_odds_active ON odds(is_active, event_id);
CREATE INDEX idx_bets_user_status ON bets(user_id, status);
CREATE INDEX idx_transactions_user_type ON transactions(user_id, transaction_type);