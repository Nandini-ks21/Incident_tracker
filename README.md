# Incident_tracker
Incident_tracker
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
Install the extension, do these tasks, then record what really happened:

Task	Ask Code0	Check yourself
Understand the app	"Explain the status workflow in incidentController.js"	Try an invalid change in the tests
Add a feature	"Add search by title to the incident list, in API and React"	Search with matching, empty and special-character text
Testing	"Write Jest tests for the title search"	Run npm test
Security	"Add rate limiting to the login route"	Make repeated wrong logins and confirm they're blocked
