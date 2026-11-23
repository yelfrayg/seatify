INSERT INTO seats (id, flight_id, seat_number, status, version, user_id) VALUES
('1', 'LH400', '1A', 'FREE', 0, NULL),
('2', 'LH400', '1B', 'FREE', 0, NULL),
('3', 'LH400', '1C', 'FREE', 0, NULL),
('4', 'LH400', '1D', 'FREE', 0, NULL),
('5', 'LH400', '1E', 'FREE', 0, NULL),
('6', 'LH400', '1F', 'FREE', 0, NULL),
('7', 'LH400', '2A', 'TAKEN', 1, 1),
('8', 'LH400', '2B', 'TAKEN', 1, 1),
('9', 'LH400', '2C', 'FREE', 0, NULL),
('10', 'LH400', '2D', 'FREE', 0, NULL),
('11', 'LH400', '2E', 'FREE', 0, NULL),
('12', 'LH400', '2F', 'FREE', 0, NULL),
('13', 'LH400', '3A', 'FREE', 0, NULL),
('14', 'LH400', '3B', 'FREE', 0, NULL),
('15', 'LH400', '3C', 'FREE', 0, NULL),
('16', 'LH400', '3D', 'FREE', 0, NULL),
('17', 'LH400', '3E', 'FREE', 0, NULL),
('18', 'LH400', '3F', 'FREE', 0, NULL),
('19', 'LH400', '4A', 'FREE', 0, NULL),
('20', 'LH400', '4B', 'FREE', 0, NULL),
('21', 'LH400', '4C', 'FREE', 0, NULL),
('22', 'LH400', '4D', 'FREE', 0, NULL),
('23', 'LH400', '4E', 'FREE', 0, NULL),
('24', 'LH400', '4F', 'FREE', 0, NULL),
('25', 'LH400', '5A', 'FREE', 0, NULL),
('26', 'LH400', '5B', 'FREE', 0, NULL),
('27', 'LH400', '5C', 'FREE', 0, NULL),
('28', 'LH400', '5D', 'FREE', 0, NULL),
('29', 'LH400', '5E', 'FREE', 0, NULL),
('30', 'LH400', '5F', 'FREE', 0, NULL),
('31', 'LH400', '6A', 'FREE', 0, NULL),
('32', 'LH400', '6B', 'FREE', 0, NULL),
('33', 'LH400', '6C', 'FREE', 0, NULL),
('34', 'LH400', '6D', 'FREE', 0, NULL),
('35', 'LH400', '6E', 'FREE', 0, NULL),
('36', 'LH400', '6F', 'FREE', 0, NULL),
('37', 'LH400', '7A', 'FREE', 0, NULL),
('38', 'LH400', '7B', 'FREE', 0, NULL),
('39', 'LH400', '7C', 'FREE', 0, NULL),
('40', 'LH400', '7D', 'FREE', 0, NULL),
('41', 'LH400', '7E', 'FREE', 0, NULL),
('42', 'LH400', '7F', 'FREE', 0, NULL),
('43', 'LH400', '8A', 'FREE', 0, NULL),
('44', 'LH400', '8B', 'FREE', 0, NULL),
('45', 'LH400', '8C', 'FREE', 0, NULL),
('46', 'LH400', '8D', 'FREE', 0, NULL),
('47', 'LH400', '8E', 'FREE', 0, NULL),
('48', 'LH400', '8F', 'FREE', 0, NULL),
('49', 'LH400', '9A', 'FREE', 0, NULL),
('50', 'LH400', '9B', 'FREE', 0, NULL),
('51', 'LH400', '9C', 'FREE', 0, NULL),
('52', 'LH400', '9D', 'FREE', 0, NULL),
('53', 'LH400', '9E', 'FREE', 0, NULL),
('54', 'LH400', '9F', 'FREE', 0, NULL),
('55', 'LH400', '10A', 'FREE', 0, NULL),
('56', 'LH400', '10B', 'FREE', 0, NULL),
('57', 'LH400', '10C', 'FREE', 0, NULL),
('58', 'LH400', '10D', 'FREE', 0, NULL),
('59', 'LH400', '10E', 'FREE', 0, NULL),
('60', 'LH400', '10F', 'FREE', 0, NULL);

INSERT INTO flights (id, flight_number, start_short, end_short, start_full, end_full, departure_time, arrival_time) VALUES
('LH400', 'LH400', 'FRA', 'JFK', 'Frankfurt Airport', 'John F. Kennedy International Airport', '2024-06-01 10:00:00', '2024-06-01 14:00:00'),
('LH401', 'LH401', 'JFK', 'FRA', 'John F. Kennedy International Airport', 'Frankfurt Airport', '2024-06-02 16:00:00', '2024-06-02 20:00:00'),
('LH402', 'LH402', 'FRA', 'LAX', 'Frankfurt Airport', 'Los Angeles International Airport', '2024-06-03 09:00:00', '2024-06-03 13:00:00'),
('LH403', 'LH403', 'LAX', 'FRA', 'Los Angeles International Airport', 'Frankfurt Airport', '2024-06-04 15:00:00', '2024-06-04 19:00:00'),
('LH406', 'LH406', 'FRA', 'MIA', 'Frankfurt Airport', 'Miami International Airport', '2024-06-07 12:00:00', '2024-06-07 16:00:00'),
('LH407', 'LH407', 'MIA', 'FRA', 'Miami International Airport', 'Frankfurt Airport', '2024-06-08 18:00:00', '2024-06-08 22:00:00'),
('LH408', 'LH408', 'FRA', 'SEA', 'Frankfurt Airport', 'Seattle-Tacoma International Airport', '2024-06-09 13:00:00', '2024-06-09 17:00:00'),
('LH409', 'LH409', 'SEA', 'FRA', 'Seattle-Tacoma International Airport', 'Frankfurt Airport', '2024-06-10 19:00:00', '2024-06-10 23:00:00'),
('LH410', 'LH410', 'FRA', 'JFK', 'Frankfurt Airport', 'John F. Kennedy International Airport', '2024-06-01 16:30:00', '2024-06-01 20:30:00'),
('LH411', 'LH411', 'FRA', 'JFK', 'Frankfurt Airport', 'John F. Kennedy International Airport', '2024-06-01 20:00:00', '2024-06-02 00:00:00'),
('LH412', 'LH412', 'FRA', 'JFK', 'Frankfurt Airport', 'John F. Kennedy International Airport', '2024-06-02 08:30:00', '2024-06-02 12:30:00');

INSERT INTO seats (id, flight_id, seat_number, status, version, user_id)
SELECT
    flight_id || '-' || seat_number,
    flight_id,
    seat_number,
    'FREE',
    0,
    NULL
FROM (
    SELECT 'LH410' AS flight_id
    UNION ALL SELECT 'LH411'
    UNION ALL SELECT 'LH412'
) flights
CROSS JOIN generate_series(1, 10) AS row_number
CROSS JOIN unnest(ARRAY['A', 'B', 'C', 'D', 'E', 'F']) AS seat_letter
CROSS JOIN LATERAL (SELECT row_number::TEXT || seat_letter::TEXT AS seat_number) AS seat;
-- INSERT INTO idempotency_keys (id, key_value) VALUES
-- ('1', 'fsx2m2n4'),
-- ('2', 'g7h8j9k0'),
-- ('3', 'l1m2n3o4'),
-- ('4', 'p5q6r7s8'),
-- ('5', 't9u0v1w2');