-- Sample Data for SportsBet Pro Platform
-- This script inserts sample data for testing and demonstration

USE sports_betting_db;

-- Insert sample teams
INSERT INTO teams (name, sport_id, country, logo_url, is_active) VALUES
-- Football teams
('Real Madrid', 1, 'Spain', '/images/teams/real-madrid.png', TRUE),
('Barcelona', 1, 'Spain', '/images/teams/barcelona.png', TRUE),
('Manchester United', 1, 'England', '/images/teams/man-united.png', TRUE),
('Arsenal', 1, 'England', '/images/teams/arsenal.png', TRUE),
('Bayern Munich', 1, 'Germany', '/images/teams/bayern.png', TRUE),
('PSG', 1, 'France', '/images/teams/psg.png', TRUE),

-- Basketball teams
('Los Angeles Lakers', 2, 'USA', '/images/teams/lakers.png', TRUE),
('Boston Celtics', 2, 'USA', '/images/teams/celtics.png', TRUE),
('Golden State Warriors', 2, 'USA', '/images/teams/warriors.png', TRUE),
('Chicago Bulls', 2, 'USA', '/images/teams/bulls.png', TRUE),

-- Tennis players (treated as teams for simplicity)
('Novak Djokovic', 3, 'Serbia', '/images/players/djokovic.png', TRUE),
('Rafael Nadal', 3, 'Spain', '/images/players/nadal.png', TRUE),
('Carlos Alcaraz', 3, 'Spain', '/images/players/alcaraz.png', TRUE),
('Jannik Sinner', 3, 'Italy', '/images/players/sinner.png', TRUE);

-- Insert sample events
INSERT INTO events (sport_id, home_team_id, away_team_id, event_name, event_date, venue, status, home_score, away_score, result) VALUES
-- Upcoming Football matches
(1, 1, 2, 'El Clasico - Real Madrid vs Barcelona', '2024-01-25 20:00:00', 'Santiago Bernabeu', 'scheduled', 0, 0, NULL),
(1, 3, 4, 'Premier League - Manchester United vs Arsenal', '2024-01-26 17:30:00', 'Old Trafford', 'scheduled', 0, 0, NULL),
(1, 5, 6, 'Champions League - Bayern Munich vs PSG', '2024-01-27 21:00:00', 'Allianz Arena', 'scheduled', 0, 0, NULL),

-- Live Football match
(1, 3, 5, 'Champions League - Manchester United vs Bayern Munich', '2024-01-20 20:00:00', 'Old Trafford', 'live', 1, 1, NULL),

-- Finished Football match
(1, 1, 4, 'Friendly - Real Madrid vs Arsenal', '2024-01-15 19:00:00', 'Santiago Bernabeu', 'finished', 2, 1, 'home_win'),

-- Basketball games
(2, 7, 8, 'NBA - Los Angeles Lakers vs Boston Celtics', '2024-01-24 22:00:00', 'Crypto.com Arena', 'scheduled', 0, 0, NULL),
(2, 9, 10, 'NBA - Golden State Warriors vs Chicago Bulls', '2024-01-25 03:00:00', 'Chase Center', 'scheduled', 0, 0, NULL),

-- Tennis matches
(3, 11, 12, 'ATP Masters - Djokovic vs Nadal', '2024-01-23 15:00:00', 'Rod Laver Arena', 'scheduled', 0, 0, NULL),
(3, 13, 14, 'ATP Masters - Alcaraz vs Sinner', '2024-01-24 18:00:00', 'Centre Court', 'scheduled', 0, 0, NULL);

-- Insert odds for events
INSERT INTO odds (event_id, bet_type_id, outcome_name, odds_value, is_active) VALUES
-- El Clasico (Real Madrid vs Barcelona) - Event ID 1
(1, 1, 'Home Win', 2.10, TRUE),
(1, 1, 'Draw', 3.20, TRUE),
(1, 1, 'Away Win', 3.80, TRUE),
(1, 2, 'Over 2.5 Goals', 1.75, TRUE),
(1, 2, 'Under 2.5 Goals', 2.05, TRUE),
(1, 3, 'Both Teams Score - Yes', 1.65, TRUE),
(1, 3, 'Both Teams Score - No', 2.25, TRUE),

-- Manchester United vs Arsenal - Event ID 2
(2, 1, 'Home Win', 2.45, TRUE),
(2, 1, 'Draw', 3.10, TRUE),
(2, 1, 'Away Win', 2.90, TRUE),
(2, 2, 'Over 2.5 Goals', 1.80, TRUE),
(2, 2, 'Under 2.5 Goals', 2.00, TRUE),

-- Bayern Munich vs PSG - Event ID 3
(3, 1, 'Home Win', 1.95, TRUE),
(3, 1, 'Draw', 3.40, TRUE),
(3, 1, 'Away Win', 4.20, TRUE),

-- Live match - Manchester United vs Bayern Munich - Event ID 4
(4, 1, 'Home Win', 2.20, TRUE),
(4, 1, 'Draw', 2.80, TRUE),
(4, 1, 'Away Win', 3.50, TRUE),

-- Lakers vs Celtics - Event ID 6
(6, 4, 'Lakers Win', 1.85, TRUE),
(6, 4, 'Celtics Win', 1.95, TRUE),
(6, 5, 'Over 220.5 Points', 1.90, TRUE),
(6, 5, 'Under 220.5 Points', 1.90, TRUE),

-- Warriors vs Bulls - Event ID 7
(7, 4, 'Warriors Win', 1.50, TRUE),
(7, 4, 'Bulls Win', 2.60, TRUE),

-- Tennis - Djokovic vs Nadal - Event ID 8
(8, 6, 'Djokovic Win', 1.70, TRUE),
(8, 6, 'Nadal Win', 2.15, TRUE),

-- Tennis - Alcaraz vs Sinner - Event ID 9
(9, 6, 'Alcaraz Win', 1.80, TRUE),
(9, 6, 'Sinner Win', 2.00, TRUE);

-- Create a demo user
INSERT INTO users (username, email, password_hash, first_name, last_name, phone, date_of_birth, balance, status, email_verified) VALUES
('admin', 'admin@demo.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewP5C8p8Jm.vGsHy', 'Admin', 'User', '+1234567890', '1990-01-01', 1000.00, 'active', TRUE),
('johndoe', 'john@demo.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewP5C8p8Jm.vGsHy', 'John', 'Doe', '+1234567891', '1985-05-15', 250.50, 'active', TRUE),
('janedoe', 'jane@demo.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewP5C8p8Jm.vGsHy', 'Jane', 'Doe', '+1234567892', '1992-08-22', 500.75, 'active', TRUE);

-- Note: Password for all demo users is 'password123'

-- Insert sample bets
INSERT INTO bets (user_id, event_id, odds_id, bet_amount, potential_payout, odds_at_bet, bet_type, outcome_selected, status, placed_at) VALUES
-- User 1 (admin) bets
(1, 1, 1, 50.00, 105.00, 2.10, 'Match Result', 'Home Win', 'pending', '2024-01-20 10:00:00'),
(1, 6, 15, 25.00, 46.25, 1.85, 'Match Winner', 'Lakers Win', 'pending', '2024-01-20 11:30:00'),
(1, 5, NULL, 30.00, 60.00, 2.00, 'Match Result', 'Home Win', 'won', '2024-01-15 14:00:00'),

-- User 2 (johndoe) bets  
(2, 1, 3, 20.00, 76.00, 3.80, 'Match Result', 'Away Win', 'pending', '2024-01-20 15:45:00'),
(2, 2, 8, 15.00, 27.00, 1.80, 'Over/Under Goals', 'Over 2.5 Goals', 'pending', '2024-01-21 09:15:00'),

-- User 3 (janedoe) bets
(3, 8, 19, 40.00, 68.00, 1.70, 'Match Winner', 'Djokovic Win', 'pending', '2024-01-21 16:20:00'),
(3, 2, 6, 35.00, 101.50, 2.90, 'Match Result', 'Away Win', 'pending', '2024-01-21 18:00:00');

-- Insert sample transactions
INSERT INTO transactions (user_id, transaction_type, amount, balance_after, description, reference_id, status, created_at, processed_at) VALUES
-- User 1 transactions
(1, 'deposit', 500.00, 500.00, 'Initial deposit', 'DEP_1705737600_1', 'completed', '2024-01-20 08:00:00', '2024-01-20 08:00:01'),
(1, 'deposit', 500.00, 1000.00, 'Second deposit', 'DEP_1705744800_1', 'completed', '2024-01-20 10:00:00', '2024-01-20 10:00:01'),
(1, 'bet_place', -50.00, 950.00, 'Bet placed on event ID: 1', NULL, 'completed', '2024-01-20 10:00:00', '2024-01-20 10:00:00'),
(1, 'bet_place', -25.00, 925.00, 'Bet placed on event ID: 6', NULL, 'completed', '2024-01-20 11:30:00', '2024-01-20 11:30:00'),
(1, 'bet_place', -30.00, 895.00, 'Bet placed on event ID: 5', NULL, 'completed', '2024-01-15 14:00:00', '2024-01-15 14:00:00'),
(1, 'bet_win', 60.00, 955.00, 'Winning payout for bet ID: 3', NULL, 'completed', '2024-01-15 22:00:00', '2024-01-15 22:00:00'),
(1, 'withdrawal', -45.00, 910.00, 'Withdrawal request', 'WD_1705756800_1', 'completed', '2024-01-20 13:20:00', '2024-01-20 13:22:00'),

-- User 2 transactions
(2, 'deposit', 200.00, 200.00, 'Initial deposit', 'DEP_1705737600_2', 'completed', '2024-01-20 09:00:00', '2024-01-20 09:00:01'),
(2, 'deposit', 85.50, 285.50, 'Second deposit', 'DEP_1705748400_2', 'completed', '2024-01-20 11:00:00', '2024-01-20 11:00:01'),
(2, 'bet_place', -20.00, 265.50, 'Bet placed on event ID: 1', NULL, 'completed', '2024-01-20 15:45:00', '2024-01-20 15:45:00'),
(2, 'bet_place', -15.00, 250.50, 'Bet placed on event ID: 2', NULL, 'completed', '2024-01-21 09:15:00', '2024-01-21 09:15:00'),

-- User 3 transactions
(3, 'deposit', 300.00, 300.00, 'Initial deposit', 'DEP_1705737600_3', 'completed', '2024-01-20 12:00:00', '2024-01-20 12:00:01'),
(3, 'deposit', 275.75, 575.75, 'Second deposit', 'DEP_1705752000_3', 'completed', '2024-01-20 14:00:00', '2024-01-20 14:00:01'),
(3, 'bet_place', -40.00, 535.75, 'Bet placed on event ID: 8', NULL, 'completed', '2024-01-21 16:20:00', '2024-01-21 16:20:00'),
(3, 'bet_place', -35.00, 500.75, 'Bet placed on event ID: 2', NULL, 'completed', '2024-01-21 18:00:00', '2024-01-21 18:00:00');

-- Insert sample notifications
INSERT INTO notifications (user_id, title, message, type, is_read, related_bet_id, created_at) VALUES
-- User 1 notifications
(1, 'Welcome!', 'Welcome to SportsBet Pro! Your account has been created successfully.', 'system', TRUE, NULL, '2024-01-20 08:00:00'),
(1, 'Deposit Successful', 'Your deposit of €500.00 has been processed successfully.', 'deposit', TRUE, NULL, '2024-01-20 08:00:01'),
(1, 'Bet Won!', 'Congratulations! Your bet won €60.00', 'bet_result', FALSE, 3, '2024-01-15 22:00:00'),
(1, 'New Promotion', 'Get 50% bonus on your next deposit up to €100!', 'promotion', FALSE, NULL, '2024-01-21 10:00:00'),

-- User 2 notifications  
(2, 'Welcome!', 'Welcome to SportsBet Pro! Your account has been created successfully.', 'system', TRUE, NULL, '2024-01-20 09:00:00'),
(2, 'Bet Placed', 'Your bet of €20.00 on Real Madrid vs Barcelona has been placed successfully.', 'bet_result', TRUE, 4, '2024-01-20 15:45:00'),
(2, 'Live Event', 'Manchester United vs Bayern Munich is now live! Check your bets.', 'system', FALSE, NULL, '2024-01-20 20:00:00'),

-- User 3 notifications
(3, 'Welcome!', 'Welcome to SportsBet Pro! Your account has been created successfully.', 'system', TRUE, NULL, '2024-01-20 12:00:00'),
(3, 'Deposit Successful', 'Your deposit of €275.75 has been processed successfully.', 'deposit', TRUE, NULL, '2024-01-20 14:00:01'),
(3, 'Upcoming Match', 'Your bet on Djokovic vs Nadal starts in 2 hours!', 'bet_result', FALSE, 6, '2024-01-23 13:00:00');

-- Update user balances to match transaction history
UPDATE users SET balance = 1000.00 WHERE id = 1;
UPDATE users SET balance = 250.50 WHERE id = 2;  
UPDATE users SET balance = 500.75 WHERE id = 3;

-- Add some bet statistics
UPDATE bets SET settled_at = '2024-01-15 22:00:00', payout_amount = 60.00 WHERE id = 3;

COMMIT;