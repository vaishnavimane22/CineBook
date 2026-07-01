-- ============================================================
-- CineBook — Full Database Schema + Seed Data
-- File: backend-API/db/db.sql
-- Run: mysql -u root -p cinebook < db.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS cinebook CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cinebook;

-- ============================================================
-- 1. USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100),
  email        VARCHAR(150) UNIQUE NOT NULL,
  password     VARCHAR(255) NOT NULL,          -- bcrypt hash
  mobile       VARCHAR(20),
  avatar_url   VARCHAR(500),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. CITIES
-- ============================================================
CREATE TABLE IF NOT EXISTS cities (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

-- ============================================================
-- 3. MOVIES
-- ============================================================
CREATE TABLE IF NOT EXISTS movies (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(200) NOT NULL,
  language     VARCHAR(50),
  genre        VARCHAR(200),          -- comma-separated e.g. "Action,Drama"
  format       VARCHAR(100),          -- "2D,3D,IMAX"
  duration_min INT,
  rating       VARCHAR(10),           -- "U", "UA", "A"
  poster_url   VARCHAR(500),
  trailer_url  VARCHAR(500),
  description  TEXT,
  release_date DATE,
  status       ENUM('NOW_SHOWING','COMING_SOON') DEFAULT 'NOW_SHOWING',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 4. CINEMAS
-- ============================================================
CREATE TABLE IF NOT EXISTS cinemas (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  name     VARCHAR(200) NOT NULL,
  city_id  INT NOT NULL,
  address  VARCHAR(500),
  FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE
);

-- ============================================================
-- 5. SCREENS  (each cinema can have multiple screens)
-- ============================================================
CREATE TABLE IF NOT EXISTS screens (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  cinema_id  INT NOT NULL,
  name       VARCHAR(50) NOT NULL,   -- "Screen 1", "Screen 2"
  FOREIGN KEY (cinema_id) REFERENCES cinemas(id) ON DELETE CASCADE
);

-- ============================================================
-- 6. SEAT CATEGORIES  (VIP, Premium, Normal per screen)
-- ============================================================
CREATE TABLE IF NOT EXISTS seat_categories (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  screen_id  INT NOT NULL,
  name       VARCHAR(50) NOT NULL,   -- "VIP", "Premium", "Normal"
  price      DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (screen_id) REFERENCES screens(id) ON DELETE CASCADE
);

-- ============================================================
-- 7. SEATS
-- ============================================================
CREATE TABLE IF NOT EXISTS seats (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  screen_id    INT NOT NULL,
  category_id  INT NOT NULL,
  row_label    CHAR(2) NOT NULL,     -- "A", "B", "AA"
  seat_number  INT NOT NULL,
  UNIQUE KEY uq_seat (screen_id, row_label, seat_number),
  FOREIGN KEY (screen_id)   REFERENCES screens(id)         ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES seat_categories(id) ON DELETE CASCADE
);

-- ============================================================
-- 8. SHOWS  (a movie playing at a screen on a date+time)
-- ============================================================
CREATE TABLE IF NOT EXISTS shows (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  movie_id    INT NOT NULL,
  screen_id   INT NOT NULL,
  show_date   DATE NOT NULL,
  show_time   TIME NOT NULL,
  language    VARCHAR(50),
  format      VARCHAR(20) DEFAULT '2D',
  FOREIGN KEY (movie_id)  REFERENCES movies(id)  ON DELETE CASCADE,
  FOREIGN KEY (screen_id) REFERENCES screens(id) ON DELETE CASCADE
);

-- ============================================================
-- 9. BOOKINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
  id               VARCHAR(20) PRIMARY KEY,           -- e.g. "WF2PGN6"
  user_id          INT NOT NULL,
  show_id          INT NOT NULL,
  payment_method   VARCHAR(50) DEFAULT 'UPI',
  ticket_price     DECIMAL(8,2) NOT NULL,
  convenience_fee  DECIMAL(8,2) DEFAULT 0,
  amount_paid      DECIMAL(8,2) NOT NULL,
  status           ENUM('SUCCESS','FAILED','PENDING') DEFAULT 'PENDING',
  booked_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE CASCADE
);

-- ============================================================
-- 10. BOOKING SEATS  (which specific seats are in a booking)
-- ============================================================
CREATE TABLE IF NOT EXISTS booking_seats (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  booking_id  VARCHAR(20) NOT NULL,
  seat_id     INT NOT NULL,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (seat_id)    REFERENCES seats(id)    ON DELETE CASCADE
);

-- ============================================================
-- ============================================================
-- SEED DATA
-- ============================================================
-- ============================================================

-- Cities
INSERT INTO cities (name) VALUES
  ('Mumbai'), ('Pune'), ('Delhi'), ('Bangalore'),
  ('Hyderabad'), ('Chennai'), ('Kolkata'), ('Nagpur'),
  ('Nashik'), ('Aurangabad'), ('Ichalkaranji'), ('Amravati')
ON DUPLICATE KEY UPDATE name = name;

-- Movies (NOW SHOWING)
INSERT INTO movies (title, language, genre, format, duration_min, rating, poster_url, description, release_date, status) VALUES
  ('Pushpa 2: The Rule',        'Hindi',   'Action,Drama',         '2D,3D',     220, 'UA', 'https://m.media-amazon.com/images/M/MV5BMmI0ZGViYWMtMjE4ZC00NjkyLWI5MTktMzQxMDMzMWQxZGI1XkEyXkFqcGc@._V1_.jpg',         'Pushpa Raj continues his reign in the red sandalwood smuggling world.', '2024-12-05', 'NOW_SHOWING'),
  ('Sky Force',                 'Hindi',   'Action,War',           '2D,IMAX',   135, 'UA', 'https://m.media-amazon.com/images/M/MV5BYWM2MmVlNzItNWFiNi00Mzk4LTlmMzItZTZmMDkwZTAxMzRlXkEyXkFqcGc@._V1_.jpg',    'India''s first air strike story.',                                       '2025-01-24', 'NOW_SHOWING'),
  ('Emergency',                 'Hindi',   'Drama,History',        '2D',        148, 'UA', 'https://m.media-amazon.com/images/M/MV5BYWI4ZjE0YTUtOGFjNy00ZjkwLTg2NDAtZWFkOTljMmRhODA2XkEyXkFqcGc@._V1_.jpg',      'Kangana Ranaut as Indira Gandhi in the Emergency era.',                  '2025-01-17', 'NOW_SHOWING'),
  ('Mufasa: The Lion King',     'Hindi',   'Animation,Adventure',  '2D,3D,IMAX',118, 'U', 'https://m.media-amazon.com/images/M/MV5BMzgxNTMzNjQtYzg5YS00NDE2LTk3NzktMDQ4MDczYjg1YWI2XkEyXkFqcGc@._V1_.jpg',  'The origin story of Mufasa.',                                            '2024-12-20', 'NOW_SHOWING'),
  ('Krantijyoti Vidyalay',      'Marathi', 'Drama',                '2D',        135, 'U',  NULL, 'A heartwarming Marathi drama about a school.',                          '2026-01-10', 'NOW_SHOWING'),
  ('Chhaava',                   'Hindi',   'Action,History',       '2D,IMAX',   166, 'UA', 'https://m.media-amazon.com/images/M/MV5BNTI3ZTMwNDctNzFhOS00ZGU1LTg1ODYtN2Q0YjlhNjYwY2NlXkEyXkFqcGc@._V1_.jpg',       'The story of Chhatrapati Sambhaji Maharaj.',                             '2025-02-14', 'NOW_SHOWING')
ON DUPLICATE KEY UPDATE title = title;

-- Movies (COMING SOON)
INSERT INTO movies (title, language, genre, format, duration_min, rating, poster_url, description, release_date, status) VALUES
  ('Mission: Impossible 8',     'English', 'Action,Thriller',      '2D,IMAX',   163, 'UA', 'https://m.media-amazon.com/images/M/MV5BZGZhYjliYTYtNGVjNS00ZjQ2LWFiNTYtYWEyMjJkOWEyMDUwXkEyXkFqcGc@._V1_.jpg',  'Ethan Hunt faces his deadliest mission yet.',                            '2025-05-23', 'COMING_SOON'),
  ('Avengers: Doomsday',        'English', 'Action,Superhero',     '2D,3D,IMAX',150, 'UA', NULL, 'Marvel''s biggest crossover event.',                                     '2025-05-02', 'COMING_SOON'),
  ('Sikandar',                  'Hindi',   'Action,Drama',         '2D,IMAX',   NULL,'UA', NULL, 'Salman Khan in a high-octane action thriller.',                          '2025-03-30', 'COMING_SOON')
ON DUPLICATE KEY UPDATE title = title;

-- Cinemas
INSERT INTO cinemas (name, city_id, address) VALUES
  ('PVR: Phoenix Mall, Pune',           (SELECT id FROM cities WHERE name='Pune'),      'Phoenix Market City, Nagar Road, Pune'),
  ('Cinepolis: Amanora, Pune',          (SELECT id FROM cities WHERE name='Pune'),      'Amanora Mall, Hadapsar, Pune'),
  ('INOX: Pune Central',                (SELECT id FROM cities WHERE name='Pune'),      'Central Mall, Shivaji Nagar, Pune'),
  ('PVR: Oberoi Mall, Mumbai',          (SELECT id FROM cities WHERE name='Mumbai'),    'Oberoi Mall, Goregaon East, Mumbai'),
  ('INOX: R City, Mumbai',              (SELECT id FROM cities WHERE name='Mumbai'),    'R City Mall, Ghatkopar West, Mumbai'),
  ('Cinepolis: Vegas Mall, Delhi',      (SELECT id FROM cities WHERE name='Delhi'),     'Vegas Mall, Dwarka, Delhi'),
  ('PVR: Forum Mall, Bangalore',        (SELECT id FROM cities WHERE name='Bangalore'), 'Forum Value Mall, Whitefield, Bangalore'),
  ('Fortune Cineplex: Ichalkaranji',    (SELECT id FROM cities WHERE name='Ichalkaranji'), 'Main Chowk, Ichalkaranji'),
  ('Raj Talkies: Nagpur',               (SELECT id FROM cities WHERE name='Nagpur'),    'Sitabuldi, Nagpur'),
  ('Cinemax: Amravati',                 (SELECT id FROM cities WHERE name='Amravati'),  'Rajkamal Chowk, Amravati')
ON DUPLICATE KEY UPDATE name = name;

-- Screens (2 per cinema for brevity)
INSERT INTO screens (cinema_id, name)
SELECT c.id, s.sname FROM cinemas c
JOIN (SELECT 'Screen 1' AS sname UNION ALL SELECT 'Screen 2') s ON 1=1
ON DUPLICATE KEY UPDATE name = name;

-- Seat categories for every screen
INSERT INTO seat_categories (screen_id, name, price)
SELECT s.id, cat.cname, cat.cprice FROM screens s
JOIN (
  SELECT 'VIP'     AS cname, 150.00 AS cprice UNION ALL
  SELECT 'Premium',           120.00           UNION ALL
  SELECT 'Normal',             80.00
) cat ON 1=1
ON DUPLICATE KEY UPDATE price = cat.cprice;

-- Seats: rows A-E for VIP (seats 1-10), F-J for Premium (1-12), K-P for Normal (1-14)
-- We use a stored procedure pattern via repeated inserts for brevity

-- VIP rows A-E
INSERT IGNORE INTO seats (screen_id, category_id, row_label, seat_number)
SELECT sc.screen_id, sc.id, r.row_label, n.n
FROM seat_categories sc
JOIN (SELECT 'A' AS row_label UNION ALL SELECT 'B' UNION ALL SELECT 'C' UNION ALL SELECT 'D' UNION ALL SELECT 'E') r
JOIN (SELECT 1 n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
      UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10) n
WHERE sc.name = 'VIP';

-- Premium rows F-J
INSERT IGNORE INTO seats (screen_id, category_id, row_label, seat_number)
SELECT sc.screen_id, sc.id, r.row_label, n.n
FROM seat_categories sc
JOIN (SELECT 'F' AS row_label UNION ALL SELECT 'G' UNION ALL SELECT 'H' UNION ALL SELECT 'I' UNION ALL SELECT 'J') r
JOIN (SELECT 1 n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
      UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12) n
WHERE sc.name = 'Premium';

-- Normal rows K-P
INSERT IGNORE INTO seats (screen_id, category_id, row_label, seat_number)
SELECT sc.screen_id, sc.id, r.row_label, n.n
FROM seat_categories sc
JOIN (SELECT 'K' AS row_label UNION ALL SELECT 'L' UNION ALL SELECT 'M' UNION ALL SELECT 'N' UNION ALL SELECT 'O' UNION ALL SELECT 'P') r
JOIN (SELECT 1 n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7
      UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12 UNION ALL SELECT 13 UNION ALL SELECT 14) n
WHERE sc.name = 'Normal';

-- Shows: generate shows for next 7 days for each now-showing movie × each cinema screen 1
-- (Demo: 3 show times per day)
INSERT IGNORE INTO shows (movie_id, screen_id, show_date, show_time, language, format)
SELECT m.id, sc.id, DATE_ADD(CURDATE(), INTERVAL d.d DAY), t.show_time, m.language, '2D'
FROM movies m
JOIN screens sc ON sc.name = 'Screen 1'
JOIN (SELECT 0 d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
      UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6) d
JOIN (SELECT '10:00:00' AS show_time UNION ALL SELECT '13:15:00' UNION ALL SELECT '16:30:00' UNION ALL SELECT '20:00:00') t
WHERE m.status = 'NOW_SHOWING';

-- Demo user (password: "demo1234" — bcrypt hash)
INSERT IGNORE INTO users (name, email, password, mobile) VALUES
  ('Demo User', 'demo@cinebook.in', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LnS8mi2ndCc', '9876543210');

-- Demo booking
INSERT IGNORE INTO bookings (id, user_id, show_id, payment_method, ticket_price, convenience_fee, amount_paid, status, booked_at)
SELECT 'WF2PGN6', u.id, sh.id, 'UPI', 80.00, 9.44, 89.44, 'SUCCESS', '2026-01-14 10:14:00'
FROM users u, shows sh
WHERE u.email = 'demo@cinebook.in'
LIMIT 1;
