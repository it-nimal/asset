# AssetFlow (`asset-mgmt`) — Complete Knowledge Transfer (KT) Guide

This comprehensive Knowledge Transfer (KT) manual is designed to fully onboard software engineers, DevOps maintainers, QA testers, and IT operations administrators onto **AssetFlow**, Vitromed's enterprise IT Asset Management (ITAM) platform.

> [!IMPORTANT]
> **Active Stack vs. Legacy README**: Although [README.md](file:///D:/User%20Data/Desktop/asset-mgmt/README.md) still mentions MongoDB/MERN from an earlier phase, the current production codebase runs on **PostgreSQL + Prisma ORM + Express.js + React (Vite)**, using a custom Mongoose-compatible ORM adapter ([prismaModel.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js)). For exhaustive function-by-function documentation of all 119 JS/JSX files, refer to [FUNCTION_REFERENCE.md](file:///D:/User%20Data/Desktop/asset-mgmt/FUNCTION_REFERENCE.md).

---

## Table of Contents

1. [System Architecture & Technology Stack](#1-system-architecture--technology-stack)
2. [Environment Setup, Ports & Build Runbook](#2-environment-setup-ports--build-runbook)
3. [Database Schema (`schema.prisma`) & ORM Adapter (`prismaModel.js`)](#3-database-schema-schemaprisma--orm-adapter-prismamodeljs)
4. [Authentication, Security, RBAC Matrix & Audit Trail](#4-authentication-security-rbac-matrix--audit-trail)
5. [Complete REST API Reference (`server/routes/assetRoutes.js`)](#5-complete-rest-api-reference-serverroutesassetroutesjs)
6. [End-to-End Business Workflows & State Machines](#6-end-to-end-business-workflows--state-machines)
7. [Frontend Architecture & UI Module Map (`client/src/`)](#7-frontend-architecture--ui-module-map-clientsrc)
8. [CLI Maintenance Scripts, Seeding & Verification Suite](#8-cli-maintenance-scripts-seeding--verification-suite)
9. [Troubleshooting Playbook & Known Quirks](#9-troubleshooting-playbook--known-quirks)
10. [3-Day Structured KT Session Agenda](#10-3-day-structured-kt-session-agenda)

---

## 1. System Architecture & Technology Stack

### Architectural Overview

```mermaid
flowchart LR
    Browser["Browser (React 18 SPA)"] -->|"Dev :5002"| Vite["Vite Dev Server (client/vite.config.js)"]
    Vite -->|"/api/* proxy + x-forwarded-for IP"| Express["Express API Server :5001 (server/server.js)"]
    Browser -->|"Prod static client/dist"| Express
    Express --> MW["CORS + 50MB Body Parser + trust proxy (loopback)"]
    MW --> Auth["JWT Auth (auth.js) + RBAC (permissionMiddleware.js)"]
    Auth --> Router["Express Router (server/routes/assetRoutes.js)"]
    Router --> Ctrl["9 Domain Controllers (server/controllers/*.js)"]
    Ctrl --> Utils["assetTag.js | auditService.js | clientIp.js | mailer.js"]
    Ctrl --> Models["16 Model Wrappers (server/models/*.js)"]
    Models --> Adapter["Mongoose-to-Prisma Adapter (server/lib/prismaModel.js)"]
    Adapter --> Prisma["Singleton PrismaClient (server/config/db.js)"]
    Prisma --> PG[("PostgreSQL")]
```

### Startup Sequence ([server/server.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js))
1. Loads `server/.env` via `dotenv.config({ path: path.resolve(__dirname, '.env') })` and fallback `dotenv.config()`.
2. Configures `app.set('trust proxy', 'loopback')` so `req.ip` / `getClientIp()` honors `X-Forwarded-For` from the Vite proxy without allowing arbitrary external header spoofing.
3. Mounts `cors()`, `express.json({ limit: '50mb' })`, and `express.urlencoded({ limit: '50mb', extended: true })` (the 50MB cap supports base64-encoded invoice photos, PO attachments, and PDF documents).
4. Registers `GET /api/health`, mounts `assetRoutes` at `/api`, and serves `client/dist` as an SPA fallback when built.
5. `startServer()` runs three pre-flight checks before binding `0.0.0.0:PORT` (`5001`):
   - `validateJwtSecret()` — **hard exits (`process.exit(1)`)** if `JWT_SECRET` is missing or `< 32` characters.
   - `connectDB()` — calls `prisma.$connect()` and `SELECT 1`; **hard exits** on failure.
   - Best-effort `Asset.countDocuments()` sanity check.

### Dependency Inventory

| Package | Where Used | Purpose |
|---|---|---|
| `express` `^4.21.2` | `server/` | REST API server & static SPA serving |
| `@prisma/client` / `prisma` `^6.19.3` | `server/` | PostgreSQL ORM & schema management |
| `bcryptjs` `^3.0.3` | `server/` | Password hashing (`genSalt(10)`) & verification |
| `nodemailer` `^10.6.3` | `server/` | SMTP email transport for OTP password reset & SMTP test |
| `cors` `^2.8.5`, `dotenv` `^16.4.7` | `server/` | CORS headers & `.env` loading |
| `react` / `react-dom` `^18.3.1`, `vite` `^6.1.0` | `client/` | Frontend SPA & bundler |
| `lucide-react` `^0.475.0` | `client/` | UI icon library |
| `xlsx` `^0.18.5` | `client/` (+ `server/scripts/`) | Excel template generation, bulk asset & employee import/export |
| `jsbarcode` `^3.12.3`, `qrcode` `^1.5.4` | `client/` | Asset barcode & QR label generation ([AssetLabelModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx)) |
| `pdfjs-dist` `3.11.174` | `client/` | Client-side PDF rendering/preview ([pdfRender.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/pdfRender.js)) |
| `concurrently` `^9.1.2` | Root `package.json` | Runs backend & frontend dev servers together (`npm run dev`) |

---

## 2. Environment Setup, Ports & Build Runbook

### Environment Files
- **Backend** ([server/.env.example](file:///D:/User%20Data/Desktop/asset-mgmt/server/.env.example)):
  - `PORT=5001`
  - `DATABASE_URL="postgresql://postgres:postgres@localhost:5432/asset_mgmt?schema=public"`
  - `NODE_ENV=development` (caches `PrismaClient` in `globalThis.__prismaClient` when non-production)
  - `JWT_SECRET=<32+ character secret>` (required to boot)
  - Optional SMTP fallback: `SMTP_HOST`, `SMTP_PORT` (`587`), `SMTP_SECURE` (`false` unless port `465`), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- **Frontend** ([client/.env.example](file:///D:/User%20Data/Desktop/asset-mgmt/client/.env.example)):
  - `VITE_PORT=5002` (Note: [client/vite.config.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/vite.config.js#L10) sets `port: 5002` and `host: '0.0.0.0'`, proxying `/api` to `http://localhost:5001`).

### NPM Scripts

| Scope | Command | Action |
|---|---|---|
| Root | `npm run install:all` | Installs root, `server/`, and `client/` dependencies |
| Root | `npm run dev` | Starts `server` (`nodemon`) + `client` (`vite`) concurrently |
| Root | `npm run build` | Builds Vite production bundle to `client/dist/` |
| Root | `npm start` | Starts Express in production mode (`cd server && npm start`) |
| `server/` | `npm run db:generate` | Regenerates `@prisma/client` and DMMF metadata |
| `server/` | `npm run db:push` | Pushes `schema.prisma` to PostgreSQL |
| `server/` | `npm run db:studio` | Opens Prisma Studio DB browser |
| `server/` | `npm run db:backup` | Runs `node scripts/backup_db.js` to export JSON backup |

---

## 3. Database Schema (`schema.prisma`) & ORM Adapter (`prismaModel.js`)

### Complete PostgreSQL Table Inventory (17 Models)

All models defined in [server/prisma/schema.prisma](file:///D:/User%20Data/Desktop/asset-mgmt/server/prisma/schema.prisma) use String `@id @default(cuid())` primary keys and `createdAt` / `updatedAt` timestamps:

1. **`Asset` (`assets`)**: Central hardware registry.
   - **Identifiers & Custodian**: `sn` (`Int?`), `assetNo` (indexed), `sr` (`@unique`), `plant`, `assignedEmployeeId`, `departmentId`, `locationId`, `userStatus`, `userName`, `empCode`, `mailId`, `department`, `officialNumber`, `sapId`, `floorCabin`.
   - **Hardware & Specs**: `category` (`computing`, `servers`, `network`, `cctv`, `printers`, `displays`, `mobile`, `power`, `other`), `deviceType`, `make`, `model`, `processor`, `ramSize`, `storage`, `monitorDetails`, `monitorSerialNo`, `specifications` (`Json`), `peripheralsList` (`Json`), `accessories`, `dataBackup`.
   - **Software & Network**: `osVersion`, `windowsType`, `windowsKey`, `officeSoftware`, `officeKey`, `mailSoftware`, `loginUserName`, `loginPassword`, `antivirus`, `otherSoftware`, `hostName`, `pcGroup`, `escanPolicy`, `macAddress`, `ipAddress`, `managementIp`, `managementVlan`, `vncPassword`.
   - **Procurement & Warranty**: `indentNo`, `po`, `billNo`, `billCopyDate`, `inwardNumber`, `purchaseDate`, `deliveryDate`, `vendorName`, `warrantyDetails`, `invoiceImage`, `purchasePrice`, `currentValue`, `warrantyStartDate`, `warrantyEndDate`.
   - **Lifecycle & Maintenance**: `status` (`Available`), `workingCondition` (`Good`), `remarks`, `receiptAcknowledged`, `receiptAcknowledgedAt`, `acknowledgementNotes`, `assignedDate`, `expectedReturnDate`, `maintenanceStartDate`, `maintenanceEndDate`, `lastMaintenanceCost`, `lastMaintenanceResolution`, `lastMaintenanceIsOutside`, `lastMaintenancePoNumber`, `lastMaintenancePoAttachment` (`Json`), `serviceVendor`, `maintenanceNotes`, `history` (`Json`), `extraFields` (`Json`).
2. **`User` (`users`)**: Auth accounts (`name`, `username`, `email` `@unique`, `password`, `role`, `department`, `employeeId`, `avatar`, `active`, `lastLogin`, `lastLoginIp`, `loginCount`, `permissions` `Json`). Has `preSave` password hashing & `comparePassword()` / `getCanonicalRole()` instance methods ([User.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/User.js)).
3. **`Employee` (`employees`)**: Workforce directory (`employeeId` `@unique`, `empCode`, `name`, `email`, `phone`, `sapId`, `department`, `designation`, `plant`, `location`, `joiningDate`, `status`, `allocatedAssetsCount`).
4. **`Department` (`departments`)**: `name` `@unique`, `code` `@unique`, `manager`, `location`.
5. **`Location` (`locations`)**: `name`, `building`, `floor`, `room`, `address`.
6. **`Vendor` (`vendors`)**: `name` `@unique`, `contactPerson`, `email`, `phone`, `address`, `category`.
7. **`Software` (`softwares`)**: `softwareName`, `version`, `vendor`, `licenseType`, `licenseKey`, `licenseCount`, `usedLicenses`, `purchaseDate`, `expiryDate`, `cost`, `notes`.
8. **`NetworkDevice` (`network_devices`)**: `hostname`, `deviceType`, `ipAddress`, `managementIp`, `macAddress`, `serialNumber` `@unique`, `vendor`, `model`, `firmwareVersion`, `location`, `rack`, `uPosition`, `status`.
9. **`Maintenance` (`maintenances`)**: `maintenanceId` `@unique`, `ticketId`, `assetId`, asset/employee snapshots, `reportedBy`, `reportedDate`, `issueCategory`, `issueDescription`, `priority`, `status`, diagnosis fields, repair fields (`repairType`, `isOutsideRepair`, `poNumber`, `poAttachment`, `vendor`, `serviceVendor`, `partsReplaced`, `repairCost`), QC fields (`qcResult`, `qcNotes`, `qcBy`, `qcDate`), `finalDisposition`, `returnedDate`, `attachments` (`Json`), `history` (`Json`).
10. **`Inward` (`inwards`)**: `inwardNumber` `@unique`, `receivedDate`, `inwardDate`, `vendor`, `invoiceNumber`, `purchaseOrderNumber`, `poNumber`, `invoiceDate`, `receivedAt`, `category`, `deviceType`, `quantity`, `manufacturer`, `model`, `specifications`, `accessories`, `attachments`, `documents`, `notes`, `remarks`, `status`, `verificationDetails`, `createdAssets` (`Json` array of Asset IDs, populated via `populateMap`), `items` (`Json`), `createdBy`.
11. **`Transfer` (`transfers`)**: `transferId` `@unique`, `assetId`, asset snapshot, `fromEmployee*`, `toEmployee*`, `transferDate`, `reason`, `destinationLocation`, `remarks`, `assetCondition`, `accessoriesTransferred`, `accessoryNotes`, `status`, `approvedBy/Date`, `handedOverBy/Date`, `acknowledgedBy/Date/Notes`, `cancelledBy/Date/Reason`, `history` (`Json`).
12. **`AuditLog` (`audit_logs`)**: `auditId` `@unique`, `userId`, `username`, `userFullName`, `userRole`, `role`, `action`, `module`, `apiEndpoint`, `httpMethod`, `recordId`, `recordIdentifier`, `description`, `details`, `oldValues`, `newValues`, `changedFields`, `ipAddress`, `userAgent`, `timestamp`, `status`, `errorDetails`, `correlationId`, `user`, `assetTag`. Has `preSave` hook ([AuditLog.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/AuditLog.js)) that auto-generates `AUD-<ts>-<hex>` and syncs alias fields (`role`/`userRole`, `user`/`username`, `description`/`details`, `recordIdentifier`/`assetTag`).
13. **`Notification` (`notifications`)**: `title`, `message`, `type`, `read`, `link`.
14. **`PurchaseOrder` (`purchase_orders`)**: `poNumber` `@unique`, `vendorName`, `orderDate`, `expectedDeliveryDate`, `status`, `totalAmount`, `currency`, `items` (`Json`), `notes`.
15. **`Invoice` (`invoices`)**: `invoiceNumber` `@unique`, `poNumber`, `vendorName`, `invoiceDate`, `amount`, `taxAmount`, `paymentStatus`, `attachmentUrl`, `notes`.
16. **`MasterSetting` (`master_settings`)**: `key` `@unique` (`'master_config'`, `'smtp_config'`, `'otp_reset:<userId>'`), `categories` (`Json` — also reused as payload store for `smtp_config` and OTP reset records), `plants`, `departments`, `locations`, `vendors`, `statuses`, `roles`.
17. **`RolePermission` (`role_permissions`)**: `role` `@unique`, `permissions` (`Json`), `description`, `updatedBy`.

### How `prismaModel.js` Translates Mongoose to Prisma

[server/lib/prismaModel.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js) inspects `Prisma.dmmf.datamodel.models` at startup to learn every model's exact scalar/JSON/date fields, then exposes `createPrismaModel(...)`:
- **Document Wrapper (`wrapDocument`)**: Returns instances with `_id` mirrored to `id`, `.save()`, `.toObject()`, `.toJSON()`, `.isModified(field)`, and custom instance methods (e.g., `comparePassword` on `User`).
- **Query Builder (`QueryBuilder`)**: Chainable `.sort()`, `.select()` (supports `-password` exclusion or space-separated inclusion), `.limit()`, `.skip()`, `.lean()`, `.populate()` (using `populateMap` configured on `Inward` and `Maintenance`).
- **Filter Translation (`parseRegexCondition` & `buildWhere`)**:
  - Converts `_id` -> `id`, `$or`, `$and`, `$in`, `$nin`, `$ne`, `$gt/$gte/$lt/$lte`.
  - Translates simple `$regex` patterns (`^foo$`, `^foo`, literal substring, `^a$|^b$`) into native Prisma `equals`/`startsWith`/`contains` with `mode: 'insensitive'`, and falls back to JS `RegExp` post-filtering for complex patterns while using `prismaHint` prefix optimization where possible.
- **Update Translation**: Supports `$set`, `$unset`, `$inc`, `$push` (including `$each` and `$position: 0` for prepending history items).
- **Extra Fields Bucket**: When `supportsExtraFields: true` (`Asset`), unrecognized fields are packed into `extraFields` JSON on write and unpacked onto top-level properties on read.

---

## 4. Authentication, Security, RBAC Matrix & Audit Trail

### Authentication & JWT Lifecycle ([server/middleware/auth.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js))
- **Token Format**: Custom dependency-free HMAC-SHA256 JWT (`header.payload.signature`).
- **Claims**: `{ userId, name, username, email, role, department, employeeId, iat, exp }` with **7-day expiry** (`7 * 24 * 60 * 60` seconds).
- **Strict Verification (`verifyJwtToken`)**:
  - Enforces 3 non-empty dot-separated parts, `header.alg === 'HS256'`, `header.typ === 'JWT'`.
  - Uses `crypto.timingSafeEqual` for signature check.
  - Rejects missing/non-finite `exp`, expired tokens (`exp <= now`), or future `iat > now + 300`.
- **Middleware (`authenticateToken`)**: Extracts token (`Authorization: Bearer ...`, `x-access-token`, or `?token=`), verifies JWT, **re-fetches the user from PostgreSQL** (excluding `password`), rejects inactive users (`active === false` -> HTTP `403`), and populates `req.user`.
- **Password Upgrade**: In [User.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/User.js#L32-L45), `comparePassword()` transparently upgrades legacy plaintext passwords to `bcrypt` (`genSalt(10)`) upon successful login.

### Role Normalization & Default RBAC Matrix ([server/models/RolePermission.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/RolePermission.js))

`normalizeRole(role)` maps `'Super Admin'` -> `'Super Admin'`, `'Admin'` / `'IT Admin'` -> `'Admin'`, and everything else -> `'User'`.

**20 Modules** × **8 Actions** (`VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT`, `IMPORT`, `APPROVE`, `MANAGE` — where `MANAGE` implies all actions on that module):

| Module | `Super Admin` | `Admin` (Default) | `User` (Default) |
|---|---|---|---|
| `Dashboard` | All 8 | `VIEW`, `MANAGE` | `VIEW` |
| `Employees` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT`, `IMPORT` | — |
| `Employee Directory` | All 8 | `VIEW`, `EXPORT` | — |
| `Employee Profile` | All 8 | `VIEW`, `UPDATE` | `VIEW`, `UPDATE` |
| `Asset Master` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT`, `IMPORT` | `VIEW` |
| `Add New Asset` | All 8 | `VIEW`, `CREATE` | — |
| `Asset Allocation` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `APPROVE`, `MANAGE` | `VIEW`, `APPROVE` |
| `Asset Return` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `APPROVE`, `MANAGE` | `VIEW` |
| `Asset Transfer` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `APPROVE`, `MANAGE` | `VIEW`, `APPROVE` |
| `Inventory` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `EXPORT`, `MANAGE` | `VIEW` |
| `Inward Register` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `APPROVE`, `MANAGE` | — |
| `Vendors` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT` | — |
| `Purchase Orders` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT` | — |
| `Invoices` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT` | — |
| `Maintenance` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `DELETE`, `APPROVE`, `MANAGE` | `VIEW`, `CREATE` |
| `Software and Licenses` | All 8 | `VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT`, `MANAGE` | — |
| `User Management` | All 8 | `VIEW`, `CREATE`, `UPDATE` | — |
| `Audit Trail` | All 8 | `VIEW` | `VIEW` |
| `Reports` | All 8 | `VIEW`, `EXPORT` | — |
| `System Settings` | All 8 | `VIEW` | — |

**Permission Resolution ([permissionMiddleware.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js))**:
1. `Super Admin` bypasses checks with full permissions.
2. `getCachedRolePermissions()` reads `RolePermission` table (cached in-memory for `60s`; invalidated on `PUT /api/permissions/matrix`).
3. Per-user overrides in `user.permissions` overwrite specific module arrays in `resolveUserPermissions(user)`.
4. Any `403` denial in `requireRole` or `checkPermission` writes an `UNAUTHORIZED_ACCESS` (`status: 'FAILED'`) record to `AuditLog`.

### Privilege Safeguards (`systemController.js`)
- `Admin` accounts **cannot** create, update, or reset passwords for `Admin` or `Super Admin` users (`PRIVILEGE_ESCALATION_BLOCKED` logged, HTTP `403`).
- The **last active `Super Admin`** cannot be deactivated, demoted, or deleted.
- Users cannot delete or deactivate their own account.
- **OTP Password Reset**: 6-digit `crypto.randomInt` OTP hashed via HMAC-SHA256 (`getJwtSecret()`), 10-minute expiry (`OTP_EXPIRY_MINUTES = 10`), 60-second resend cooldown (`OTP_COOLDOWN_MS`), max 5 attempts (`OTP_MAX_ATTEMPTS = 5`), stored in `MasterSetting` under `otp_reset:<userId>`.
- **SMTP Secret Encryption ([mailer.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js))**: SMTP passwords saved via UI are encrypted with `aes-256-gcm` (`iv:authTag:ciphertext`) using `SHA-256(JWT_SECRET)`.

### Immutable Audit Logging ([auditService.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/auditService.js))
- `sanitizeData()` removes `password`, `token`, `jwt`, `vncPassword`, `windowsKey`, `officeKey`, `loginPassword`, `secret`, `authorization`, `creditCard`, `apiKey`, and internal metadata (`_id`, `__v`, `createdAt`, `updatedAt`, `sn`).
- `calculateDiff(before, after)` records `{ oldValues, newValues, changedFields }`.
- `DELETE /api/audit-logs` and `DELETE /api/audit-logs/clear` always return `403 Forbidden` and log `UNAUTHORIZED_DELETION_ATTEMPT`.
- `GET /api/audit-logs` scopes `'User'` callers strictly to their own actions and supports `export=csv` (up to 5,000 rows formatted in `Asia/Kolkata`).

---

## 5. Complete REST API Reference (`server/routes/assetRoutes.js`)

All routes below are mounted under `/api` in [server/routes/assetRoutes.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/routes/assetRoutes.js):

### System, Health & Settings
| Method | Endpoint | Guards | Controller |
|---|---|---|---|
| `GET` | `/api/health` | Public (`server.js`) | Inline health check (DB, uptime, port) |
| `DELETE` | `/api/system/clear-all` | `authenticateToken`, `requireSuperAdmin` | `clearAllData` (preserves `User`, `MasterSetting`, `AuditLog`) |
| `POST` | `/api/seed/demo-data` | `authenticateToken`, `requireSuperAdmin` | `seedDemoData` |
| `POST` | `/api/system/feed-user-data` | `authenticateToken`, `requireSuperAdmin` | `feedUserData` |
| `GET` | `/api/settings/master-data` | `authenticateToken` | `getMasterSettings` |
| `PUT` | `/api/settings/master-data` | `authenticateToken`, `requireSuperAdmin` | `updateMasterSettings` |
| `GET` / `PUT` | `/api/settings/smtp` | `authenticateToken`, `requireSuperAdmin` | `getSmtpSettings` / `updateSmtpSettings` |
| `POST` | `/api/settings/smtp/test` | `authenticateToken`, `requireSuperAdmin` | `testSmtpSettings` |

### Auth, Users & RBAC Permissions
| Method | Endpoint | Guards | Controller |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | `loginUser` |
| `POST` | `/api/auth/forgot-password` | Public | `requestPasswordResetOtp` |
| `POST` | `/api/auth/verify-otp` | Public | `verifyPasswordResetOtp` |
| `POST` | `/api/auth/reset-password-otp` | Public | `resetPasswordWithOtp` |
| `POST` | `/api/auth/logout` | `authenticateToken` | `logoutUser` |
| `GET` | `/api/auth/me` | `authenticateToken` | `getMe` |
| `POST` / `PUT` | `/api/auth/change-password` | `authenticateToken` | `changePassword` |
| `POST` / `PUT` | `/api/auth/reset-password/:id` | `authenticateToken`, `requireAdmin` | `resetUserPassword` |
| `GET` | `/api/auth/users/:id/activity` | `authenticateToken` | `getUserActivityStats` |
| `GET` / `PUT` | `/api/permissions/matrix` | `authenticateToken`, `requireSuperAdmin` | `getRolePermissionMatrix` / `updateRolePermissionMatrix` |
| `GET` | `/api/auth/users/:id/permissions` | `authenticateToken` | `getUserPermissionsHandler` |
| `PUT` | `/api/auth/users/:id/permissions` | `authenticateToken`, `requireSuperAdmin` | `updateUserPermissionsHandler` |
| `GET` / `POST` | `/api/auth/users` | `authenticateToken`, `requireAdmin` | `getUsers` / `createUser` |
| `GET` / `PUT` | `/api/auth/users/:id` | `authenticateToken`, `requireAdmin` | `getUserById` / `updateUser` |
| `DELETE` | `/api/auth/users/:id` | `authenticateToken`, `requireSuperAdmin` | `deleteUser` |

### Assets & Inventory (Dual-mounted at `/api/...` and `/api/assets/...`)
| Method | Endpoint | Guards | Controller |
|---|---|---|---|
| `GET` | `/api/stats/summary` (also `/assets/stats/summary`) | `authenticateToken` | `getAssetStats` |
| `GET` | `/api/warranty/summary` | `authenticateToken` | `getWarrantySummary` |
| `GET` | `/api/available` (also `/assets/available`) | `authenticateToken` | `getAvailableAssets` |
| `POST` | `/api/allocate` (also `/assets/allocate`) | `authenticateToken`, `requireAdmin` | `allocateAssets` |
| `POST` | `/api/bulk-import` (also `/assets/bulk-import`) | `authenticateToken`, `requireAdmin` *(+ `checkPermission` on `/bulk-import`)* | `bulkImportAssets` |
| `GET` | `/api/export-master-csv` (also `/assets/export-master-csv`) | `authenticateToken`, `requireAdmin` *(+ `checkPermission` on `/export-master-csv`)* | `exportAssetsCSV` |
| `POST` | `/api/seed/sample-master-row` (also `/assets/seed/sample-master-row`) | `authenticateToken`, `requireSuperAdmin` | `seedSampleMasterRow` |
| `GET` / `POST` | `/api/` & `/api/assets` | `GET`: `authenticateToken`; `POST`: `+ requireAdmin` | `getAssets` / `createAsset` |
| `GET` / `PUT` / `DELETE` | `/api/:id` & `/api/assets/:id` | `GET`: `authenticateToken`; `PUT`/`DELETE`: `+ requireAdmin` | `getAssetById` / `updateAsset` / `deleteAsset` |
| `POST` | `/api/:id/acknowledge` (also `/assets/:id/acknowledge`) | `authenticateToken` | `acknowledgeAsset` |
| `POST` | `/api/:id/report-issue` (also `/assets/:id/report-issue`) | `authenticateToken` | `reportAssetIssue` |
| `GET` | `/api/:id/maintenance` (also `/assets/:id/maintenance`) | `authenticateToken` | `getAssetMaintenanceHistory` |
| `GET` | `/api/:id/transfers` (also `/assets/:id/transfers`) | `authenticateToken` | `getAssetTransfers` |
| `POST` | `/api/:id/assign`, `/return`, `/transfer`, `/maintenance-return`, `/retire` *(and `/assets/:id/...`)* | `authenticateToken`, `requireAdmin` | `assignAsset`, `returnAsset`, `transferAsset`, `returnFromMaintenance`, `retireAsset` |

### Organization, Employees, Inward, Transfers, Maintenance, SAM, Procurement, Audit & Notifications
- **Employees**: `GET /employees`, `POST /employees`, `POST /employees/bulk`, `GET /employees/:id/assets`, `GET /employees/:id/history`, `GET /employees/:id/transfers`, `POST /employees/:id/exit`, `GET/PUT/DELETE /employees/:id` (`POST/PUT/DELETE/bulk/exit` require `requireAdmin`).
- **Departments, Locations, Vendors**: Standard REST `GET /`, `POST /` (`requireAdmin`), `GET /:id`, `PUT /:id` (`requireAdmin`), `DELETE /:id` (`requireAdmin`) on `/departments`, `/locations`, `/vendors`.
- **Software & Network Devices**: Standard REST CRUD on `/software` and `/network-devices` (`POST/PUT/DELETE` require `requireAdmin`).
- **Inward**: `GET /inward` & `/inwards`, `POST /inward` (`requireAdmin`), `POST /inward/:id/verify` (`requireAdmin`), `POST /inward/:id/create-assets` (`requireAdmin`), `GET/PUT/DELETE /inward/:id` (`PUT/DELETE` require `requireAdmin`).
- **Transfers**: `GET/POST /transfers`, `POST /transfers/:id/approve` (`requireAdmin`), `POST /transfers/:id/handover` (`requireAdmin`), `POST /transfers/:id/acknowledge` (`authenticateToken` — allows custodian acknowledgement), `POST /transfers/:id/cancel` (`requireAdmin`), `GET /transfers/:id`.
- **Maintenance**: `GET/POST /maintenance`, `POST /maintenance/:id/diagnose`, `/start-repair`, `/qc`, `/complete`, `/return`, `/cancel`, `PUT /maintenance/:id/resolve`, `GET/PUT/DELETE /maintenance/:id` (all mutations require `requireAdmin`, except `POST /assets/:id/report-issue` which any authenticated user can invoke).
- **Procurement**: Standard REST CRUD on `/procurement/orders` and `/procurement/invoices` (`POST/PUT/DELETE` require `requireAdmin`).
- **Audit Logs & Notifications**: `GET/POST /audit-logs`, `DELETE /audit-logs` & `/audit-logs/clear` (always returns `403`); `GET/POST /notifications`, `PUT /notifications/read-all`, `DELETE /notifications/clear-all`, `PUT /notifications/:id/read`, `DELETE /notifications/:id`.

---

## 6. End-to-End Business Workflows & State Machines

### A. Asset Tagging Standard (`AST-<TYPE>-<DEPT>-<NNN>`)
Both [server/utils/assetTag.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js) and [client/src/utils/assetTag.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js) enforce deterministic, collision-free tags:
- **Type Codes (`ASSET_TYPE_CODE_MAP`)**: e.g., `Laptop -> LAP`, `Desktop -> DSK`, `All in One Desktop -> AIO`, `Server -> SRV`, `Network Switch -> SWT`, `Router -> RTR`, `Firewall -> FWL`, `Printer -> PRT`, `Monitor -> MON`, `UPS -> UPS`, `IP Camera -> CAM`, `NVR -> NVR`, `DVR -> DVR`.
- **Department Codes (`DEPARTMENT_CODE_MAP`)**: e.g., `Admin -> ADM`, `Accounts -> ACC`, `Audit -> AUD`, `IT -> IT`, `Production -> PRD`, `Quality Lab -> QLB`, `Store (Main Store) -> STM`, `General/Unassigned -> GEN`.
- **Sequential Numbering (`generateNextDepartmentAssetTag`)**: Scans existing assets sharing the target department code, takes `max(maxSerial, deptCount) + 1 + offset`, and increments until no case-insensitive collision exists.

### B. Inward Receiving -> Asset Stock Creation
```mermaid
stateDiagram-v2
    [*] --> Received : POST /api/inward (INW-VIT-YYYY-XXXX)
    Received --> Verified : POST /api/inward/:id/verify (hasDiscrepancy=false)
    Received --> Discrepancy : POST /api/inward/:id/verify (hasDiscrepancy=true)
    Discrepancy --> Verified : Re-verify without discrepancy
    Verified --> AssetCreated : POST /api/inward/:id/create-assets
    note right of AssetCreated
        Status string = "Asset Created"
        Creates Asset docs (status="Available")
        Links IDs in inward.createdAssets
    end note
```
- **Alternative Direct Path**: [Addasset](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx) handles 9 hardware categories (`computing`, `servers`, `network`, `cctv`, `printers`, `displays`, `mobile`, `power`, `other`), single or multi-unit serial batch entry, optional immediate custodian assignment, and invoice image/PDF attachment, calling `POST /api/assets` directly.
- **Bulk Spreadsheet Path**: [BulkImportExportModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx) parses `.xlsx`/`.csv` via `xlsx`, sends rows to `POST /api/bulk-import`, which normalizes headers (`normalizeExcelAssetRecord`), fuzzy-matches employees (`findMatchingEmployee` with honorific stripping + Levenshtein `<= 2` typo tolerance), creates/updates assets, and syncs `Employee.allocatedAssetsCount`.

### C. Bundle Allocation, Custodian Acknowledgement & Offboarding
1. **Allocate (`AssetAllocationModal.jsx` -> `POST /api/allocate`)**:
   - Generates `ALC-VIT-XXXXXX`, verifies all selected assets are `'Available'` and employee is active (not `Resigned`/`Inactive`/`Terminated`), marks assets `'Assigned'` with `receiptAcknowledged = false`, and renders printable [HandoverDocument.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/HandoverDocument.jsx).
2. **Self-Service Acknowledgement (`EmployeeSelfService.jsx` -> `POST /api/:id/acknowledge`)**:
   - Custodian confirms receipt (`receiptAcknowledged = true`, `receiptAcknowledgedAt`), appending `'Receipt Acknowledged'` to `asset.history`.
3. **Employee Exit (`POST /api/employees/:id/exit`)**:
   - Marks employee `'Resigned'` and recovers all/selected `'Assigned'`/`'Under Maintenance'` assets back to `'Available'` (`userName: 'Unassigned'`, clearing `empCode`/`mailId`).

### D. Inter-Employee Transfer Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Pending : POST /api/transfers (TRF-VIT-XXXXXX)
    Pending --> Approved : POST /api/transfers/:id/approve
    Approved --> AcknowledgementPending : POST /api/transfers/:id/handover
    AcknowledgementPending --> Completed : POST /api/transfers/:id/acknowledge
    Pending --> Cancelled : POST /api/transfers/:id/cancel
    Approved --> Cancelled : POST /api/transfers/:id/cancel
    AcknowledgementPending --> Cancelled : POST /api/transfers/:id/cancel
```
- **Concurrency Guards**: Creation rejects if the asset is not `'Assigned'` or already has an active transfer (`Pending`, `Approved`, `Handover Pending`, `Acknowledgement Pending`). `acknowledgeTransfer` verifies the asset's current custodian still matches `fromEmpCode`/`fromEmployeeName` before atomically reassigning the `Asset` to the new custodian with `receiptAcknowledged = true` and creating a `Notification`.

### E. Maintenance & Repair Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Reported : POST /api/maintenance or /:id/report-issue (MNT-VIT-XXXXXX)
    Reported --> UnderDiagnosis : POST /api/maintenance/:id/diagnose
    UnderDiagnosis --> InRepair : POST /api/maintenance/:id/start-repair (internal)
    UnderDiagnosis --> AwaitingVendor : POST /api/maintenance/:id/start-repair (vendor)
    InRepair --> QCPending : start-repair (status="QC Pending")
    AwaitingVendor --> QCPending : start-repair (status="QC Pending")
    QCPending --> Ready : POST /api/maintenance/:id/qc (qcResult="Passed")
    QCPending --> InRepair : POST /api/maintenance/:id/qc (qcResult="Failed")
    Ready --> Returned : POST /api/maintenance/:id/complete or /return
    Reported --> Cancelled : POST /api/maintenance/:id/cancel
```
- **Asset Coupling**: Creating a ticket moves `Asset.status` to `'Under Maintenance'`.
- **Outside Vendor PO Gate**: If `isOutsideRepair` (or `repairType === 'Vendor Repair'`) is active during completion (`completeMaintenance` or `returnFromMaintenance`), both `poNumber` and `poAttachment.fileUrl` are **mandatory** (`400` otherwise).
- **QC Gate**: `completeMaintenance` strictly requires `qcResult === 'Passed'` and `status === 'Ready'`.
- **Final Dispositions**: `'Return to Employee'` restores `Asset.status = 'Assigned'`; `'Return to Stock'` resets to `'Available'` + `'Unassigned'`; `'Retire'` sets `'Retired'`.

---

## 7. Frontend Architecture & UI Module Map (`client/src/`)

### Core Context, Routing & Data Loading
- **Auth State ([AuthContext.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx))**:
  - Persists `itam_token` and `itam_user` in `localStorage`.
  - Exposes role booleans (`isSuperAdmin`, `isAdmin`, `isUserOnly`), `hasPermission(module, action)`, and derived capability flags (`canManageUsers`, `canManageMasterSettings`, `canViewAuditLogs`, `canExportAuditLogs`, `canManageAssets`, `canManageEmployees`, `canManageInward`, `canManageTransfers`, `canManageMaintenance`).
- **Root Shell ([App.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx))**:
  - Syncs `activePage` with `window.location.hash` and `localStorage.getItem('itam_active_page')`.
  - Runs `loadData()` using `Promise.allSettled()` across 10 endpoints (`/health`, `/assets`, `/stats/summary`, `/employees`, `/departments`, `/locations`, `/vendors`, `/software`, `/network-devices`, `/notifications`) plus a 20s health heartbeat.
  - Enforces client-side route guards (`isUserOnly` limited to `dashboard`, `employee-self-service`, `audit-logs`; `settings-master` restricted to `isSuperAdmin`).
- **API Client ([client/src/services/api.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js))**:
  - Wraps `fetch` with automatic `Bearer` header, JSON/CSV handling, and `401` auto-redirect/cleanup. Exports unified `api` and domain wrappers (`assetApi`, `employeeApi`, `transferApi`, `maintenanceApi`, `inwardApi`, `orgApi`, `softwareApi`, `procurementApi`, `systemApi`).

### Feature Directory Breakdown (`client/src/components/`)

| Folder | Key Components | Responsibility |
|---|---|---|
| `auth/` | `LoginPage.jsx` | Login form + 3-step OTP password reset modal |
| `layout/` | `AppLayout.jsx`, `Sidebar.jsx`, `Header.jsx` | Responsive shell, role-filtered navigation badges, global search, notification bell, profile/password modal |
| `common/` | `ErrorBoundary.jsx`, `Toast.jsx` | React crash boundary & toast notification provider |
| `dashboard/` | `Dashboard.jsx`, `SuperAdminDashboard.jsx`, `UserDashboard.jsx` | Role-specific KPIs, employee custody hub, governance/operations switcher |
| `employee/` | `EmployeeSelfService.jsx` | Employee's assigned hardware, receipt acknowledgement, issue reporting |
| `assets/` | `AssetTable.jsx`, `AssetDetailsModal.jsx`, `AssetActionModals.jsx`, `AssetLabelModal.jsx`, `BulkImportExportModal.jsx`, `HardwareAllocationSelector.jsx` | Master asset table, deep detail/history/PO inspector, edit/return/retire/quick-maint modals, barcode/QR label printing, Excel import/export |
| *(root comp)* | `addasset.jsx` | 9-category hardware inward wizard with live preview & tag auto-generation |
| `allocation/` | `AssetAllocationModal.jsx`, `EmployeeSelector.jsx`, `AvailableAssetSelector.jsx`, `AllocationDetailsForm.jsx`, `AllocationReview.jsx`, `HandoverDocument.jsx` | Multi-asset workstation bundle allocation & printable handover form |
| `inward/` | `InwardRegister.jsx`, `InwardForm.jsx`, `InwardDetailModal.jsx`, `AccessoryChecklist.jsx`, `DynamicSpecifications.jsx` | Procurement receiving register, verification, and asset generation |
| `transfers/` | `TransferRegister.jsx`, `TransferForm.jsx`, `TransferDetailsModal.jsx`, `TransferReview.jsx`, `TransferHandoverDocument.jsx`, `TransferStatusBadge.jsx` | Custody transfer workflow & printable handover document |
| `maintenance/` | `MaintenanceRegister.jsx`, `MaintenanceForm.jsx`, `MaintenanceDetailsModal.jsx`, `MaintenanceQCModal.jsx`, `MaintenanceReturnModal.jsx`, `MaintenanceStatusBadge.jsx` | Ticket tracking, diagnosis, outside PO repair, QC pass/fail, return disposition |
| `organization/` | `OrganizationView.jsx`, `EmployeeProfileModal.jsx`, `EmployeeModals.jsx`, `BulkAddEmployeesModal.jsx`, `DepartmentListTab.jsx`, `LocationListTab.jsx`, `VendorListTab.jsx` | Employee/Dept/Location/Vendor CRUD, bulk employee import, employee offboarding |
| `users/` | `UserManagement.jsx`, `PermissionOverrideModal.jsx`, `UserActivityModal.jsx` | Account management, password reset, per-user module permission overrides, user audit stats |
| `audit/`, `inventory/`, `warranty/`, `settings/`, `software/`, `network/`, `reports/` | `AuditLogView.jsx`, `InventoryView.jsx`, `WarrantyView.jsx`, `SettingsView.jsx`, `SoftwareManagement.jsx`, `NetworkManagement.jsx`, `ReportsView.jsx` | Immutable audit trail + CSV export, depot stock view, warranty expiry monitor, master data + RBAC matrix + SMTP + seed/purge console, SAM licenses, network nodes, reports |

---

## 8. CLI Maintenance Scripts, Seeding & Verification Suite

| File | Command / Trigger | Behavior & Side Effects |
|---|---|---|
| [backup_db.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/backup_db.js) | `cd server && npm run db:backup` | Dumps all 17 Prisma tables to `backups/postgres_backup_<timestamp>.json` |
| [clean_slate_reset.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/clean_slate_reset.js) | `node server/scripts/clean_slate_reset.js` | Wipes 11 operational tables; preserves `users`, `locations`, `departments` |
| [regenerate_asset_tags.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/regenerate_asset_tags.js) | `node server/scripts/regenerate_asset_tags.js` | Rebuilds all `Asset.assetNo` values sequentially as `AST-<TYPE>-<DEPT>-<NNN>` in a `$transaction` |
| [restore_assets.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/restore_assets.js) | `node server/scripts/restore_assets.js` | Imports `d:/User Data/Desktop/data for asset.xlsx`, matches employees, syncs `allocatedAssetsCount` |
| [migrate_mongo_to_postgres.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/migrate_mongo_to_postgres.js) | `node server/scripts/migrate_mongo_to_postgres.js [path]` | Idempotently migrates MongoDB JSON backup across 17 collections into PostgreSQL |
| [check_local_user.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/check_local_user.js) | `node server/scripts/check_local_user.js` | Prints users and checks bcrypt hashes against default dev passwords |
| [demoSeed.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/seed/demoSeed.js) | `POST /api/seed/demo-data` (Super Admin) | Clears 11 tables and seeds 1 admin, 5 depts/locs/vendors, 20 employees, 52 assets, 10 software/network items, 3 maintenance tickets |
| [feedUserData.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/seed/feedUserData.js) | `POST /api/system/feed-user-data` or CLI | Replaces assets with 124 hardcoded production workstation records & syncs 25 `COMPANY_DEPARTMENTS` |
| [test-rbac-audit.ps1](file:///D:/User%20Data/Desktop/asset-mgmt/test-rbac-audit.ps1) | `.\test-rbac-audit.ps1` (with server running on `:5001`) | Runs 14 automated API security tests (RBAC, privilege escalation, diff tracking, audit immutability, last Super Admin guard, self-filtered logs) |

---

## 9. Troubleshooting Playbook & Known Quirks

1. **Server exits immediately on boot (`JWT_SECRET` error)**: Ensure `server/.env` has `JWT_SECRET` set to at least **32 characters** (`validateJwtSecret()`).
2. **Prisma errors after editing `schema.prisma`**: Always run `cd server && npm run db:generate && npm run db:push`. `prismaModel.js` relies on `Prisma.dmmf.datamodel.models`, which is regenerated by `prisma generate`.
3. **Outside repair completion fails with `400`**: When `isOutsideRepair` is true (or `repairType === 'Vendor Repair'`), `completeMaintenance` and `returnFromMaintenance` require **both** `poNumber` and `poAttachment.fileUrl`.
4. **Cannot clear Audit Logs (`403 Forbidden`)**: Intentional security control — `AuditLog` is strictly append-only (`clearAuditLogs` always returns `403`).
5. **Cannot delete an Employee (`400`)**: `deleteEmployee` blocks deletion while `Asset.countDocuments` shows any asset still referencing that employee's `name` or `employeeId`. Use `employeeExit` (`POST /api/employees/:id/exit`) or return/transfer assets first.
6. **`ReportsView` maintenance list**: In [App.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L750-L754), `<ReportsView>` is currently passed `maintenance={[]}` — if maintenance reporting is expanded, fetch `/api/maintenance` in `App.jsx` or inside `ReportsView.jsx`.
7. **Auto-seeding side effects on `GET` endpoints**: Note that `getEmployees` auto-generates `VIT-1001+` employees from assigned assets if the `employees` table is empty, `getDepartments` seeds 25 `COMPANY_DEPARTMENTS` if `< 25` exist, `getLocations` ensures `'Vitromed'` & `'Biotech'` exist, and `getMasterSettings` seeds `'master_config'` on first read.

---

## 10. 3-Day Structured KT Session Agenda

### Day 1 — Environment, Database & Core Infrastructure (2–3 hrs)
- **Setup**: Clone repo, configure `server/.env` (`DATABASE_URL`, 32+ char `JWT_SECRET`), run `npm run install:all`, `db:generate`, `db:push`, `npm run dev`.
- **Code Walkthrough**:
  - [server/server.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js) & [client/vite.config.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/vite.config.js) (proxy + IP forwarding).
  - [server/prisma/schema.prisma](file:///D:/User%20Data/Desktop/asset-mgmt/server/prisma/schema.prisma) & [server/lib/prismaModel.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js) (how Mongoose calls map to Prisma).
- **Hands-On Lab**: Run `.\test-rbac-audit.ps1` and inspect generated records in Prisma Studio (`npm run db:studio`).

### Day 2 — Security, RBAC & Backend Domain Workflows (3 hrs)
- **Auth & Security**: Walk through [auth.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js), [permissionMiddleware.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js), [RolePermission.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/RolePermission.js), [auditService.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/auditService.js), and [mailer.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js).
- **Workflow Controllers**:
  - Assets & Bulk Import (`assetInventoryController.js`, `assetTag.js`)
  - Inward Receiving (`inwardController.js`)
  - Transfers (`transferController.js`)
  - Maintenance & QC (`maintenanceController.js`)
  - Employees & Offboarding (`employeeController.js`)
- **Hands-On Lab**: Trace a full request from `assetRoutes.js` through `checkPermission`, controller mutation, `calculateDiff`, and `AuditLog` insertion.

### Day 3 — Frontend SPA, Modals & Operations (2–3 hrs)
- **Frontend Core**: Walk through [AuthContext.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx), [App.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx), [Sidebar.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx), and [api.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js).
- **UI Feature Tour**: Demo `Addasset` (9 categories), `BulkImportExportModal`, `AssetAllocationModal` + `HandoverDocument`, `TransferRegister`, `MaintenanceRegister` (including outside vendor PO + QC), `EmployeeSelfService`, `UserManagement` (overrides), and `SettingsView` (SMTP + RBAC matrix).
- **Operations Handover**: Review `backup_db.js`, `regenerate_asset_tags.js`, `clean_slate_reset.js`, and production build (`npm run build` + `npm start`).
