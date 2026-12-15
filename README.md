# Internship Application Tracker

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for organizing internship applications, tracking interview stages, and managing recruiter notes in one centralized dashboard.

---

## 1. Project Overview & Problem Statement
Managing internship applications across job portals, spreadsheets, and email threads makes it easy to lose track of deadlines, interview rounds, and follow-ups. **Internship Application Tracker** provides a structured pipeline where candidates can log applications, filter by current status, update interview stages inline, and keep role-specific notes backed by persistent cloud storage.

---

## 2. Features & Functionality
- **Create Applications:** Log new opportunities with Company, Role, Status (`Applied`, `Interviewing`, `Offer`, `Rejected`), Applied Date, and Notes.
- **Pipeline Status Filtering:** Filter entries across `All`, `Applied`, `Interviewing`, `Offer`, and `Rejected` with live status counters.
- **Inline Stage Updates:** Update an application's status directly from its card (`PUT /api/applications/:id`) with immediate MongoDB persistence.
- **Delete Entries:** Remove outdated or duplicate records (`DELETE /api/applications/:id`).
- **Validation & Error Handling:** Client-side input validation paired with Mongoose schema rules and centralized Express error middleware (`400` for validation/cast errors, `404` for missing records).

---

## 3. Technologies Used
- **Frontend:** React.js 18, Vite, CSS3, Fetch API
- **Backend:** Node.js, Express.js 5, Mongoose 9, CORS, dotenv
- **Database:** MongoDB Atlas & MongoDB Compass
- **Testing & Tooling:** Jest, Supertest, Nodemon, **Code0 VS Code Extension (`frigga.code0`)**

---

## 4. Application Architecture

```text
intern-application--tracker/
├── README.md
├── .gitignore
├── docs/
│   ├── code0-log.md                  # Detailed Code0 extension usage log
│   └── Result/                       # Application, database, proxy, and test screenshots
├── server/
│   ├── index.js                      # Server entry point & DB initialization
│   ├── app.js                        # Express app configuration & middleware
│   ├── .env.example                  # Environment variable template
│   ├── config/
│   │   └── db.js                     # MongoDB Atlas connection logic
│   ├── models/
│   │   └── Application.js            # Mongoose schema & field validation
│   ├── controllers/
│   │   └── applicationController.js  # CRUD request handlers
│   ├── routes/
│   │   └── applicationRoutes.js      # REST API route definitions
│   ├── middleware/
│   │   ├── errorHandler.js           # Centralized ValidationError / CastError handler
│   │   └── notFound.js               # 404 route handler
│   └── tests/
│       └── applications.test.js      # Jest + Supertest API integration tests
└── client/
    ├── index.html
    ├── vite.config.js                # Vite config with /api proxy to port 5000
    └── src/
        ├── main.jsx
        ├── App.jsx                   # Main state container & dashboard layout
        ├── App.css
        ├── api/
        │   └── applications.js       # Centralized REST API client
        └── components/
            ├── ApplicationForm.jsx
            ├── ApplicationList.jsx
            └── StatusFilter.jsx
```

---

## 5. Clone, Setup & Run

### Prerequisites

- Node.js 18 or newer and npm
- A MongoDB Atlas cluster, or a local MongoDB instance
- Two terminal windows for the backend and frontend

### 1. Clone the repository

```bash
git clone https://github.com/kowshik-codes3/Intern-Application--Tracker.git
cd Intern-Application--Tracker
```

### 2. Configure MongoDB

Create `server/.env` using `server/.env.example` as the template:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/applicationTracker
PORT=5000
```

Replace `<username>`, `<password>`, and `<cluster>` with your Atlas credentials and cluster host. Keep `/applicationTracker` in the URI for the development database. Add an IP access rule for the machine running the server in MongoDB Atlas.

For a local MongoDB installation, use a URI such as:

```env
MONGO_URI=mongodb://127.0.0.1:27017/applicationTracker
PORT=5000
```

### 3. Install dependencies and start the backend

In terminal 1:

```bash
cd server
npm install
npm run dev
```

The API starts on `http://localhost:5000`. Verify it with `http://localhost:5000/api/health`.

### 4. Install dependencies and start the frontend

In terminal 2:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite forwards `/api` requests to `http://localhost:5000`, so no frontend API URL or CORS configuration is required during development.

### 5. Run verification

```bash
# From the server directory
cd server
npm test

# From the client directory
cd client
npm run build
```

The backend test suite uses `applicationTracker_test`; the frontend build is written to `client/dist/`.

---

## 6. API Summary

| Method | Route | Success | Error behavior |
|---|---|---:|---|
| `GET` | `/api/applications` | `200` | Database errors use centralized JSON handling |
| `POST` | `/api/applications` | `201` | Missing required fields or invalid enum values return `400` |
| `PUT` | `/api/applications/:id` | `200` | Malformed ID `400`; valid unknown ID `404` |
| `DELETE` | `/api/applications/:id` | `200` | Malformed ID `400`; valid unknown ID `404` |
| Unknown | Any unmatched route | N/A | `404 { message: "Route <url> not found" }` |

---

## 7. Verification

- Browser CRUD and full-page refresh verification against MongoDB Atlas and Compass.
- Supertest integration tests for create, list, validation, and unknown-delete paths.
- Vite production build in `client/dist/`.
- Browser Network verification for proxied `200` and `201` responses.
- Case-sensitive component/import verification for Linux-compatible builds.

---

## Results

| Dashboard and Application Interface | Database and Verification |
|---|---|
| ![Application tracker interface result](docs/Result/Screenshot%202026-12-15%20141746.png) | ![MongoDB or test verification result](docs/Result/Screenshot%202026-12-15%20141937.png) |
| ![Application tracker browser result](docs/Result/Screenshot%202026-12-15%20141945.png) | ![API, build, or database result](docs/Result/Screenshot%202026-12-15%20142143.png) |

These screenshots are stored in [docs/Result/](docs/Result/) and are rendered automatically by GitHub when this README is viewed.

---

## 8. Code0 Engineering Activity Log

The complete engineering log is maintained in [docs/code0-log.md](docs/code0-log.md). It documents five exhaustive activity breakdowns:

1. **Mongoose Schema, Enum Constraints & Validation Design** - strict model fields, timestamps, defaults, enum validation, and controller update validation.
2. **Centralized Error-Handling & 404 Route Middleware** - consistent `{ message }` responses, Mongoose validation/cast handling, and middleware registration order.
3. **React Dashboard, Live Pipeline Metrics, Search & State Synchronization** - derived metrics, controlled forms, stage filters, search, inline mutations, and persisted UI state.
4. **Isolated API Integration Test Suite (Jest & Supertest)** - app/server separation, test database rewrite, collection cleanup, serial Jest execution, and HTTP integration coverage.
5. **Vite Frontend Build Setup, `/api` Dev Proxy & Case-Sensitive Import Cleanup** - Vite entry setup, Express proxy routing, filename repair, and production build verification.

Each activity includes target files and architectural scope, initial development intent, Code0-generated structure and suggestions, independent review and modifications, and measured verification outcomes.

---

## 9. Key Takeaways

AI-assisted scaffolding accelerates implementation, but reliable software requires explicit human review of framework behavior, database isolation, middleware ordering, mutation semantics, and cross-platform imports. Schema validation, centralized error handling, test database separation, serial test execution, and production builds should be verified independently rather than accepted from generated code alone.