# JobConnect

A MERN job portal. Employers post, edit and delete jobs and see applicants.
Job seekers browse jobs, apply, and track their applications.

## Tech stack
- MongoDB Atlas + Mongoose
- Express + Node.js (REST API, JWT authentication, bcrypt password hashing)
- React (Vite), React Router, Axios

## Features
- Register / login with roles: employer or job seeker
- Employers: create, edit, delete their own jobs; view applicants per job
- Job seekers: apply once per job; "My Applications" page
- Protected routes (token required) and ownership checks on the API

## API
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| GET | /api/jobs, /api/jobs/:id | public |
| POST | /api/jobs | employer |
| PUT / DELETE | /api/jobs/:id | job owner |
| POST | /api/applications/:jobId | job seeker |
| GET | /api/applications/mine | job seeker |
| GET | /api/applications/job/:jobId | job owner |

## Run locally
1. Backend
   ```
   cd server
   cp .env.example .env     # then put your real MongoDB URI in .env
   npm install
   npm run dev              # http://localhost:5001
   ```
2. Frontend
   ```
   cd client
   npm install axios react-router-dom
   npm run dev              # http://localhost:5173
   ```
   The client `src` folder in this project can be copied over the `src`
   folder of any Vite React app.

Note: port 5001 is used because macOS uses 5000 for AirPlay.
