# EventHive API

EventHive is a REST API for discovering community events, managing event inventory, and booking tickets. It is built with TypeScript, Express, and PostgreSQL.

## Live Deployment & Links

- **Live API URL:** https://assingment-2-kappa.vercel.app
- **GitHub Repository:** https://github.com/Moez1913/scalable_backend
- **Interview Video:**
- video_1: https://youtu.be/NraB89BRSVQ
 - video_2:https://youtu.be/_xaCPh8VE-M

## Features

- Register and authenticate attendees and organizers using JWT.
- Create, browse, search, update, and delete events.
- Book tickets with seat availability and pricing handled by the API.
- View booking history and cancel bookings before the event starts.
- Restrict event management to the organizer who created each event.
- Initialize the PostgreSQL tables automatically when the server starts.

## Tech stack

- Node.js
- TypeScript
- Express 5
- PostgreSQL with `pg`
- JWT authentication and `bcrypt` password hashing

## Getting started

### Prerequisites

- Node.js and npm
- A reachable PostgreSQL database

### Install and configure

```bash
git clone https://github.com/Moez1913/scalable_backend.git
cd scalable_backend
npm install
cp .env.example .env
```

Update `.env` with your database connection and a private JWT secret:

```env
PORT=8000
DATABASE_URL=postgresql://username:password@host:5432/eventhive?sslmode=require
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

`DATABASE_URL` can be a standard PostgreSQL connection string; use the SSL options required by your database provider. `PORT` defaults to `3000` if omitted. The server creates the `users`, `events`, and `bookings` tables at startup.

### Run the API

```bash
npm run dev
```

The root endpoint can be used to check that the API is running:

```bash
curl http://localhost:8000/
```

## API

Base path: `/api/v1`

Successful responses use this shape:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

Errors return `success: false` and a `message`; validation errors may also include an `errors` array. Protected routes accept the login token in the `Authorization` header as `Bearer <token>`.

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | Public | Register an attendee or organizer |
| `POST` | `/auth/login` | Public | Log in and receive a JWT |

Signup accepts `name`, `email`, and `password`. `role` is optional and defaults to `attendee`; the supported roles are `attendee` and `organizer`.

```bash
curl -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "password": "change-this-password",
    "role": "organizer"
  }'
```

```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@example.com","password":"change-this-password"}'
```

Use the token returned by login for protected requests:

```bash
curl http://localhost:8000/api/v1/bookings \
  -H "Authorization: Bearer <token>"
```

### Events

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/events` | Organizer | Create an event |
| `GET` | `/events` | Public | List events; optionally filter with `?search=keyword` |
| `GET` | `/events/:id` | Public | Get an event with organizer details |
| `PATCH` | `/events/:id` | Owning organizer | Update one or more event fields |
| `DELETE` | `/events/:id` | Owning organizer | Delete an event if it has no confirmed bookings |

Create-event request body:

```json
{
  "title": "Community Tech Meetup",
  "description": "An evening of talks and networking.",
  "category": "Technology",
  "date": "2027-05-20T18:00:00.000Z",
  "location": "City Hall",
  "total_seats": 120,
  "price": 15
}
```

All fields are required. `total_seats` must be a positive integer and `price` must be zero or greater. Event search matches the title and description.

```bash
curl -X POST http://localhost:8000/api/v1/events \
  -H "Authorization: Bearer <organizer-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Community Tech Meetup",
    "description": "An evening of talks and networking.",
    "category": "Technology",
    "date": "2027-05-20T18:00:00.000Z",
    "location": "City Hall",
    "total_seats": 120,
    "price": 15
  }'
```

When updating `total_seats`, the new total cannot be lower than the number of confirmed tickets already booked.

### Bookings

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/bookings` | Authenticated user | Book tickets for a future event |
| `GET` | `/bookings` | Authenticated user | List the current user's bookings |
| `PATCH` | `/bookings/:id/cancel` | Booking owner | Cancel a booking before the event starts |

Create a booking with a positive integer `event_id` and `tickets_booked`:

```bash
curl -X POST http://localhost:8000/api/v1/bookings \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"event_id":1,"tickets_booked":2}'
```

The API checks available seats and calculates the total price. Organizers cannot book their own events. Cancelling a confirmed booking restores its seats.

## Project structure

```text
src/
├── config/       # Environment configuration and PostgreSQL setup
├── middleware/   # Authentication and error handling
├── module/
│   ├── auth/     # Signup and login
│   ├── bookings/ # Ticket booking and cancellation
│   └── events/   # Event management and search
├── types/        # Shared TypeScript types
├── utils/        # Shared response and error helpers
├── app.ts        # Express application and routes
└── server.ts     # Database initialization and server startup
```
