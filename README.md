# OSIS Voting System

A digital voting application for OSIS (Student Council) elections built with Vue.js 3, Express.js, and SQLite3.

## Features

### 🛠️ Administrator Dashboard
- Secure login with JWT authentication
- CRUD operations for candidates (name, photo, vision, mission)
- Student management (import from CSV, view voting status)
- Real-time voting statistics
- Vote reset functionality

### 🗳️ Student Voting Interface
- NISN-based verification
- Single vote per student
- Candidate display with photos, names, vision and mission
- Confirmation dialog before submitting vote
- Success feedback

### 📊 Public Results Page
- Real-time vote counting
- Visual charts (bar chart) for vote distribution
- Candidate rankings
- Participation statistics

## Tech Stack

- **Frontend**: Vue.js 3, Vue Router, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: JWT
- **Charts**: Chart.js

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd osis-voting/backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm run dev  # for development with nodemon
# or
npm start    # for production
```

The backend server will run on `http://localhost:5000`.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd osis-voting/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`.

## API Endpoints

### Admin Routes (`/api/admin`)
- `POST /login` - Admin login
- `GET /candidates` - Get all candidates
- `POST /candidates` - Create candidate
- `PUT /candidates/:id` - Update candidate
- `DELETE /candidates/:id` - Delete candidate
- `GET /students` - Get all students
- `GET /stats` - Get voting statistics
- `PUT /reset-votes` - Reset all voting statuses

### Voting Routes (`/api/voting`)
- `POST /verify` - Verify student eligibility
- `POST /vote` - Submit vote

### Results Routes (`/api/results`)
- `GET /results` - Get public results

## Default Credentials

- **Admin Username**: `admin`
- **Admin Password**: `admin123`

## Database Schema

The application uses SQLite3 with the following tables:

- `admins` - Stores admin credentials
- `candidates` - Stores candidate information
- `students` - Stores student information and voting status
- `votes` - Stores voting records

## Folder Structure

```
osis-voting/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   │   ├── admin.js
│   │   ├── voting.js
│   │   └── results.js
│   ├── services/
│   ├── utils/
│   │   ├── auth.js
│   │   └── studentImport.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   │   └── css/
    │   ├── components/
    │   ├── views/
    │   ├── router/
    │   └── utils/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

## Import Students from CSV

To import students into the system:
1. Prepare a CSV file with columns: `nisn`, `name`, `class`
2. Admins can use the student management interface to import

## Security Features

- JWT-based authentication for admin routes
- Verification of student eligibility before voting
- Database transaction for atomic vote recording
- Prevention of duplicate voting

## Development

For development purposes, both frontend and backend should be running simultaneously. The frontend uses a proxy to connect to the backend API during development.

## Production Deployment

For production, build the frontend and serve it from the backend:

1. Build the frontend:
```bash
cd frontend && npm run build
```

2. Configure the backend to serve the built files.