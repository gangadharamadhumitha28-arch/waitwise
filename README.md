# WaitWise
A virtual queue that saves waiting time and reduces overcrowding.

## Features
- Staff accounts and queue management (open, close, average service time)
- Customers join without an account and track a live ticket
- Call next, done, skip, cancel
- Crowd level: Low (0-4), Medium (5-10), High (11+)

## Technologies
MongoDB, Mongoose, Express, React (Vite), Node.js, JWT, bcrypt, Zod

## Architecture
React -> `/api` (Vite proxy) -> routes -> middleware -> controllers -> services/models -> MongoDB.
The ticket page refreshes every 5 seconds.

## Setup (Windows, PowerShell)
Install Node.js 22 LTS and MongoDB Community Server (running as a service).

Terminal 1:

    cd server
    npm install
    copy .env.example .env
    notepad .env        # set JWT_SECRET
    npm run dev

Terminal 2:

    cd client
    npm install
    npm run dev

Open http://localhost:5173

## Tests
In `server`: `npm test`. It erases the database in MONGODB_URI_TEST, so never put real data there.

## Manual test checklist
- [ ] Register, log out, log in; wrong password shows an error
- [ ] Duplicate email and 7-character password are rejected
- [ ] Create a queue; join from a private window
- [ ] Name made of only spaces is rejected
- [ ] Call next changes the ticket to "It’s your turn" within 5 seconds
- [ ] Done, Skip and Leave queue work
- [ ] A closed queue cannot be joined
- [ ] /dashboard while logged out goes to login
- [ ] A second staff account cannot manage the first account's queue
- [ ] A ticket link opened in another browser shows "Ticket not found"

## Screenshots
Add your own here.

## Known limitations
- No rate limiting, so someone could spam joins
- Login token is kept in localStorage
- Token numbers never reset daily
- Updates use polling; no SMS alerts or password reset
- A ticket can only be viewed in the browser that joined
- Deployment is not set up

## AI development experience
To be written by me: 3-5 tasks, what I asked, how it helped, what I verified, and the outcome.
The initial project code was generated with AI assistance.
