<<<<<<< HEAD
# Incident Tracker

A MERN application that lets a team log service incidents, assign them, record progress and see how long resolution takes.

## Features
- Sign up and log in (JWT, hashed passwords)
- Create, edit, assign and delete incidents (only the reporter can delete)
- Status workflow enforced by the API: Open -> Investigating -> Resolved, with Reopen
- Timeline of updates and status changes
- Dashboard: active incidents by severity, average resolution time
- Filter by status and severity, with pagination
- Server-side validation and consistent JSON errors

## Technologies
MongoDB, Mongoose, Express 5, React, React Router, Vite, Node.js, Jest, Supertest

## Architecture
```
React (Vite) --/api--> Express routes -> controllers -> Mongoose models -> MongoDB

server/src   config, routes, controllers, models, middleware, utils
server/tests API tests
client/src   api, context, components, pages
```

## API
All incident routes and `/api/auth/users` need `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Create account, log in |
| GET | /api/auth/users | Users for the assignee list |
| GET, POST | /api/incidents | List (`status`, `severity`, `page`), create |
| GET | /api/incidents/stats | Dashboard figures |
| GET, PATCH, DELETE | /api/incidents/:id | View, edit, delete |
| PATCH | /api/incidents/:id/status | Change status |
| POST | /api/incidents/:id/updates | Add a timeline update |

## Setup
Requirements: Node.js 22 or newer, and MongoDB (local or Atlas).

```bash
cd server
npm install
cp .env.example .env    # Windows: copy .env.example .env
# edit .env: set MONGODB_URI and a long random JWT_SECRET
npm run dev
```

In a second terminal:
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173

## Tests
```bash
cd server
npm test
```
The first run downloads a temporary MongoDB. To use your own instead, set `TEST_MONGODB_URI`.
**The tests drop that database, so never point it at real data.**

## Screenshots
![Dashboard](screenshots/dashboard.png)
![Incident detail](screenshots/incident-detail.png)

## Known limitations
- No user roles: any logged-in user can view and edit any incident
- Anyone can sign up
- No login rate limiting
- The token is kept in localStorage, so an XSS flaw could expose it
- No real-time updates or notifications
- Simultaneous edits to the same fields: the last save wins
- No automated frontend tests
- Development setup only; no production deployment configuration

## AI development experience
<!-- Fill in with your own Code0 sessions before submitting -->

| Task | What I asked Code0 | How it helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
=======
# Incident_tracker

**1. Name and description**

Incident Tracker is a MERN application that helps a team log service incidents, assign them, record progress and see how long resolution takes.

**2. Features**

Sign up and log in with hashed passwords and JWT
Create, edit, assign and delete incidents (only the reporter can delete)
Open → Investigating → Resolved workflow, with reopening
Timeline of updates
Dashboard of active incidents and average resolution time
Status and severity filters, pagination, validation and error handling

**3. Technologies**
MongoDB, Mongoose, Express, React, React Router, Vite, Node.js, Jest, Supertest

**4. Architecture**
React → REST API → Express routes → controllers → Mongoose models → MongoDB

**5. Setup**
Install Node.js 22+ and MongoDB. Run npm install in both server and client. In server, copy .env.example to .env and set MONGODB_URI and JWT_SECRET. (Your local copy already has .env.)

**6. Running**
Run npm run dev in server, then in client using a second terminal. Open http://localhost:5173.

**8 and 9. Code0**
I used the Code0 VS Code extension to understand, extend and test my Incident Tracker. First, I asked it to explain the status workflow in the backend. It helped me understand what I learned, and I verified this by what I checked. Second, I used it to add title search to the incident list. It suggested what it produced, and after testing with different inputs I what you changed or fixed. Third, I asked it to write tests for the search. I reviewed them and ran npm test, which showed result. Finally, I used it to add rate limiting to the login route and confirmed that what happened after repeated wrong logins. Overall, Code0 helped me with main benefit, but I still needed to check a limitation you noticed.
>>>>>>> ac35f46813440eea1814ed3735f0f77408538871
