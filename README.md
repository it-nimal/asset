# AssetFlow - PERN Stack Asset Management System

A full-stack IT Asset Management application built with the **PERN** stack:
- **P**ostgreSQL 18 (Prisma ORM `^6.19.3`)
- **E**xpress.js (REST API backend)
- **R**eact.js 18 (Vite + Modern UI + Lucide Icons)
- **N**ode.js (Server runtime)

> **Documentation:**
> - [AGENT_KT.md](AGENT_KT.md) — PostgreSQL cluster setup, backup/restore, and relocation runbook
> - [KT_GUIDE.md](KT_GUIDE.md) — full architecture, schema, API, and RBAC guide
> - [FUNCTION_REFERENCE.md](FUNCTION_REFERENCE.md) — function-by-function index

---

## 🚀 Quick Start

### 1. Install Dependencies
Run the command below in the project root to install all dependencies (root, backend, and frontend):
```bash
npm run install:all
```
*(On Windows PowerShell, use `npm.cmd run install:all` if script policies block `npm.ps1`.)*

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` (if not already present) and verify values:
```env
PORT=5005
DATABASE_URL="postgresql://postgres:<password>@localhost:5434/asset_mgmt?schema=public"
NODE_ENV=development
JWT_SECRET=change-this-to-a-strong-32-char-secret-key

# Optional overrides for local pg5434 auto-start (server/scripts/ensure_postgres.js)
PG_CTL_PATH="C:\\Program Files\\PostgreSQL\\18\\bin\\pg_ctl.exe"
PG_DATA_DIR="D:\\datbase\\pg5434"
PG_LOG_FILE="D:\\datbase\\pg5434.log"
```
> **Note**: `server/scripts/ensure_postgres.js` automatically manages the local `pg5434` cluster when `DATABASE_URL` targets `localhost:5434`. If `DATABASE_URL` points to another port (such as a Windows PostgreSQL service on `5432`), auto-start is skipped.

### 3. Generate Prisma Client & Run Development Server
```bash
cd server && npm run db:generate && cd ..
npm run dev
```

- **Frontend Application**: [http://localhost:5002](http://localhost:5002) (proxies `/api` to `http://localhost:5005`)
- **Backend API Server**: [http://localhost:5005](http://localhost:5005)
- **Health Check Endpoint**: [http://localhost:5005/api/health](http://localhost:5005/api/health)

### 4. PostgreSQL Utilities
Run from `server/` (or use root `npm run db:start`):
- `npm run db:start` — Ensure the local PostgreSQL `pg5434` cluster is running
- `npm run db:generate` — Regenerate the Prisma client from `prisma/schema.prisma`
- `npm run db:push` — Push schema changes to PostgreSQL
- `npm run db:studio` — Open Prisma Studio UI
- `npm run db:backup` — Export a JSON backup into `backups/`

For full SQL cluster backups/restores using `pg_dumpall` / `pg_dump` / `psql`, see [AGENT_KT.md](AGENT_KT.md).

---

## 📁 Project Structure

```
asset-mgmt/
├── package.json              # Orchestrates scripts across client and server
├── .gitignore
├── README.md
├── AGENT_KT.md               # Agent handoff & PostgreSQL runbook
├── backups/                  # PostgreSQL JSON backups (from npm run db:backup)
├── server/                   # Backend Express & PostgreSQL (Prisma)
│   ├── package.json
│   ├── .env.example
│   ├── .env
│   ├── server.js             # Express app entry
│   ├── prisma/
│   │   └── schema.prisma     # Authoritative PostgreSQL schema (17 models)
│   ├── config/
│   │   └── db.js             # Prisma / PostgreSQL connection logic
│   ├── lib/
│   │   └── prismaModel.js    # Prisma model wrapper
│   ├── models/               # Domain models (Asset, User, Employee, etc.)
│   ├── controllers/          # Domain & system controllers
│   ├── scripts/              # DB startup, backup, and maintenance scripts
│   └── routes/
│       └── assetRoutes.js    # REST endpoints
└── client/                   # Frontend React & Vite
    ├── package.json
    ├── vite.config.js        # Vite config with /api proxy to port 5005
    ├── index.html
    └── src/
        ├── App.jsx           # Dashboard UI
        ├── main.jsx          # React bootstrap
        ├── index.css         # Styling
        └── services/
            └── api.js        # API service layer
```

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service and PostgreSQL health status |
| `GET` | `/api/assets/stats/summary` | Summary KPI metrics (Totals, Status counts, Valuation) |
| `GET` | `/api/assets` | List assets (supports `?search=`, `?category=`, `?status=`) |
| `POST` | `/api/assets` | Create a new asset |
| `GET` | `/api/assets/:id` | Get single asset details |
| `PUT` | `/api/assets/:id` | Update an existing asset |
| `DELETE` | `/api/assets/:id` | Delete an asset |
| `GET` / `PUT` | `/api/settings/master` | Read/update master configuration (`master_settings` table) |
