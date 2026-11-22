# seatify

seatify is a flight seat-booking application focused on concurrency,
authentication and reliable request processing.

Its main purpose is to represent a secure and robust backend, using Node.js, Express, Typescript and PostgreSQL with Prisma 8.0.

## Security and consistency features

### [x] Authentication and password protection

Users can register and log in through:

`POST /api/users/register`
`POST /api/users/login`

- Passwords are hashed using SHA-256.
- Email addresses are unique in the database, preventing duplicate accounts.

After login, the frontend stores the user's id in `localStorage` and sends
the user ID with booking requests. For the moment, this is a lightweight application-level
authentication flow for the project; production applications should replace it with server-side sessions or signed, expiring tokens and should validate the user identity on the server for every protected operation.

### [x] Optimistic locking with version numbers

Every seat has a `version` field. A reservation request:

1. Reads the current seat version.
2. Updates the seat only if the requested version still matches.
3. Increments the version on success.

The update also requires the seat to be `FREE`:

```text
    await db.orm.public.Seat.where({
            flightId: flightId,
            seatNumber: seatNumber,
            userId: null,
            status: "FREE" as SeatStatus,
            version: currentVersion, // Überprüfen der Version
        }).update({
            status: "RESERVED" as SeatStatus,
            userId: userId,
            version: currentVersion + 1,
            reservedAt: new Date(),
        });
```

This is a compare-and-swap operation. If two users try to reserve the same seat concurrently, only the request that matches the current version succeeds.

The other request receives a conflict instead of overwriting the reservation.

Seat states are:

- `FREE` — available for reservation
- `RESERVED` — temporarily reserved
- `TAKEN` — finally booked

Therefore, `RESERVED` seats can only be bought by users, who mad the reservation in the first place.

### [] Idempotency keys

The frontend creates a UUID for each reservation or booking request and sends
it in the `Idempotency-Key` header:

```http
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
```

The middleware checks whether the key was recently processed. A duplicate
request is rejected with `409 Conflict`, so retries cannot reserve the same
seat repeatedly. Keys are stored in the `idempotency_keys` table and checked
within the configured ten-second window.

Retries must reuse the same idempotency key. A new key represents a new
request.

### Database constraints

The database provides additional consistency guarantees:

- `users.email` is unique.
- `idempotency_keys.key_value` is unique.
- `(flight_id, seat_number)` is unique.
- Seat statuses are restricted to `FREE`, `RESERVED` and `TAKEN`.
- Seat ownership can be cleared automatically when a referenced user is deleted.

These constraints protect the data even if requests bypass the frontend.

## Request flow

```text
Frontend
   |
   | Idempotency-Key + User-Id
   v
Express route
   |
   v
Idempotency middleware
   |
   | not logged in -> 403
   | duplicate -> 409
   v
Controller
   |
   v
Seat service
   | version/status compare-and-swap
   v
PostgreSQL
```

## API endpoints (examples)

### Register

```http
POST /api/users/register
Content-Type: application/json
```

```json
{
  "firstName": "Lukas",
  "lastName": "Podolski",
  "email": "poldi@example.com",
  "password": "password123"
}
```

### Login

```http
POST /api/users/login
Content-Type: application/json
```

```json
{
  "email": "poldi@example.com",
  "password": "password123"
}
```

### Read seats

```http
GET /api/seats/LH400
```

### Reserve a seat

```http
PUT /api/seats/reserve/LH400/12C
Idempotency-Key: <unique-request-id>
User-Id: <logged-in-user-id>
```

### Complete a booking

```http
PUT /api/seats/book/LH400/12C
Idempotency-Key: <unique-request-id>
User-Id: <logged-in-user-id>
```

## Running the project

Requirements are Node.js 20+, npm and PostgreSQL 15+. For local development,
PostgreSQL can be started with Docker:

```powershell
docker run --name flights-db `
  -e POSTGRES_PASSWORD=geheim `
  -e POSTGRES_DB=flights `
  -p 5432:5432 `
  -d postgres:18
```

Install and start the backend:

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

Configure `backend/.env` with a database URL and a secret that is not checked
into source control:

```env
DATABASE_URL="postgresql://postgres:geheim@localhost:5432/flights"
HASH_SECRET_256="replace-with-a-long-random-secret"
```

Create the tables and sample seats with [`backend/db/schema.sql`](backend/db/schema.sql) and [`backend/db/seed.sql`](backend/db/seed.sql).

To create all 60 seats (`1A` through `10F`) for every existing flight in the
`flights` table, run:

```powershell
.\backend\db\seed-seats.ps1
```

The script uses the `flights-db` Docker container by default. You can override
the container, database, or PostgreSQL user when needed:

```powershell
.\backend\db\seed-seats.ps1 -Container flights-db -Database flights -User postgres
```

The application will be available at <http://localhost:3000>.

## Project structure

```text
backend/
├── public/                 # Frontend pages, styles and browser scripts
├── src/
│   ├── controllers/        # HTTP handlers
│   ├── middleware/         
│   ├── prisma/             # PostgreSQL ORM contract and client
│   ├── routes/             # API and view routes
│   ├── services/           # Booking, seat, user and key logic
│   └── utils/              # Password hashing
├── db/                     # SQL schema and seed data
└── migrations/             # Prisma ORM migrations
```