CREATE TABLE seats (
    id VARCHAR(50) PRIMARY KEY,
    flight_id VARCHAR(50) NOT NULL,
    seat_number VARCHAR(5) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'FREE' CHECK (status IN ('FREE', 'RESERVED', 'TAKEN')),
    version INT NOT NULL DEFAULT 0,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL DEFAULT NULL,
    UNIQUE (flight_id, seat_number)
);

CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE idempotency_keys (
    id VARCHAR(50) PRIMARY KEY,
    key_value VARCHAR(255) NOT NULL UNIQUE,
    response JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);