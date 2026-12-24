# AssetFlow (`asset-mgmt`) — Agent Knowledge Transfer (KT) & Relocation Runbook

> **Purpose:** This file is a fast-boot handoff for **Antigravity (or any future AI coding agent)** resuming work on this project after a reinstall, Windows reset, drive-letter change, or move to another machine — **especially when file locations no longer match the original PC**.
>
> **Security rule:** Never write passwords, `JWT_SECRET`, SMTP credentials, or raw `DATABASE_URL` values into this file or into chat output.

---

## 1. Quick Orientation

- **Project:** AssetFlow (`asset-mgmt`) — Vitromed IT Asset Management (ITAM) platform.
- **Active stack:** **PostgreSQL + Prisma ORM (`^6.19.3`) + Express.js + React 18 (Vite)** with a custom Mongoose-compatible adapter (`server/lib/prismaModel.js`).
- **Ignore legacy MongoDB docs:** `README.md` still references MongoDB/MERN from an earlier phase.
- **Deep documentation (relative to repo root):**
  - `KT_GUIDE.md` — full human/engineer KT manual (architecture, schema, API, RBAC, workflows).
  - `FUNCTION_REFERENCE.md` — exhaustive function-by-function index.
  - `server/prisma/schema.prisma` — authoritative 17-model database schema.

---

## 2. Original Machine Topology (Reference Only — Verify Before Trusting!)

| Item | Original Location / Value | Notes |
|---|---|---|
| Repo root | `D:\User Data\Desktop\asset-mgmt` | Check current workspace path if moved |
| Backend env file | `server\.env` | Gitignored; template at `server\.env.example` |
| Backend API port | `5001` (`server/server.js`) | Proxied by Vite `/api` |
| Frontend dev port | `5002` (`client/vite.config.js`) | Vite dev server |
| **App PostgreSQL cluster** | `C:\Users\IT\datbase\pg5434` (note spelling: `datbase`) | **PostgreSQL 18**, port **`5434`**, DB **`asset_mgmt`**, user **`postgres`** |
| App PG log file | `C:\Users\IT\datbase\pg5434.log` | Check here if `pg5434` fails to start |
| App PG binaries | `C:\Program Files\PostgreSQL\18\bin\` | Contains `pg_ctl.exe`, `psql.exe`, `pg_dump.exe`, `pg_dumpall.exe` |
| Other PG service #1 (NOT app) | `postgresql-x64-18` (port `5432`) | Windows service; do **not** assume it holds `asset_mgmt` |
| Other PG service #2 (NOT app) | `postgresql-x64-19` (port `5433`) | Windows service; do **not** assume it holds `asset_mgmt` |
| Full SQL backup | `D:\asset_mgmt_postgres_5434_full_2026-12-21.sql` | Created with PG 18 `pg_dumpall` (15.71 MB) |
| JSON backups folder | `backups\` (inside repo root) | Output of `node server/scripts/backup_db.js` |
| Antigravity local state | `C:\Users\IT\.gemini\antigravity` | Local chats, artifacts; config under `C:\Users\IT\.gemini\config` |

---

## 3. Path-Mismatch / Relocation Discovery Checklist

If **any** path above does not exist (different Windows username, drive letter, PostgreSQL version, or new PC), run this discovery snippet **first** instead of guessing:

```powershell
# 1. Confirm repo root & check env metadata (WITHOUT printing passwords/secrets)
$repoRoot = (Get-Location).Path
Write-Output "Repo root: $repoRoot"
$envFile = Join-Path $repoRoot "server\.env"
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^DATABASE_URL=(.+)$') {
      $u = [System.Uri]($matches[1].Trim().Trim('"').Trim("'"))
      Write-Output ("DB -> host={0} port={1} db={2} user={3} hasPass={4}" -f $u.Host, $u.Port, $u.AbsolutePath.TrimStart('/'), ($u.UserInfo.Split(':')[0]), $u.UserInfo.Contains(':'))
    } elseif ($_ -match '^(PORT|PG_CTL_PATH|PG_DATA_DIR|PG_LOG_FILE)=') {
      Write-Output $_
    }
  }
} else {
  Write-Output "MISSING server\.env -> copy from server\.env.example and set DATABASE_URL + 32-char JWT_SECRET"
}

# 2. Locate PostgreSQL executables across common roots
Get-ChildItem -Path "C:\Program Files\PostgreSQL","C:\Program Files (x86)\PostgreSQL","D:\PostgreSQL","E:\PostgreSQL" `
  -Filter "pg_dumpall.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -ExpandProperty FullName

# 3. Check running PostgreSQL Windows services
Get-Service *postgres* -ErrorAction SilentlyContinue | Format-Table Name, Status, StartType -AutoSize

# 4. Find pg5434 data folder or asset_mgmt SQL dumps if moved
$drives = (Get-PSDrive -PSProvider FileSystem).Root
foreach ($d in $drives) {
  Get-ChildItem -Path $d -Depth 3 -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match 'pg5434|asset_mgmt.*\.sql|postgres.*backup.*\.sql|postgres.*dump' } |
    Select-Object -ExpandProperty FullName
}
```

### How to fix mismatched paths cleanly

1. **PostgreSQL cluster or binaries moved** (`ensure_postgres.js` defaults to `C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe`, `C:\Users\IT\datbase\pg5434`, and `C:\Users\IT\datbase\pg5434.log`):
   - Override via environment variables in `server\.env` (no code changes needed!):
     ```env
     PG_CTL_PATH="C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe"
     PG_DATA_DIR="<new path to pg5434>"
     PG_LOG_FILE="<new path to pg5434.log>"
     ```
2. **Database moved to a standard Windows PostgreSQL service (e.g., port `5432` or `5433`)**:
   - Update `DATABASE_URL` in `server\.env` to point at that host/port/password.
   - `server/scripts/ensure_postgres.js` automatically skips local `pg5434` startup whenever `DATABASE_URL` is **not** `localhost`/`127.0.0.1` port `5434`.
3. **Repo folder moved**:
   - Always resolve scripts relative to the current workspace root (do not hardcode `D:\User Data\Desktop\asset-mgmt`).
   - Run `npm.cmd run install:all` (or `npm.cmd install` in root, `server/`, `client/`) and `npx.cmd prisma generate` in `server/` if `node_modules` or Prisma client paths are stale.

---

## 4. Verified Backup Snapshot (2026-12-21)

- **File:** `D:\asset_mgmt_postgres_5434_full_2026-12-21.sql`
- **Size:** `16,470,350 bytes` (`15.71 MB`)
- **Format:** Plain-text SQL cluster dump from **PostgreSQL 18.6 `pg_dumpall`**
- **Verified header/footer:** `-- PostgreSQL database cluster dump` ... `-- PostgreSQL database cluster dump complete`
- **Databases included:** `asset_mgmt`, `postgres` (plus roles)
- **Important restore constraint:** Dump contains PostgreSQL 18 `\restrict` meta-command — restore with **PostgreSQL 18 (or newer) `psql.exe`**.
- **Verified `asset_mgmt` table counts (17 tables):**
  - `assets`: `681`
  - `audit_logs`: `473`
  - `departments`: `19`
  - `employees`: `149`
  - `invoices`: `0`
  - `inwards`: `2`
  - `locations`: `2`
  - `maintenances`: `2`
  - `master_settings`: `1`
  - `network_devices`: `0`
  - `notifications`: `12`
  - `purchase_orders`: `0`
  - `role_permissions`: `0`
  - `softwares`: `0`
  - `transfers`: `7`
  - `users`: `13`
  - `vendors`: `2`
- **Legacy JSON backups in `backups/`:** Earlier MongoDB exports (`mongodb_backup_2026-11-05*.json`, `mongodb_backup_local_2026-11-12*.json`). Use `server/scripts/backup_db.js` for fresh PostgreSQL JSON backups.

---

## 5. Backup & Restore Procedures

### Full SQL Backup (`pg_dumpall`)
- Must be invoked with full path if PostgreSQL `bin` is not in `PATH` (`-U` uppercase, username `postgres`):
  ```powershell
  & "<PG_BIN>\pg_dumpall.exe" -U postgres -h localhost -p 5434 -f "D:\asset_mgmt_postgres_5434_full.sql"
  ```
- Single-database dump (`asset_mgmt` only):
  ```powershell
  & "<PG_BIN>\pg_dump.exe" -U postgres -h localhost -p 5434 -d asset_mgmt -f "D:\asset_mgmt_dump.sql"
  ```
- **Agent execution rule on Windows:**
  - When starting `pg5434` via Node `spawnSync`, **always pass `stdio: 'ignore'`** (otherwise `postgres.exe` inherits stdout/stderr pipe handles and hangs the tool call).
  - Run **start → query/dump → clean `pg_ctl -m fast -w stop`** inside a **single** shell/Node invocation so Windows Job Object teardown does not kill `postgres.exe` between tool calls or leave the cluster needing crash recovery.
  - Read the password from `server\.env` into `PGPASSWORD` in memory only — never echo or log it.

### Restore onto a Blank / New PostgreSQL 18+ Server (Recommended)
```powershell
& "<PG_BIN>\psql.exe" -U postgres -h localhost -p <PORT> -d postgres -f "<PATH_TO_SQL_DUMP>"
```
Then update `DATABASE_URL` in `server\.env` to match `<PORT>` and password.

### Restore Over Existing `pg5434` Cluster
1. Stop the app server so there are no active DB connections.
2. Keep a backup copy of the `.sql` file.
3. Ensure `pg5434` is running (`node server/scripts/ensure_postgres.js`).
4. Drop and re-import:
   ```powershell
   & "<PG_BIN>\psql.exe" -U postgres -h localhost -p 5434 -d postgres -c "DROP DATABASE IF EXISTS asset_mgmt;"
   & "<PG_BIN>\psql.exe" -U postgres -h localhost -p 5434 -d postgres -f "<PATH_TO_SQL_DUMP>"
   ```
   *(Expect one harmless `ERROR: role "postgres" already exists` message.)*
5. Verify:
   ```powershell
   & "<PG_BIN>\psql.exe" -U postgres -h localhost -p 5434 -d asset_mgmt -c "\dt" -c "SELECT count(*) FROM assets;"
   ```

---

## 6. Known Windows & Repo Gotchas

1. **`npm.ps1` execution policy error:** PowerShell on the original machine blocks `npm.ps1`. Use `npm.cmd` or invoke `node scripts/...` directly.
2. **Multiple PostgreSQL instances:** `5432` (PG 18 service) and `5433` (PG 19 service) are separate from the app's `5434` (`pg5434`) cluster. Always verify `DATABASE_URL` port before dumping/restoring.
3. **`pg_dumpall` flag syntax:** Flag is uppercase `-U`, user is `postgres` (one `s`). `pg_dumpall` is not in default system `PATH`.
4. **Hard boot checks in `server/server.js`:** Server exits immediately if `JWT_SECRET` is missing/`< 32` chars or if PostgreSQL fails `SELECT 1`.
5. **Uncommitted local change noted on 2026-12-21:** `client/src/components/allocation/AllocationDetailsForm.jsx` was modified in `git status`. Check before reverting or overwriting.

---

## 7. Quick Prompt to Resume After Reinstall

Copy and paste this to Antigravity after reinstalling or moving PCs:

> Read `AGENT_KT.md` first. Run the relocation discovery check in section 3 to verify the current workspace path, `server/.env` DB config (without printing secrets), PostgreSQL binary path, and where `asset_mgmt` / the latest `.sql` backup lives. Then tell me what matches and what needs updating.
