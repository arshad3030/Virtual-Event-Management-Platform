# Tests

Integration tests for the Virtual Event Management Platform API.

## Setup

Tests use **MongoDB Memory Server** — no external MongoDB required. Install dependencies with `npm install` and run tests with `npm test`.

## Test Files

- **auth.test.js** — User registration, login, validation, duplicate email
- **events.test.js** — Event CRUD, registration, authorization (organizer vs attendee)
- **app.test.js** — Health check, 404 handling

## Coverage

- `auth.controller`, `event.controller`
- `auth.service`, `event.service`
- `auth.middleware`, `error.middleware`

Run `npm test` for coverage output.
