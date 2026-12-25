# CivicTrack

A complaint tracker for housing societies, campuses and offices. Problems reported by word of mouth or chat get lost; CivicTrack gives each one an owner, a status and a history.

## Features
- Register, sign in and sign out (JWT in an httpOnly cookie)
- Workspaces joined by invite code, with Owner, Manager and Member roles
- Raise, edit, search, filter and page through complaints
- Assign complaints and move them from Open to In progress, Resolved, then Closed (or reopen a resolved one)
- Comments, activity history and status counts
- Server-side validation and login rate limiting

## Technologies
MongoDB with Mongoose, Express 5, React 19, Node.js, Vite, Tailwind CSS, React Router, Axios, Zod, Jest and Supertest.

## Architecture
See [architecture](docs/architecture.md) and [data model](docs/data-model.md).

## Setup
You need Node.js 22 or newer and MongoDB (local or Atlas).

```bash
npm run install:all
cp server/.env.example server/.env   # then edit the values
npm run dev
```

The app runs at http://localhost:5173 and the API at http://localhost:5000. To use a different API address, copy `client/.env.example` to `client/.env`.

## Testing
```bash
npm test        # API tests against an in-memory MongoDB (downloads it on first run)
npm run lint
npm run build
```

## Screenshots
![Sign in](docs/screenshots/login.png)
![Workspace](docs/screenshots/dashboard.png)
![Complaint](docs/screenshots/complaint.png)

## AI development experience
See [Code0 usage](docs/code0-usage.md).

## Known limitations
- No automated frontend tests.
- No password reset or email verification.
- No removing members, leaving a workspace or transferring ownership.
- All members can see every complaint in their workspace and other members' email addresses.
- No file attachments or notifications.
- Comments and history are not paginated.
- A complaint change and its history entry are not saved in one transaction.
- The rate limiter keeps counts in memory, so they reset on restart.
- The auth cookie uses `SameSite=Lax`, so host the client and API on the same site.
