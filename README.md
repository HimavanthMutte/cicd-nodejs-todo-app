# Clearlist — Full-Stack Todo CRUD

A small, production-minded Todo application built with React 18, Vite, Express, Mongoose, and MongoDB. The codebase uses plain JavaScript and ES modules throughout.

## Project structure

```text
todo-crud-app/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   └── test/
│   ├── .env.example
│   └── package.json
├── server/                 # Express + Mongoose REST API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB running locally or a MongoDB connection string

## Environment variables

### Server

Copy `server/.env.example` to `server/.env` and update values if needed:

```env
MONGO_URI=mongodb://localhost:27017/todo_app
PORT=5000
```

`MONGO_URI` is the MongoDB connection string. `PORT` is the API port and defaults to `5000`.

The integration test suite always overrides the URI database path with the dedicated database name `todo_test_db` (while preserving the MongoDB host and credentials). It clears only the `todos` collection in that test database. Never point it at production or a database containing data you need.

### Client

Copy `client/.env.example` to `client/.env` if you want to configure a separate API origin:

```env
VITE_API_URL=
```

When blank or unset, the frontend uses Vite's development proxy to forward `/api` and `/health` requests to `http://localhost:5000`. For a separately hosted API, set `VITE_API_URL` to its origin, for example `https://api.example.com`.

## Install and run locally

Open two terminals from the repository root.

**Terminal 1 — API**

```bash
cd server
npm install
npm run dev
```

**Terminal 2 — frontend**

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The API health endpoint is available at `http://localhost:5000/health`.

For a production frontend build:

```bash
cd client
npm run build
npm run preview
```

For a production API process, use `cd server && npm start` after setting the environment variables in the deployment environment.

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Reports API and MongoDB readiness |
| GET | `/api/todos` | Lists todos, newest first |
| POST | `/api/todos` | Creates a todo (`{ "title": "..." }`) |
| PUT | `/api/todos/:id` | Updates `title` and/or `completed` |
| DELETE | `/api/todos/:id` | Deletes a todo |

## Quality checks and tests

Run each command from its respective folder (`client` or `server`). Both folders provide the following scripts unless noted.

```bash
npm run lint
npm run format:check
npm run test:unit
```

Additional frontend test commands:

```bash
npm run test:integration  # React Testing Library CRUD workflow (API mocked)
npm test                  # All frontend tests
```

Additional backend test commands:

```bash
npm run test:integration  # Supertest against a real MongoDB test database
npm test                  # All backend tests (requires MongoDB for integration tests)
```

Backend integration tests connect to MongoDB before the suite, clear the `Todo` collection before each test, and disconnect afterward. They exercise actual persistence through the Express app imported from `src/app.js`; the app module itself never starts a listening server. Unit tests validate request helpers without a database.

## Code coverage

Run the coverage command from the corresponding package folder:

```bash
cd client
npm run code-coverage

cd ../server
npm run code-coverage
```

Each command runs that package's full Vitest suite and prints a coverage summary. It also writes an HTML report to `coverage/index.html` and an LCOV report to `coverage/lcov.info`, relative to the package folder. The client measures files under `client/src` except its app entry point and test files; the server measures `server/src` except the process entry point. The backend command includes integration tests and therefore requires the MongoDB test database described above.

To run the dependency audit check in either folder:

```bash
npm audit --audit-level=high
```

## Notes

- All application code is plain JavaScript; no TypeScript is used.
- `src/app.js` and `src/config/db.js` are deliberately separate from `src/server.js` to support isolated integration tests.
- No Dockerfiles, Compose files, GitHub Actions workflows, or CI/CD YAML files are included.


## Dependency lockfiles

A package registry connection is required to generate complete npm lockfiles and
install the dependency trees. Generate the lockfiles locally by running `npm install`
once in both `client` and `server`; after that, `npm ci` can be used in CI.
