# Code0 Engineering Log: Internship Application Tracker

## Executive Overview

The **frigga.code0** VS Code extension was used as an engineering accelerator throughout the Internship Application Tracker project, from Mongoose and Express data contracts through React state management, API integration testing, and Vite build hardening. Code0 generated useful first-pass structure, surfaced cross-file issues, and proposed diagnostic paths, while repository changes were independently reviewed against actual runtime behavior. Human review was especially important around Express 5 promise forwarding, Mongoose update validation, test database isolation, middleware ordering, and case-sensitive imports.

The resulting system is a MERN dashboard backed by MongoDB Atlas. React 18 consumes a centralized Fetch API client; Express 5 exposes CRUD routes; Mongoose normalizes and validates documents; Jest and Supertest exercise HTTP behavior; and Vite proxies `/api` requests during development. Database test isolation and Express app/server separation allow automated tests to run without mutating development data or opening a competing HTTP port.

## Activity 1: Mongoose Schema, Enum Constraints & Validation Design

### 1. Target Files & Architectural Scope

- `server/models/Application.js`: authoritative Mongoose document schema and model.
- `server/controllers/applicationController.js`: CRUD request and database-operation layer.
- Related boundaries: `server/routes/applicationRoutes.js`, `server/app.js`, `server/middleware/errorHandler.js`, and MongoDB Atlas collection `applicationTracker.applications`.
- Responsibility: persist only normalized application records and reject invalid documents before MongoDB writes.

The document fields are `company`, `role`, `status`, `appliedDate`, and `notes`. Mongoose provides `_id`, `createdAt`, and `updatedAt` without controller-supplied timestamps.

### 2. Initial Prompt & Development Intent

The intent was to define a strict, normalized model with predictable defaults and values:

- Require and trim `company` and `role`.
- Trim optional `notes`.
- Restrict `status` to `Applied`, `Interviewing`, `Offer`, or `Rejected`.
- Default `status` to `Applied`.
- Default `appliedDate` to `Date.now`.
- Default `notes` to an empty string.
- Add `createdAt` and `updatedAt` through `{ timestamps: true }`.
- Route Mongoose validation failures to the API error contract.

### 3. How Code0 Assisted (Generated Structure & Suggestions)

Code0 generated the initial Mongoose schema and controller shape, including schema-level field configuration and CRUD operations. It suggested `timestamps: true`, `trim: true`, a `Date.now` default, and an explicit enum/default pair for status.

For updates, Code0 helped identify the need for `runValidators: true` on `findByIdAndUpdate`; otherwise an invalid status could bypass the create-time enum rule. It also helped preserve the separation between model rules and controller HTTP behavior.

### 4. Independent Review, Debugging & Modifications

The generated implementation was reviewed against Express 5 promise behavior. Rejected promises from async route handlers propagate to centralized error middleware, so the CRUD handlers remain clean async functions and do not silently catch or swallow database errors.

Update and delete handlers were checked for not-found semantics:

- `findByIdAndUpdate(...)` returns `null` when no matching document exists; the controller returns `404 { message: 'Application not found' }`.
- `findByIdAndDelete(...)` uses the same explicit not-found check.
- `runValidators: true` enforces required fields and enum values during updates.
- `new: true` returns the persisted updated document.

Malformed ObjectIds reach Mongoose as `CastError` and are handled centrally as HTTP `400`. A syntactically valid but absent ObjectId remains HTTP `404`, preserving a distinction between bad input and an absent resource.

### 5. Verification Method & Final Production Outcome

HTTP verification covered:

- `POST /api/applications` with a valid payload returns `201 Created`.
- Omitting `company` or `role` returns `400 Bad Request` with field-level messages.
- Passing a status outside the enum returns `400` and performs no insert.
- MongoDB Compass confirms successful records under `applicationTracker.applications`.
- Stored documents contain `createdAt`/`updatedAt`, and status/date defaults appear in API responses.

The result is a normalized schema that rejects invalid writes consistently, supplies safe defaults, and prevents update operations from bypassing validation.

## Activity 2: Centralized Error-Handling & 404 Route Middleware

### 1. Target Files & Architectural Scope

- `server/middleware/errorHandler.js`: centralized 4-argument Express error middleware.
- `server/middleware/notFound.js`: dedicated 3-argument unmatched-route middleware.
- `server/app.js`: middleware registration and route composition.
- Scope: every API failure is shaped as `{ message }`, while success responses retain resource or operation payloads.

The pipeline is API routes first, `notFound` second, and `errorHandler` last. This prevents unmatched routes from falling into a generic server fallback.

### 2. Initial Prompt & Development Intent

The intent was to establish one predictable API failure surface for React. The server needed to:

- Return consistent HTTP status codes and JSON messages.
- Avoid exposing stack traces.
- Distinguish Mongoose validation and cast failures.
- Return `404` for unknown routes and absent resources.

### 3. How Code0 Assisted (Generated Structure & Suggestions)

Code0 proposed the 4-argument Express signature `(err, req, res, next)`. It suggested mapping Mongoose `ValidationError` values in `err.errors` to a comma-separated message and handling `CastError` as malformed input. During backend verification, Code0 also flagged a critical copy-paste defect: `notFound.js` contained code identical to `errorHandler.js`.

### 4. Independent Review, Debugging & Modifications

`notFound.js` was replaced with a dedicated 3-argument handler:

```js
(req, res, next) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
  });
}
```

The middleware was registered after application routes and before `errorHandler` in `server/app.js`. The final error handler distinguishes:

- Mongoose `ValidationError`: HTTP `400`, comma-separated `err.errors` messages.
- Mongoose `CastError`: HTTP `400`, `Invalid ID`.
- Explicit controller 404 responses: HTTP `404`, resource-specific JSON.
- Unknown Express routes: HTTP `404`, unmatched route URL.
- Other application errors: HTTP `err.status` or `500`, with `err.message` instead of a stack trace.

The frontend API helper checks `res.ok` and throws `data.message || 'Request failed'`, allowing React forms and dashboard actions to render a centralized message.

### 5. Verification Method & Final Production Outcome

Verification included Supertest and manual API requests:

- Unknown endpoints return `404` and a route-not-found message.
- Malformed ObjectIds on `PUT` or `DELETE` return `400` with `Invalid ID`.
- Validly formatted unknown ObjectIds return `404` with `Application not found`.
- Missing required fields return `400` with validation messages.
- Error bodies contain no stack traces.

The final middleware chain makes API failures predictable and prevents route misses or cast failures from surfacing as generic `500` responses.

## Activity 3: React Dashboard, Live Pipeline Metrics, Search & State Synchronization

### 1. Target Files & Architectural Scope

- `client/src/App.jsx`: dashboard state, CRUD orchestration, derived metrics, search/filter composition.
- `client/src/App.css`: responsive Grid/Flex layout and status visual states.
- `client/src/api/applications.js`: shared Fetch transport and HTTP error parsing.
- `client/src/components/ApplicationForm.jsx`: controlled create form and submit guard.
- `client/src/components/StatusFilter.jsx`: stage tabs and live counts.
- `client/src/components/ApplicationList.jsx`: cards, inline status update, and delete action.

The frontend derives presentation from persisted MongoDB records and must keep mutations synchronized with server state.

### 2. Initial Prompt & Development Intent

The dashboard needed to support application creation, live funnel metrics, company/role search, stage filtering, inline status updates, and deletion in a responsive single page.

Metric definitions were:

- **Total Applied:** total records.
- **Active Pipeline:** `Applied + Interviewing`.
- **Offers:** records with `Offer`.
- **Interview Rate %:** percentage of records that are `Interviewing` or `Offer`.

### 3. How Code0 Assisted (Generated Structure & Suggestions)

Code0 accelerated component scaffolding:

- `ApplicationForm.jsx` received controlled state, an Applied default, disabled submit protection, and inline errors.
- `StatusFilter.jsx` received pill controls with counts derived from the application array.
- `ApplicationList.jsx` received card rendering and inline status dropdowns.
- `applications.js` received one request helper that adds JSON headers, serializes bodies, parses JSON, and throws meaningful server messages.

Code0 also helped identify state ownership boundaries: `App.jsx` retains source data, while presentational components receive only values and callbacks needed for rendering.

### 4. Independent Review, Debugging & Modifications

`App.jsx` derives metrics instead of storing duplicate metric state, preventing counters from drifting from the application array. Search and status filters compose together and use lower-cased company/role/term values.

Mutation behavior was reviewed as server-confirmed:

- Status changes call `PUT /api/applications/:id`.
- A successful response replaces only the matching `_id` entry.
- Failure uses the centralized API message.
- Deletes call `DELETE /api/applications/:id`.
- Success removes only the matching `_id`; failure preserves state and displays the error.
- Reload calls `getApplications()` and reconstructs state from MongoDB.

`App.css` was checked for responsive CSS Grid, keyboard-visible focus rings, loading/disabled controls, and status badge colors. Forms and cards were checked for accessible labels, button types, and error preservation.

### 5. Verification Method & Final Production Outcome

The workflow was verified in Chrome at `http://localhost:5173`:

1. Load existing records.
2. Add a valid application.
3. Change status and confirm card, badge, counts, and metrics update.
4. Search company and role in mixed case.
5. Filter every stage and verify pill counts.
6. Delete a record.
7. Reload and compare UI state with MongoDB Compass.

MongoDB Compass confirmed the records under `applicationTracker.applications`. The dashboard now has responsive layout, live derived metrics, combined search/filter behavior, and no stale UI state after full reload.

## Activity 4: Isolated API Integration Test Suite (Jest & Supertest)

### 1. Target Files & Architectural Scope

- `server/tests/applications.test.js`: HTTP integration test suite.
- `server/app.js`: Express application independent of socket startup.
- `server/index.js`: MongoDB connection and live HTTP listener.
- `server/package.json`: Jest script configuration.

The app/server split lets Supertest dispatch to the Express app through ephemeral test requests instead of opening a competing port.

### 2. Initial Prompt & Development Intent

The intent was to automate CRUD success paths and validation/not-found edge cases while preserving database isolation:

- Exercise real Express and Mongoose behavior.
- Rewrite `/applicationTracker` to `/applicationTracker_test`.
- Clear shared test data after each test.
- Prevent Jest worker races.
- Provide a package entry point for `npm test`.

### 3. How Code0 Assisted (Generated Structure & Suggestions)

Code0 suggested Jest and Supertest and identified that the server package needed a `"test"` script. It proposed `afterEach(() => Application.deleteMany({}))` for isolation and serial execution for the shared test collection.

The test cases cover create, list, missing required fields, and deletion of an unknown valid ObjectId.

### 4. Independent Review, Debugging & Modifications

The server architecture was separated into:

- `server/app.js`, which builds middleware and routes and is exported for Supertest.
- `server/index.js`, which connects MongoDB and calls `app.listen(PORT)`.

BeforeAll rewrites `MONGO_URI` from `/applicationTracker` to `/applicationTracker_test` before connecting Mongoose. AfterEach empties the test collection and afterAll closes the connection, preventing synthetic records from entering the development database.

`server/package.json` uses:

```json
"test": "jest --runInBand"
```

Serial mode prevents parallel workers from sharing destructive cleanup or create/list assertions on the same collection. The test file is `server/tests/applications.test.js`.

### 5. Verification Method & Final Production Outcome

Running `cd server && npm test` verifies:

- `POST /api/applications` -> `201`.
- `GET /api/applications` -> `200`.
- Missing required field -> `400`.
- Delete unknown ObjectId -> `404`.

All 4 integration tests pass in serial mode. The suite opens no live server port, starts from an empty test collection, and keeps synthetic records isolated in `applicationTracker_test`.

## Activity 5: Vite Frontend Build Setup, `/api` Dev Proxy & Case-Sensitive Import Cleanup

### 1. Target Files & Architectural Scope

- `client/package.json`: frontend scripts and dependencies.
- `client/vite.config.js`: React plugin, development port, and API proxy.
- `client/index.html`: Vite browser entry.
- `client/src/main.jsx`: React DOM bootstrap.
- `client/src/App.jsx`: root application import.
- `client/src/components/ApplicationList.jsx`: canonical list component.

The scope includes browser-to-Express development routing and a portable, case-sensitive source layout.

### 2. Initial Prompt & Development Intent

The intent was to configure Vite with:

- React entry files in `client/`.
- `/api` proxying to Express on `http://localhost:5000`.
- Relative frontend API URLs.
- Stable component filenames across Windows and Linux.
- A clean `npm run build` output in `client/dist/`.

### 3. How Code0 Assisted (Generated Structure & Suggestions)

Code0 diagnosed missing Vite entry files and the relationship among `package.json`, `index.html`, `main.jsx`, `vite.config.js`, and the React source tree. It proposed:

```js
'/api': {
  target: 'http://localhost:5000',
  changeOrigin: true,
}
```

Code0 also identified `ApllicationList.jsx` versus `ApplicationList.jsx` and `app.jsx` versus `App.jsx` import casing issues.

### 4. Independent Review, Debugging & Modifications

The orphaned misspelled list component was removed. `main.jsx` imports `./App.jsx`, and the canonical component is `ApplicationList.jsx`. API callers use `/api/applications`, so Vite routes browser requests to Express during development rather than requiring hard-coded origins or CORS workarounds.

Build review included unresolved imports, duplicate/casing-inconsistent names, Vite module transformation, generated `client/dist/`, and stable `/api` URL behavior.

### 5. Verification Method & Final Production Outcome

Verification used CLI and browser tooling:

- Run `cd client && npm run build`.
- Confirm Vite finishes and writes `client/dist/`.
- Start Vite on `5173` and Express on `5000`.
- Inspect Chrome DevTools Network for proxied `200` reads and `201` creates.
- Confirm no CORS or proxy console failure.
- Confirm browser-created records in MongoDB Compass.

The setup provides a clean Vite bundle and reliable browser-to-Express routing without cross-platform filename failures.

## Conclusion

Code0 was most effective as a scaffolding and review accelerator: it produced initial schemas, middleware, components, test structure, and configuration patterns that could be executed and measured quickly. Human engineering review remained essential to verify runtime semantics, fix middleware defects, isolate test data, prevent stale UI state, enforce update validation, and eliminate case-sensitive import failures.
