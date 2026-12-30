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
