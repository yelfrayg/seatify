param(
    [string]$Container = "seatify-db",
    [string]$Database = "seatify",
    [string]$User = "postgres"
)

$Sql = @'
ALTER TABLE seats DROP CONSTRAINT IF EXISTS seats_pkey;
ALTER TABLE seats ADD PRIMARY KEY (flight_id, seat_number);

UPDATE seats
SET id = seat_number
WHERE id <> seat_number;

INSERT INTO seats (
    id,
    flight_id,
    seat_number,
    status,
    version,
    user_id
)
SELECT
    r.row_number::text || s.letter,
    f.id,
    r.row_number::text || s.letter,
    'FREE',
    0,
    NULL
FROM flights AS f
CROSS JOIN generate_series(1, 10) AS r(row_number)
CROSS JOIN (
    VALUES ('A'), ('B'), ('C'), ('D'), ('E'), ('F')
) AS s(letter)
WHERE NOT EXISTS (
    SELECT 1
    FROM seats AS existing
    WHERE existing.flight_id = f.id
      AND existing.seat_number = r.row_number::text || s.letter
);

SELECT f.id AS flight, count(s.id) AS seat_count
FROM flights AS f
LEFT JOIN seats AS s ON s.flight_id = f.id
GROUP BY f.id
ORDER BY f.id;
'@

$Sql | docker exec -i $Container psql -v ON_ERROR_STOP=1 -U $User -d $Database

if ($LASTEXITCODE -ne 0) {
    throw "Seat seeding failed."
}
