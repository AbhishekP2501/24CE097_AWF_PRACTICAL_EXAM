# MediSlot Clinic Appointment Booking System

MediSlot is a clinic appointment booking project with an Express/Mongoose backend and a Vite/React frontend.
Patients can register and book appointments, doctors can manage their own visit statuses, and administrators can review clinic statistics, doctors, and appointments.

## Requirements

- Node.js and npm
- MongoDB Community Server running locally, or a MongoDB connection string

## MongoDB setup

Start the MongoDB service (or run a local MongoDB server) before starting the API. The default backend connection is `mongodb://127.0.0.1:27017/medislot`. Update `backend/.env` if your MongoDB server uses a different URI.

## Run the backend

In a terminal:

```powershell
cd "E:\AWF Practical Exam\backend"
npm install
```

Copy `.env.example` to `.env` if it does not exist, then set `MONGO_URI`, `JWT_SECRET`, and `PORT`. Seed the demo data once and start the API:

```powershell
npm run seed
npm start
```

The seed command upserts the demo users and doctors, preserves appointments, and links Dr. Maya Rao's login to her profile. To repair links for other doctor accounts whose user and profile names match, run:

```powershell
npm run link-doctors
```

## Run the frontend

In a second terminal:

```powershell
cd "E:\AWF Practical Exam\frontend"
npm install
npm run dev
```

The Vite development server prints the local frontend URL. The frontend API address is configured by `VITE_API_URL` in `frontend/.env`; its default is `http://localhost:5000/api/v1`.

## Seeded login credentials

All three seeded accounts use the same demo password:

| Role | Email | Password |
|---|---|---|
| Patient | `patient@medislot.test` | `MediSlot123!` |
| Doctor | `doctor@medislot.test` | `MediSlot123!` |
| Admin | `admin@medislot.test` | `MediSlot123!` |

New patients can create an account from the **Register** link. After signing in, patients open their appointment list, doctors open the doctor panel, and administrators open the admin dashboard.

## Richardson Maturity Model

MediSlot is Richardson Maturity Model Level 2: it exposes resource-oriented URLs and uses HTTP methods such as GET, POST, and PATCH for operations.  
It uses HTTP status codes to communicate outcomes, but does not implement HATEOAS links.

## Frontend bundle size

Fill in the measured JavaScript bundle sizes after running a production build:

| Build | Bundle size |
|---|---|
| Before lazy loading | |
| After lazy loading | |

## Doctor cache timing

Record three `/api/v1/doctors` cache MISS and HIT request times (milliseconds), then calculate each average:

| Cache result | Request | Time (ms) |
|---|---|---:|
| MISS | 1 | |
| MISS | 2 | |
| MISS | 3 | |
| MISS | Average | |
| HIT | 1 | |
| HIT | 2 | |
| HIT | 3 | |
| HIT | Average | |

Interpretation: compare the averages to see how serving the cached doctor list affects response time in this environment.

## Scaling to three API instances

With three instances behind a load balancer, each process has its own `node-cache`; use shared Redis for consistent doctor-list caching.  
The in-process EventEmitter cannot deliver reminders reliably across instances; publish reminder jobs to a shared queue such as BullMQ or RabbitMQ.  
Concurrent slot checks can race across instances, so retain the unique partial index as the database safety net (and consider transactions for multi-document workflows).  
Keep API instances stateless: persist shared state in MongoDB, Redis, and the queue rather than relying on process memory.
