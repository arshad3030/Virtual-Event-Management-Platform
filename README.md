# Virtual Event Management Platform

Backend API for a virtual event management system with user authentication, event CRUD, and participant registration.

## Features

- **User Authentication** — Register and login with bcrypt password hashing and JWT tokens
- **Role-based Access** — Organizers create/manage events; attendees register for events
- **Event Management** — Full CRUD for events (date, time, description, participants)
- **Email Notifications** — Registration confirmations (Ethereal for testing)
- **Request Logging** — HTTP request logging to console and file
- **Centralized Status Codes** — Config-based HTTP status constants

## Tech Stack

- Node.js, Express 5
- MongoDB (Mongoose)
- JWT, bcryptjs, nodemailer

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## Setup

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Environment variables**

   Create a `.env` file in the project root:

   ```env
   PORT=8089
   DB_CONNECTION=mongodb://localhost:27017
   DB_NAME=event_management
   JWT_SECRET=your-secret-key
   ```

3. **Start the server**

   ```bash
   npm run dev
   ```

   Server runs at `http://localhost:8089`

## API Endpoints

### Health

| Method | Endpoint      | Description     | Auth |
|--------|---------------|-----------------|------|
| GET    | `/health`     | Health check    | No   |

### Auth

| Method | Endpoint       | Description     | Auth |
|--------|----------------|-----------------|------|
| POST   | `/api/register`| Register user   | No   |
| POST   | `/api/login`   | Login           | No   |

### Events

| Method | Endpoint                   | Description          | Auth          |
|--------|----------------------------|----------------------|---------------|
| GET    | `/api/events`              | List events          | No            |
| GET    | `/api/events/:id`          | Get event by ID      | No            |
| POST   | `/api/events`              | Create event         | Organizer     |
| PUT    | `/api/events/:id`          | Update event         | Organizer     |
| DELETE | `/api/events/:id`          | Delete event         | Organizer     |
| POST   | `/api/events/:id/register` | Register for event   | Any user      |

## Request Examples

### Register

```json
POST /api/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "organizer"   // or "attendee" (default)
}
```

### Login

```json
POST /api/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Create Event

```json
POST /api/events
Authorization: Bearer <token>
{
  "title": "Tech Conference 2025",
  "description": "Annual tech conference",
  "date": "2025-06-15",
  "time": "10:00 AM"
}
```

### Protected Requests

Send the JWT in the header:

```
Authorization: Bearer <your-jwt-token>
```

## Testing

Tests use MongoDB Memory Server (in-memory) and require no external database.

```bash
npm test
```

With coverage:

```bash
npm test
```

Coverage reports are written to the `coverage/` directory.

## Project Structure

```
src/
├── config/         # env, db, statusCodes
├── controllers/    # auth, event
├── middlewares/    # auth, error, requestLogger
├── models/         # user, event
├── routes/         # auth, event
├── services/       # auth, event, email
└── utils/          # logger
tests/
├── setup.js        # Jest + MongoDB Memory Server
├── auth.test.js
├── events.test.js
└── app.test.js
```

## License

ISC
