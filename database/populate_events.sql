-- Insert sample sports events with simulated matches
-- Each sport will have 10+ matches, each lasting ~3 minutes

-- First, ensure we have sports
INSERT IGNORE INTO sports (id, name, description, icon, created_at) VALUES
(1, 'Fútbol', 'Partidos de fútbol simulados', 'football', NOW()),
(2, 'Tenis', 'Partidos de tenis simulados', 'tennis', NOW()),
(3, 'Baloncesto', 'Partidos de baloncesto simulados', 'basketball', NOW()),
(4, 'Béisbol', 'Partidos de béisbol simulados', 'baseball', NOW()),
(5, 'Hockey', 'Partidos de hockey simulados', 'hockey', NOW());

-- Insert teams for Football
INSERT IGNORE INTO teams (id, name, sport_id, logo_url, created_at) VALUES
(1, 'Real Madrid', 1, 'https://via.placeholder.com/100?text=Real+Madrid', NOW()),
(2, 'Barcelona', 1, 'https://via.placeholder.com/100?text=Barcelona', NOW()),
(3, 'Manchester United', 1, 'https://via.placeholder.com/100?text=Man+Utd', NOW()),
(4, 'Liverpool', 1, 'https://via.placeholder.com/100?text=Liverpool', NOW()),
(5, 'Bayern Munich', 1, 'https://via.placeholder.com/100?text=Bayern', NOW()),
(6, 'Paris Saint-Germain', 1, 'https://via.placeholder.com/100?text=PSG', NOW()),
(7, 'AC Milan', 1, 'https://via.placeholder.com/100?text=Milan', NOW()),
(8, 'Chelsea', 1, 'https://via.placeholder.com/100?text=Chelsea', NOW()),
(9, 'Juventus', 1, 'https://via.placeholder.com/100?text=Juventus', NOW()),
(10, 'Arsenal', 1, 'https://via.placeholder.com/100?text=Arsenal', NOW()),
(11, 'Inter Milan', 1, 'https://via.placeholder.com/100?text=Inter', NOW()),
(12, 'Atlético Madrid', 1, 'https://via.placeholder.com/100?text=Atletico', NOW());

-- Insert teams for Tennis
INSERT IGNORE INTO teams (id, name, sport_id, logo_url, created_at) VALUES
(13, 'Novak Djokovic', 2, 'https://via.placeholder.com/100?text=Djokovic', NOW()),
(14, 'Rafael Nadal', 2, 'https://via.placeholder.com/100?text=Nadal', NOW()),
(15, 'Roger Federer', 2, 'https://via.placeholder.com/100?text=Federer', NOW()),
(16, 'Dominic Thiem', 2, 'https://via.placeholder.com/100?text=Thiem', NOW()),
(17, 'Matteo Berrettini', 2, 'https://via.placeholder.com/100?text=Berrettini', NOW()),
(18, 'Alexander Zverev', 2, 'https://via.placeholder.com/100?text=Zverev', NOW()),
(19, 'Gael Monfils', 2, 'https://via.placeholder.com/100?text=Monfils', NOW()),
(20, 'Daniil Medvedev', 2, 'https://via.placeholder.com/100?text=Medvedev', NOW()),
(21, 'Stefanos Tsitsipas', 2, 'https://via.placeholder.com/100?text=Tsitsipas', NOW()),
(22, 'Diego Schwartzman', 2, 'https://via.placeholder.com/100?text=Schwartzman', NOW()),
(23, 'Milos Raonic', 2, 'https://via.placeholder.com/100?text=Raonic', NOW()),
(24, 'Karen Khachanov', 2, 'https://via.placeholder.com/100?text=Khachanov', NOW());

-- Insert teams for Basketball
INSERT IGNORE INTO teams (id, name, sport_id, logo_url, created_at) VALUES
(25, 'Lakers', 3, 'https://via.placeholder.com/100?text=Lakers', NOW()),
(26, 'Boston Celtics', 3, 'https://via.placeholder.com/100?text=Celtics', NOW()),
(27, 'Golden State Warriors', 3, 'https://via.placeholder.com/100?text=Warriors', NOW()),
(28, 'Miami Heat', 3, 'https://via.placeholder.com/100?text=Heat', NOW()),
(29, 'Brooklyn Nets', 3, 'https://via.placeholder.com/100?text=Nets', NOW()),
(30, 'Phoenix Suns', 3, 'https://via.placeholder.com/100?text=Suns', NOW()),
(31, 'Denver Nuggets', 3, 'https://via.placeholder.com/100?text=Nuggets', NOW()),
(32, 'Chicago Bulls', 3, 'https://via.placeholder.com/100?text=Bulls', NOW()),
(33, 'Los Angeles Clippers', 3, 'https://via.placeholder.com/100?text=Clippers', NOW()),
(34, 'Dallas Mavericks', 3, 'https://via.placeholder.com/100?text=Mavericks', NOW()),
(35, 'Milwaukee Bucks', 3, 'https://via.placeholder.com/100?text=Bucks', NOW()),
(36, 'New York Knicks', 3, 'https://via.placeholder.com/100?text=Knicks', NOW());

-- Insert teams for Baseball
INSERT IGNORE INTO teams (id, name, sport_id, logo_url, created_at) VALUES
(37, 'Yankees', 4, 'https://via.placeholder.com/100?text=Yankees', NOW()),
(38, 'Red Sox', 4, 'https://via.placeholder.com/100?text=Red+Sox', NOW()),
(39, 'LA Dodgers', 4, 'https://via.placeholder.com/100?text=Dodgers', NOW()),
(40, 'San Francisco Giants', 4, 'https://via.placeholder.com/100?text=Giants', NOW()),
(41, 'Chicago Cubs', 4, 'https://via.placeholder.com/100?text=Cubs', NOW()),
(42, 'Boston Red Sox', 4, 'https://via.placeholder.com/100?text=Boston', NOW()),
(43, 'Houston Astros', 4, 'https://via.placeholder.com/100?text=Astros', NOW()),
(44, 'Los Angeles Angels', 4, 'https://via.placeholder.com/100?text=Angels', NOW()),
(45, 'Toronto Blue Jays', 4, 'https://via.placeholder.com/100?text=Blue+Jays', NOW()),
(46, 'Oakland Athletics', 4, 'https://via.placeholder.com/100?text=Athletics', NOW()),
(47, 'Seattle Mariners', 4, 'https://via.placeholder.com/100?text=Mariners', NOW()),
(48, 'Arizona Diamondbacks', 4, 'https://via.placeholder.com/100?text=Diamondbacks', NOW());

-- Insert teams for Hockey
INSERT IGNORE INTO teams (id, name, sport_id, logo_url, created_at) VALUES
(49, 'Toronto Maple Leafs', 5, 'https://via.placeholder.com/100?text=Maple+Leafs', NOW()),
(50, 'Montreal Canadiens', 5, 'https://via.placeholder.com/100?text=Canadiens', NOW()),
(51, 'New York Rangers', 5, 'https://via.placeholder.com/100?text=Rangers', NOW()),
(52, 'Boston Bruins', 5, 'https://via.placeholder.com/100?text=Bruins', NOW()),
(53, 'Pittsburgh Penguins', 5, 'https://via.placeholder.com/100?text=Penguins', NOW()),
(54, 'Philadelphia Flyers', 5, 'https://via.placeholder.com/100?text=Flyers', NOW()),
(55, 'Detroit Red Wings', 5, 'https://via.placeholder.com/100?text=Red+Wings', NOW()),
(56, 'Washington Capitals', 5, 'https://via.placeholder.com/100?text=Capitals', NOW()),
(57, 'Chicago Blackhawks', 5, 'https://via.placeholder.com/100?text=Blackhawks', NOW()),
(58, 'St. Louis Blues', 5, 'https://via.placeholder.com/100?text=Blues', NOW()),
(59, 'Dallas Stars', 5, 'https://via.placeholder.com/100?text=Stars', NOW()),
(60, 'Colorado Avalanche', 5, 'https://via.placeholder.com/100?text=Avalanche', NOW());

-- Football Events - 10 matches starting now, each 3 minutes apart
INSERT INTO events (sport_id, home_team_id, away_team_id, event_name, event_date, status, created_at) VALUES
(1, 1, 2, 'Real Madrid vs Barcelona', DATE_ADD(NOW(), INTERVAL 0 MINUTE), 'scheduled', NOW()),
(1, 3, 4, 'Manchester United vs Liverpool', DATE_ADD(NOW(), INTERVAL 3 MINUTE), 'scheduled', NOW()),
(1, 5, 6, 'Bayern Munich vs PSG', DATE_ADD(NOW(), INTERVAL 6 MINUTE), 'scheduled', NOW()),
(1, 7, 8, 'AC Milan vs Chelsea', DATE_ADD(NOW(), INTERVAL 9 MINUTE), 'scheduled', NOW()),
(1, 9, 10, 'Juventus vs Arsenal', DATE_ADD(NOW(), INTERVAL 12 MINUTE), 'scheduled', NOW()),
(1, 11, 12, 'Inter Milan vs Atlético Madrid', DATE_ADD(NOW(), INTERVAL 15 MINUTE), 'scheduled', NOW()),
(1, 2, 3, 'Barcelona vs Manchester United', DATE_ADD(NOW(), INTERVAL 18 MINUTE), 'scheduled', NOW()),
(1, 4, 5, 'Liverpool vs Bayern Munich', DATE_ADD(NOW(), INTERVAL 21 MINUTE), 'scheduled', NOW()),
(1, 6, 7, 'PSG vs AC Milan', DATE_ADD(NOW(), INTERVAL 24 MINUTE), 'scheduled', NOW()),
(1, 8, 9, 'Chelsea vs Juventus', DATE_ADD(NOW(), INTERVAL 27 MINUTE), 'scheduled', NOW()),
(1, 10, 11, 'Arsenal vs Inter Milan', DATE_ADD(NOW(), INTERVAL 30 MINUTE), 'scheduled', NOW());

-- Tennis Events - 10 matches
INSERT INTO events (sport_id, home_team_id, away_team_id, event_name, event_date, status, created_at) VALUES
(2, 13, 14, 'Djokovic vs Nadal', DATE_ADD(NOW(), INTERVAL 0 MINUTE), 'scheduled', NOW()),
(2, 15, 16, 'Federer vs Thiem', DATE_ADD(NOW(), INTERVAL 3 MINUTE), 'scheduled', NOW()),
(2, 17, 18, 'Berrettini vs Zverev', DATE_ADD(NOW(), INTERVAL 6 MINUTE), 'scheduled', NOW()),
(2, 19, 20, 'Monfils vs Medvedev', DATE_ADD(NOW(), INTERVAL 9 MINUTE), 'scheduled', NOW()),
(2, 21, 22, 'Tsitsipas vs Schwartzman', DATE_ADD(NOW(), INTERVAL 12 MINUTE), 'scheduled', NOW()),
(2, 23, 24, 'Raonic vs Khachanov', DATE_ADD(NOW(), INTERVAL 15 MINUTE), 'scheduled', NOW()),
(2, 14, 15, 'Nadal vs Federer', DATE_ADD(NOW(), INTERVAL 18 MINUTE), 'scheduled', NOW()),
(2, 16, 17, 'Thiem vs Berrettini', DATE_ADD(NOW(), INTERVAL 21 MINUTE), 'scheduled', NOW()),
(2, 18, 19, 'Zverev vs Monfils', DATE_ADD(NOW(), INTERVAL 24 MINUTE), 'scheduled', NOW()),
(2, 20, 21, 'Medvedev vs Tsitsipas', DATE_ADD(NOW(), INTERVAL 27 MINUTE), 'scheduled', NOW()),
(2, 22, 23, 'Schwartzman vs Raonic', DATE_ADD(NOW(), INTERVAL 30 MINUTE), 'scheduled', NOW());

-- Basketball Events - 10 matches
INSERT INTO events (sport_id, home_team_id, away_team_id, event_name, event_date, status, created_at) VALUES
(3, 25, 26, 'Lakers vs Celtics', DATE_ADD(NOW(), INTERVAL 0 MINUTE), 'scheduled', NOW()),
(3, 27, 28, 'Warriors vs Heat', DATE_ADD(NOW(), INTERVAL 3 MINUTE), 'scheduled', NOW()),
(3, 29, 30, 'Nets vs Suns', DATE_ADD(NOW(), INTERVAL 6 MINUTE), 'scheduled', NOW()),
(3, 31, 32, 'Nuggets vs Bulls', DATE_ADD(NOW(), INTERVAL 9 MINUTE), 'scheduled', NOW()),
(3, 33, 34, 'Clippers vs Mavericks', DATE_ADD(NOW(), INTERVAL 12 MINUTE), 'scheduled', NOW()),
(3, 35, 36, 'Bucks vs Knicks', DATE_ADD(NOW(), INTERVAL 15 MINUTE), 'scheduled', NOW()),
(3, 26, 27, 'Celtics vs Warriors', DATE_ADD(NOW(), INTERVAL 18 MINUTE), 'scheduled', NOW()),
(3, 28, 29, 'Heat vs Nets', DATE_ADD(NOW(), INTERVAL 21 MINUTE), 'scheduled', NOW()),
(3, 30, 31, 'Suns vs Nuggets', DATE_ADD(NOW(), INTERVAL 24 MINUTE), 'scheduled', NOW()),
(3, 32, 33, 'Bulls vs Clippers', DATE_ADD(NOW(), INTERVAL 27 MINUTE), 'scheduled', NOW()),
(3, 34, 35, 'Mavericks vs Bucks', DATE_ADD(NOW(), INTERVAL 30 MINUTE), 'scheduled', NOW());

-- Baseball Events - 10 matches
INSERT INTO events (sport_id, home_team_id, away_team_id, event_name, event_date, status, created_at) VALUES
(4, 37, 38, 'Yankees vs Red Sox', DATE_ADD(NOW(), INTERVAL 0 MINUTE), 'scheduled', NOW()),
(4, 39, 40, 'LA Dodgers vs SF Giants', DATE_ADD(NOW(), INTERVAL 3 MINUTE), 'scheduled', NOW()),
(4, 41, 42, 'Cubs vs Boston Red Sox', DATE_ADD(NOW(), INTERVAL 6 MINUTE), 'scheduled', NOW()),
(4, 43, 44, 'Astros vs Angels', DATE_ADD(NOW(), INTERVAL 9 MINUTE), 'scheduled', NOW()),
(4, 45, 46, 'Blue Jays vs Athletics', DATE_ADD(NOW(), INTERVAL 12 MINUTE), 'scheduled', NOW()),
(4, 47, 48, 'Mariners vs Diamondbacks', DATE_ADD(NOW(), INTERVAL 15 MINUTE), 'scheduled', NOW()),
(4, 38, 39, 'Red Sox vs LA Dodgers', DATE_ADD(NOW(), INTERVAL 18 MINUTE), 'scheduled', NOW()),
(4, 40, 41, 'SF Giants vs Cubs', DATE_ADD(NOW(), INTERVAL 21 MINUTE), 'scheduled', NOW()),
(4, 42, 43, 'Boston Red Sox vs Astros', DATE_ADD(NOW(), INTERVAL 24 MINUTE), 'scheduled', NOW()),
(4, 44, 45, 'Angels vs Blue Jays', DATE_ADD(NOW(), INTERVAL 27 MINUTE), 'scheduled', NOW()),
(4, 46, 47, 'Athletics vs Mariners', DATE_ADD(NOW(), INTERVAL 30 MINUTE), 'scheduled', NOW());

-- Hockey Events - 10 matches
INSERT INTO events (sport_id, home_team_id, away_team_id, event_name, event_date, status, created_at) VALUES
(5, 49, 50, 'Maple Leafs vs Canadiens', DATE_ADD(NOW(), INTERVAL 0 MINUTE), 'scheduled', NOW()),
(5, 51, 52, 'Rangers vs Bruins', DATE_ADD(NOW(), INTERVAL 3 MINUTE), 'scheduled', NOW()),
(5, 53, 54, 'Penguins vs Flyers', DATE_ADD(NOW(), INTERVAL 6 MINUTE), 'scheduled', NOW()),
(5, 55, 56, 'Red Wings vs Capitals', DATE_ADD(NOW(), INTERVAL 9 MINUTE), 'scheduled', NOW()),
(5, 57, 58, 'Blackhawks vs Blues', DATE_ADD(NOW(), INTERVAL 12 MINUTE), 'scheduled', NOW()),
(5, 59, 60, 'Stars vs Avalanche', DATE_ADD(NOW(), INTERVAL 15 MINUTE), 'scheduled', NOW()),
(5, 50, 51, 'Canadiens vs Rangers', DATE_ADD(NOW(), INTERVAL 18 MINUTE), 'scheduled', NOW()),
(5, 52, 53, 'Bruins vs Penguins', DATE_ADD(NOW(), INTERVAL 21 MINUTE), 'scheduled', NOW()),
(5, 54, 55, 'Flyers vs Red Wings', DATE_ADD(NOW(), INTERVAL 24 MINUTE), 'scheduled', NOW()),
(5, 56, 57, 'Capitals vs Blackhawks', DATE_ADD(NOW(), INTERVAL 27 MINUTE), 'scheduled', NOW()),
(5, 58, 59, 'Blues vs Stars', DATE_ADD(NOW(), INTERVAL 30 MINUTE), 'scheduled', NOW());
