# Architecture

React client → (Axios, cookie) → Express API → Mongoose → MongoDB

## Server (`server/src`)
Each feature in `modules/` is split into routes (URLs and middleware), controller (request and response), service (rules and permissions) and model (schema). `middleware/` holds authentication, validation, rate limiting and error handling.

## Client (`client/src`)
- `pages/`: one component per screen
- `components/`: shared UI
- `hooks/`: `useFetch` (loading and stale responses) and `useAction` (saving and errors)
- `api/`: all HTTP calls

## Permissions
The server checks workspace membership on every workspace request. Hiding a button in the client is only for convenience.

| Action | Owner | Manager | Member |
|---|---|---|---|
| Raise and comment | Yes | Yes | Yes |
| Edit a complaint | Any | Any | Own, while Open |
| Assign and change status | Yes | Yes | No |
| Change roles, create invite code | Yes | No | No |
