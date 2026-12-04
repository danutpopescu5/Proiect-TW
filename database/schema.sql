-- Schema StudioDNG, Etapa 10
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS studiodng
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE studiodng;

DROP TABLE IF EXISTS proiecte;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE proiecte (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  gata BOOLEAN NOT NULL DEFAULT FALSE,
  eticheta ENUM('Formula Student', 'Drift', 'Private') NOT NULL DEFAULT 'Formula Student',
  descriere TEXT NULL,
  locatie VARCHAR(150) NULL,
  data VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_proiecte_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_proiecte_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_proiecte_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES ('Competiții'), ('Comercial'), ('Portofoliu');

-- Etapa 10: utilizator demo; autentificarea vine în Etapa 11 (parola nu este folosită încă)
INSERT INTO users (id, nume, email, parola_hash)
VALUES (1, 'Utilizator Demo', 'demo@studiodng.local', 'not-set-until-s11');

INSERT INTO proiecte (user_id, categorie_id, titlu, gata, eticheta, descriere, locatie, data) VALUES
  (
    1,
    1,
    'Formula Student Balkans 2026',
    FALSE,
    'Formula Student',
    'Sesiune foto completă pe circuit: probe dinamice (accelerare, skidpad, autocross) și foto oficială de echipă la boxe.',
    'Circuit Târgu Mureș',
    '15-18 Iulie 2026'
  ),
  (
    1,
    1,
    'Autofest Drift',
    TRUE,
    'Drift',
    'Fotografii de acțiune în virajele de inițiere și cadre slow-motion din runda a 3-a a campionatului de drift.',
    'Arena Drift Track',
    '10 August 2026'
  ),
  (
    1,
    3,
    'Private Session',
    FALSE,
    'Private',
    'Ședință foto privată pentru portofoliu client - Porsche 911 GT3 RS în lumină de apus pe serpentine.',
    'Transfăgărășan',
    '5 Septembrie 2026'
  ),
  (
    1,
    2,
    'Formula Student Czech Republic',
    FALSE,
    'Formula Student',
    'Acoperire media completă pentru monopostul electric pe Autodrom Most.',
    'Autodrom Most, Cehia',
    '2-6 August 2026'
  ),
  (
    1,
    NULL,
    'Transilvania Motor Ring Trackday',
    TRUE,
    'Drift',
    'Cadre dinamice de mare viteză și panning pe virajele rapide din sectorul 2.',
    'Transilvania Motor Ring',
    '22 Septembrie 2026'
  );
