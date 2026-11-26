CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE flights (
    id TEXT PRIMARY KEY,
    flight_number TEXT NOT NULL,
    start_short TEXT NOT NULL,
    end_short TEXT NOT NULL,
    start_full TEXT NOT NULL,
    end_full TEXT NOT NULL,
    departure_time TIMESTAMP(3) NOT NULL,
    arrival_time TIMESTAMP(3) NOT NULL
);

CREATE TABLE seats (
    id VARCHAR(50) PRIMARY KEY,
    flight_id VARCHAR(50) NOT NULL,
    seat_number VARCHAR(5) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'FREE' CHECK (status IN ('FREE', 'RESERVED', 'TAKEN')),
    version INT NOT NULL DEFAULT 0,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL DEFAULT NULL,
    UNIQUE (flight_id, seat_number)
);

CREATE TABLE idempotency_keys (
    id VARCHAR(50) PRIMARY KEY,
    key_value VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PROCESSING' CHECK (status IN ('PROCESSING', 'COMPLETED', 'FAILED')),
    status_code INT DEFAULT NULL,
    request_hash VARCHAR(255) NOT NULL,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL DEFAULT NULL
);

ALTER TABLE seats
ADD CONSTRAINT seats_flight_id_fkey
FOREIGN KEY (flight_id)
REFERENCES flights(id)
ON DELETE RESTRICT
ON UPDATE CASCADE;