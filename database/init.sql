CREATE TABLE IF NOT EXISTS app_status (
    id INT PRIMARY KEY,
    message VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO app_status (id, message)
VALUES (1, 'La base de données est prête');