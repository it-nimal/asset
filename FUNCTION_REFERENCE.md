# AssetFlow (`asset-mgmt`) — Complete File-by-File Function Reference

Detailed file-by-file documentation of every function, React component, custom hook, event handler, Express route, controller, middleware, data model, utility, and CLI/seed script across all **119** JavaScript/JSX source files in the `server/` and `client/` codebase (PostgreSQL + Prisma + Express + React/Vite).

> [!NOTE]
> Every file link and line range (`#L...`) points directly to the inspected source files in `d:\User Data\Desktop\asset-mgmt`.

## Table of Contents

- [Part 1: Backend (`server/`)](#part-1-backend-server) (45 files)
- [Part 2: Frontend (`client/`)](#part-2-frontend-client) (74 files)

### Backend Files
- [`server/server.js`](#serverserverjs)
- [`server/config/db.js`](#serverconfigdbjs)
- [`server/routes/assetRoutes.js`](#serverroutesassetroutesjs)
- [`server/lib/prismaModel.js`](#serverlibprismamodeljs)
- [`server/middleware/auth.js`](#servermiddlewareauthjs)
- [`server/middleware/permissionMiddleware.js`](#servermiddlewarepermissionmiddlewarejs)
- [`server/utils/assetTag.js`](#serverutilsassettagjs)
- [`server/utils/auditService.js`](#serverutilsauditservicejs)
- [`server/utils/clientIp.js`](#serverutilsclientipjs)
- [`server/utils/mailer.js`](#serverutilsmailerjs)
- [`server/models/Asset.js`](#servermodelsassetjs)
- [`server/models/AuditLog.js`](#servermodelsauditlogjs)
- [`server/models/Department.js`](#servermodelsdepartmentjs)
- [`server/models/Employee.js`](#servermodelsemployeejs)
- [`server/models/index.js`](#servermodelsindexjs)
- [`server/models/Inward.js`](#servermodelsinwardjs)
- [`server/models/Location.js`](#servermodelslocationjs)
- [`server/models/Maintenance.js`](#servermodelsmaintenancejs)
- [`server/models/MasterSetting.js`](#servermodelsmastersettingjs)
- [`server/models/NetworkDevice.js`](#servermodelsnetworkdevicejs)
- [`server/models/Notification.js`](#servermodelsnotificationjs)
- [`server/models/Procurement.js`](#servermodelsprocurementjs)
- [`server/models/RolePermission.js`](#servermodelsrolepermissionjs)
- [`server/models/Software.js`](#servermodelssoftwarejs)
- [`server/models/Transfer.js`](#servermodelstransferjs)
- [`server/models/User.js`](#servermodelsuserjs)
- [`server/models/Vendor.js`](#servermodelsvendorjs)
- [`server/controllers/index.js`](#servercontrollersindexjs)
- [`server/controllers/assetInventoryController.js`](#servercontrollersassetinventorycontrollerjs)
- [`server/controllers/systemController.js`](#servercontrollerssystemcontrollerjs)
- [`server/controllers/employeeController.js`](#servercontrollersemployeecontrollerjs)
- [`server/controllers/inwardController.js`](#servercontrollersinwardcontrollerjs)
- [`server/controllers/orgController.js`](#servercontrollersorgcontrollerjs)
- [`server/controllers/maintenanceController.js`](#servercontrollersmaintenancecontrollerjs)
- [`server/controllers/transferController.js`](#servercontrollerstransfercontrollerjs)
- [`server/controllers/permissionController.js`](#servercontrollerspermissioncontrollerjs)
- [`server/controllers/softwareController.js`](#servercontrollerssoftwarecontrollerjs)
- [`server/scripts/backup_db.js`](#serverscriptsbackupdbjs)
- [`server/scripts/check_local_user.js`](#serverscriptschecklocaluserjs)
- [`server/scripts/clean_slate_reset.js`](#serverscriptscleanslateresetjs)
- [`server/scripts/migrate_mongo_to_postgres.js`](#serverscriptsmigratemongotopostgresjs)
- [`server/scripts/regenerate_asset_tags.js`](#serverscriptsregenerateassettagsjs)
- [`server/scripts/restore_assets.js`](#serverscriptsrestoreassetsjs)
- [`server/seed/demoSeed.js`](#serverseeddemoseedjs)
- [`server/seed/feedUserData.js`](#serverseedfeeduserdatajs)

### Frontend Files
- [`client/vite.config.js`](#clientviteconfigjs)
- [`client/src/main.jsx`](#clientsrcmainjsx)
- [`client/src/context/AuthContext.jsx`](#clientsrccontextauthcontextjsx)
- [`client/src/services/api.js`](#clientsrcservicesapijs)
- [`client/src/App.jsx`](#clientsrcappjsx)
- [`client/src/utils/assetTag.js`](#clientsrcutilsassettagjs)
- [`client/src/utils/date.js`](#clientsrcutilsdatejs)
- [`client/src/utils/employeeAssets.js`](#clientsrcutilsemployeeassetsjs)
- [`client/src/utils/excelTemplate.js`](#clientsrcutilsexceltemplatejs)
- [`client/src/utils/format.js`](#clientsrcutilsformatjs)
- [`client/src/utils/pdfRender.js`](#clientsrcutilspdfrenderjs)
- [`client/src/utils/warrantyUtils.js`](#clientsrcutilswarrantyutilsjs)
- [`client/src/config/assetSpecificationConfig.js`](#clientsrcconfigassetspecificationconfigjs)
- [`client/src/constants/accessories.js`](#clientsrcconstantsaccessoriesjs)
- [`client/src/constants/organization.js`](#clientsrcconstantsorganizationjs)
- [`client/src/constants/specifications.js`](#clientsrcconstantsspecificationsjs)
- [`client/src/constants/statusConstants.js`](#clientsrcconstantsstatusconstantsjs)
- [`client/src/components/common/ErrorBoundary.jsx`](#clientsrccomponentscommonerrorboundaryjsx)
- [`client/src/components/common/Toast.jsx`](#clientsrccomponentscommontoastjsx)
- [`client/src/components/auth/LoginPage.jsx`](#clientsrccomponentsauthloginpagejsx)
- [`client/src/components/layout/AppLayout.jsx`](#clientsrccomponentslayoutapplayoutjsx)
- [`client/src/components/layout/Sidebar.jsx`](#clientsrccomponentslayoutsidebarjsx)
- [`client/src/components/layout/Header.jsx`](#clientsrccomponentslayoutheaderjsx)
- [`client/src/components/allocation/AllocationDetailsForm.jsx`](#clientsrccomponentsallocationallocationdetailsformjsx)
- [`client/src/components/allocation/AllocationReview.jsx`](#clientsrccomponentsallocationallocationreviewjsx)
- [`client/src/components/allocation/AssetAllocationModal.jsx`](#clientsrccomponentsallocationassetallocationmodaljsx)
- [`client/src/components/allocation/AvailableAssetSelector.jsx`](#clientsrccomponentsallocationavailableassetselectorjsx)
- [`client/src/components/allocation/EmployeeSelector.jsx`](#clientsrccomponentsallocationemployeeselectorjsx)
- [`client/src/components/allocation/HandoverDocument.jsx`](#clientsrccomponentsallocationhandoverdocumentjsx)
- [`client/src/components/inward/AccessoryChecklist.jsx`](#clientsrccomponentsinwardaccessorychecklistjsx)
- [`client/src/components/inward/DynamicSpecifications.jsx`](#clientsrccomponentsinwarddynamicspecificationsjsx)
- [`client/src/components/inward/InwardDetailModal.jsx`](#clientsrccomponentsinwardinwarddetailmodaljsx)
- [`client/src/components/inward/InwardForm.jsx`](#clientsrccomponentsinwardinwardformjsx)
- [`client/src/components/inward/InwardRegister.jsx`](#clientsrccomponentsinwardinwardregisterjsx)
- [`client/src/components/addasset.jsx`](#clientsrccomponentsaddassetjsx)
- [`client/src/components/assets/AssetActionModals.jsx`](#clientsrccomponentsassetsassetactionmodalsjsx)
- [`client/src/components/assets/AssetDetailsModal.jsx`](#clientsrccomponentsassetsassetdetailsmodaljsx)
- [`client/src/components/assets/BulkImportExportModal.jsx`](#clientsrccomponentsassetsbulkimportexportmodaljsx)
- [`client/src/components/assets/AssetLabelModal.jsx`](#clientsrccomponentsassetsassetlabelmodaljsx)
- [`client/src/components/assets/HardwareAllocationSelector.jsx`](#clientsrccomponentsassetshardwareallocationselectorjsx)
- [`client/src/components/assets/AssetTable.jsx`](#clientsrccomponentsassetsassettablejsx)
- [`client/src/components/dashboard/Dashboard.jsx`](#clientsrccomponentsdashboarddashboardjsx)
- [`client/src/components/dashboard/SuperAdminDashboard.jsx`](#clientsrccomponentsdashboardsuperadmindashboardjsx)
- [`client/src/components/dashboard/UserDashboard.jsx`](#clientsrccomponentsdashboarduserdashboardjsx)
- [`client/src/components/employee/EmployeeSelfService.jsx`](#clientsrccomponentsemployeeemployeeselfservicejsx)
- [`client/src/components/maintenance/MaintenanceDetailsModal.jsx`](#clientsrccomponentsmaintenancemaintenancedetailsmodaljsx)
- [`client/src/components/maintenance/MaintenanceForm.jsx`](#clientsrccomponentsmaintenancemaintenanceformjsx)
- [`client/src/components/maintenance/MaintenanceQCModal.jsx`](#clientsrccomponentsmaintenancemaintenanceqcmodaljsx)
- [`client/src/components/maintenance/MaintenanceRegister.jsx`](#clientsrccomponentsmaintenancemaintenanceregisterjsx)
- [`client/src/components/maintenance/MaintenanceReturnModal.jsx`](#clientsrccomponentsmaintenancemaintenancereturnmodaljsx)
- [`client/src/components/maintenance/MaintenanceStatusBadge.jsx`](#clientsrccomponentsmaintenancemaintenancestatusbadgejsx)
- [`client/src/components/transfers/TransferDetailsModal.jsx`](#clientsrccomponentstransferstransferdetailsmodaljsx)
- [`client/src/components/transfers/TransferForm.jsx`](#clientsrccomponentstransferstransferformjsx)
- [`client/src/components/transfers/TransferHandoverDocument.jsx`](#clientsrccomponentstransferstransferhandoverdocumentjsx)
- [`client/src/components/transfers/TransferRegister.jsx`](#clientsrccomponentstransferstransferregisterjsx)
- [`client/src/components/transfers/TransferReview.jsx`](#clientsrccomponentstransferstransferreviewjsx)
- [`client/src/components/transfers/TransferStatusBadge.jsx`](#clientsrccomponentstransferstransferstatusbadgejsx)
- [`client/src/components/organization/EmployeeProfileModal.jsx`](#clientsrccomponentsorganizationemployeeprofilemodaljsx)
- [`client/src/components/organization/BulkAddEmployeesModal.jsx`](#clientsrccomponentsorganizationbulkaddemployeesmodaljsx)
- [`client/src/components/organization/DepartmentListTab.jsx`](#clientsrccomponentsorganizationdepartmentlisttabjsx)
- [`client/src/components/organization/EmployeeModals.jsx`](#clientsrccomponentsorganizationemployeemodalsjsx)
- [`client/src/components/organization/LocationListTab.jsx`](#clientsrccomponentsorganizationlocationlisttabjsx)
- [`client/src/components/organization/OrganizationView.jsx`](#clientsrccomponentsorganizationorganizationviewjsx)
- [`client/src/components/organization/VendorListTab.jsx`](#clientsrccomponentsorganizationvendorlisttabjsx)
- [`client/src/components/users/PermissionOverrideModal.jsx`](#clientsrccomponentsuserspermissionoverridemodaljsx)
- [`client/src/components/users/UserActivityModal.jsx`](#clientsrccomponentsusersuseractivitymodaljsx)
- [`client/src/components/users/UserManagement.jsx`](#clientsrccomponentsusersusermanagementjsx)
- [`client/src/components/audit/AuditLogView.jsx`](#clientsrccomponentsauditauditlogviewjsx)
- [`client/src/components/inventory/InventoryView.jsx`](#clientsrccomponentsinventoryinventoryviewjsx)
- [`client/src/components/settings/SettingsView.jsx`](#clientsrccomponentssettingssettingsviewjsx)
- [`client/src/components/warranty/WarrantyView.jsx`](#clientsrccomponentswarrantywarrantyviewjsx)
- [`client/src/components/network/NetworkManagement.jsx`](#clientsrccomponentsnetworknetworkmanagementjsx)
- [`client/src/components/software/SoftwareManagement.jsx`](#clientsrccomponentssoftwaresoftwaremanagementjsx)
- [`client/src/components/reports/ReportsView.jsx`](#clientsrccomponentsreportsreportsviewjsx)

---

## Part 1: Backend (`server/`)

### `server/server.js`

[server.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js) — Entry point for the Express backend application that loads environment variables, configures CORS and 50 MB body parsers, mounts the `/api` routes, optionally serves the built Vite frontend, and validates configuration and PostgreSQL connectivity before starting the HTTP server.

#### `(req, res)` (`GET /api/health` Route Handler) — [L29-L42](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js#L29-L42)
- **Kind**: Express Route Handler
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: HTTP `200` JSON response containing server health, runtime, and database status metadata.
- **Detailed Behavior**:
  1. Responds immediately with HTTP status `200` and a JSON payload.
  2. Includes `status: 'OK'`, the configured `port` (`PORT`), `process.uptime()`, and the current ISO-8601 `timestamp`.
  3. Calls `isDBConnected()` from `./config/db.js` to report `database.connected`, sets `database.engine` to `'PostgreSQL (Prisma ORM)'`, checks whether `process.env.DATABASE_URL` is set (`'Configured'` vs. `'Default'`), and includes `service: 'Asset Management API (PostgreSQL + Prisma)'`.

#### `(req, res)` (`GET *` SPA Fallback Route Handler) — [L51-L55](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js#L51-L55)
- **Kind**: Express Route Handler (Conditionally Registered)
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: Serves `client/dist/index.html` via `res.sendFile(...)` for non-API requests; returns nothing if `req.path` begins with `/api`.
- **Detailed Behavior**:
  1. Registered only when `fs.existsSync(clientDistPath)` (`../client/dist`) evaluates to `true` (after `express.static(clientDistPath)` is mounted).
  2. Checks `!req.path.startsWith('/api')` so API paths are not intercepted.
  3. Sends `path.join(clientDistPath, 'index.html')` to support client-side SPA routing.

#### `(req, res)` (`GET /` Root Fallback Route Handler) — [L57-L59](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js#L57-L59)
- **Kind**: Express Route Handler (Conditionally Registered)
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: Plain-text HTTP `200` string via `res.send(...)`.
- **Detailed Behavior**:
  1. Registered only when `../client/dist` does not exist on disk.
  2. Responds to `GET /` with `'MERN Asset Management API is running. Check /api/health for system status.'`.

#### `(err, req, res, next)` (Global Error Handler) — [L63-L69](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js#L63-L69)
- **Kind**: Express Error-Handling Middleware
- **Parameters / Props**: `err`, `req`, `res`, `next`
- **Returns / Output**: HTTP `500` JSON response `{ success: false, message }`.
- **Detailed Behavior**:
  1. Logs `err.stack` to `console.error`.
  2. Sends HTTP status `500` with JSON `{ success: false, message: err.message || 'Internal Server Error' }`.

#### `startServer()` — [L72-L110](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js#L72-L110)
- **Kind**: Async Startup Function
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>` (starts HTTP listener on `0.0.0.0:PORT` or terminates the process with exit code `1` on fatal startup failure).
- **Detailed Behavior**:
  1. Dynamically imports `validateJwtSecret` from `./middleware/auth.js` and invokes it; if it returns falsy, logs an error and calls `process.exit(1)`.
  2. Calls `await connectDB()` from `./config/db.js`; if `connected` is falsy, logs `[Express] Database connection failed.` and calls `process.exit(1)`.
  3. Logs `[Express] Database ready for asset management.`.
  4. In a nested `try/catch`, dynamically imports `Asset` from `./models/Asset.js`, runs `await Asset.countDocuments()`, and logs the asset count (or logs a warning if the check throws).
  5. Calls `app.listen(PORT, '0.0.0.0', ...)` to begin accepting HTTP requests.
  6. Catches any unexpected startup error, logs it, and exits via `process.exit(1)`.

##### `() => { ... }` (Inner `app.listen` Callback of `startServer`) — [L98-L104](file:///D:/User%20Data/Desktop/asset-mgmt/server/server.js#L98-L104)
- **Kind**: Callback
- **Parameters / Props**: None
- **Returns / Output**: `void`
- **Detailed Behavior**:
  1. Logs the active bind address (`http://0.0.0.0:${PORT}`), LAN/localhost access URLs, and current `process.env.NODE_ENV || 'development'` mode once the HTTP server is listening.

---

### `server/config/db.js`

[db.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/config/db.js) — Configures and exports a singleton `PrismaClient` instance for PostgreSQL (cached on `globalThis.__prismaClient` outside production) along with helper functions to connect, disconnect, and query connection state.

#### `connectDB()` — [L27-L39](file:///D:/User%20Data/Desktop/asset-mgmt/server/config/db.js#L27-L39)
- **Kind**: Async Utility Function (Exported)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<boolean>` — `true` if connection and health query succeed, `false` otherwise.
- **Detailed Behavior**:
  1. Calls `await prisma.$connect()` to establish a PostgreSQL connection.
  2. Executes `await prisma.$queryRaw\`SELECT 1\`` to verify the database accepts queries.
  3. Sets module-scoped `dbConnected = true`, logs `[PostgreSQL] Connected successfully via Prisma ORM.`, and returns `true`.
  4. On error, sets `dbConnected = false`, logs `[PostgreSQL] Connection failed:` with `error.message`, and returns `false`.

#### `disconnectDB()` — [L41-L48](file:///D:/User%20Data/Desktop/asset-mgmt/server/config/db.js#L41-L48)
- **Kind**: Async Utility Function (Exported)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `await prisma.$disconnect()` inside a `try/catch`.
  2. Resets `dbConnected = false` on successful disconnect.
  3. Logs a warning (`[PostgreSQL] Disconnect warning:`) if disconnection throws.

#### `isDBConnected()` — [L50-L52](file:///D:/User%20Data/Desktop/asset-mgmt/server/config/db.js#L50-L52)
- **Kind**: Utility Function (Exported)
- **Parameters / Props**: None
- **Returns / Output**: `boolean` — current value of the module-scoped `dbConnected` flag.
- **Detailed Behavior**:
  1. Returns the boolean `dbConnected` state updated by `connectDB()` and `disconnectDB()`.

---

### `server/routes/assetRoutes.js`

[assetRoutes.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/routes/assetRoutes.js) — Express router module that binds all REST API endpoints (system administration, settings, authentication, RBAC permissions, users, employees, departments, locations, vendors, software, network devices, maintenance, procurement, inward receiving, transfers, audit logs, notifications, and asset lifecycle) to imported middleware and controller handlers.

No executable functions; exports constants/configuration/re-exports:
- **`default` (`router`)** ([L171-L384](file:///D:/User%20Data/Desktop/asset-mgmt/server/routes/assetRoutes.js#L171-L384)): Configured `express.Router()` instance wiring imported auth/role/permission middleware (`authenticateToken`, `requireAdmin`, `requireSuperAdmin`, `checkPermission`) and controller handlers from `../controllers/index.js` across `/system/*`, `/seed/*`, `/stats/summary`, `/warranty/summary`, `/settings/*`, `/bulk-import`, `/export-master-csv`, `/auth/*`, `/permissions/matrix`, `/employees/*`, `/departments/*`, `/locations/*`, `/vendors/*`, `/software/*`, `/network-devices/*`, `/maintenance/*`, `/procurement/orders/*`, `/procurement/invoices/*`, `/inward*`, `/transfers*`, `/audit-logs*`, `/notifications*`, and root/asset lifecycle paths (`/`, `/assets`, `/available`, `/allocate`, `/:id/*`, `/assets/:id/*`).
- **`COMPANY_DEPARTMENTS`** ([L382](file:///D:/User%20Data/Desktop/asset-mgmt/server/routes/assetRoutes.js#L382)): Re-exported directly from `../controllers/index.js`.

---

### `server/lib/prismaModel.js`

[prismaModel.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js)

Provides a Mongoose-compatible ORM wrapper factory (`createPrismaModel`) backed by Prisma Client and PostgreSQL, using Prisma DMMF metadata to translate Mongoose filters, projections, sorting, updates, populations, and aggregations into Prisma queries with in-memory fallbacks.

#### `hasRegexMeta(str)` — [L13-L15](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L13-L15)
- **Kind**: Utility Function
- **Parameters / Props**: `str`
- **Returns / Output**: `boolean` indicating whether `str` contains any regex metacharacters (`\ ^ $ . * + ? ( ) [ ] { } |`).
- **Detailed Behavior**: Tests `str` against `/[\\^$.*+?()[\]{}|]/` and returns the boolean result.

#### `parseRegexCondition(rawPattern, rawFlags = '')` — [L20-L109](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L20-L109)
- **Kind**: Utility Function
- **Parameters / Props**: `rawPattern`, `rawFlags = ''`
- **Returns / Output**: An object describing how to evaluate the pattern:
  - `{ type: 'or_exact', values: string[], mode: 'insensitive' | 'default' }`
  - `{ type: 'prisma', condition: { equals | startsWith | contains, mode } }`
  - `{ type: 'js_regex', prismaHint: { startsWith, mode } | null, regex: RegExp }`
- **Detailed Behavior**:
  1. Extracts `pattern` and `flags` from `rawPattern` if it is a `RegExp`, otherwise coerces `rawPattern ?? ''` to a string and uses `rawFlags`.
  2. Sets `mode` to `'insensitive'` if `flags` includes `'i'`, else `'default'`.
  3. If `pattern` contains `|` and every `|`-delimited part is anchored (`^...$`) with no regex metacharacters inside, returns `{ type: 'or_exact', values, mode }`.
  4. If `pattern` is `^inner$`: returns a Prisma `{ equals: inner, mode }` condition when `inner` has no regex metacharacters; otherwise checks for an alphanumeric/underscore/hyphen prefix (`^([A-Za-z0-9_-]+)`) to build an optional `prismaHint` (`startsWith`) and returns `{ type: 'js_regex', prismaHint, regex: new RegExp(pattern, flags) }`.
  5. If `pattern` starts with `^` (without trailing `$`) and has no regex metacharacters after `^`, returns `{ type: 'prisma', condition: { startsWith: inner, mode } }`.
  6. If `pattern` has no regex metacharacters, or lacks `/[\\^*+?()[\]{}|]/` (allowing literal `.`, `/`, `-`, `$` such as IP addresses or tags), returns `{ type: 'prisma', condition: { contains: pattern, mode } }`.
  7. Otherwise falls back to `{ type: 'js_regex', prismaHint: null, regex: new RegExp(pattern, flags) }`.

#### `getFieldMeta(modelName)` — [L111-L120](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L111-L120)
- **Kind**: Utility Function
- **Parameters / Props**: `modelName`
- **Returns / Output**: `Map<string, DMMF.Field>` mapping field names to Prisma DMMF field definitions.
- **Detailed Behavior**: Looks up `modelName` in the module-level `dmmfModels` map (populated from `Prisma.dmmf?.datamodel?.models`) and, if found, populates and returns a `Map` keyed by `field.name`.

#### `coerceFieldValue(val, fieldMeta, isCreate = false)` — [L122-L187](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L122-L187)
- **Kind**: Utility Function
- **Parameters / Props**: `val`, `fieldMeta`, `isCreate = false`
- **Returns / Output**: Value coerced to the type expected by Prisma for `fieldMeta.type`, or `undefined` / `null` / `Prisma.JsonNull`.
- **Detailed Behavior**:
  1. Returns `val` immediately if `fieldMeta` is falsy, or `undefined` if `val === undefined`.
  2. For `'DateTime'`: returns `new Date()` (if `isCreate` and `isRequired`), `undefined` (if `!isCreate` and `isRequired`), or `null` (if optional) when `val` is `null`, `''`, or parses to an invalid `Date`; otherwise returns a valid `Date` instance.
  3. For `'Int'`: parses with `parseInt(val, 10)`; returns `0` if required or `null` if optional when `val` is `null`, `''`, or `NaN`.
  4. For `'Float'`: converts with `Number(val)`; returns `0` if required or `null` if optional when `val` is `null`, `''`, or `NaN`.
  5. For `'Boolean'`: returns `false` if required or `null` if optional for `null`/`''`; parses string `'true'` (case-insensitive) or applies `Boolean(val)`.
  6. For `'String'`: when `null`, returns `fieldMeta.default` (if string) or `''` if required, else `null`; otherwise returns `String(val)`.
  7. For `'Json'`: when `null`, returns `[]` (if `fieldMeta.default === '[]'`) or `{}` if required, else `Prisma.JsonNull`; converts `Map` instances via `Object.fromEntries(val)`; otherwise strips `undefined` values via `JSON.parse(JSON.stringify(val))`.
  8. Returns `val` unchanged for any other field type.

#### `normalizeSort(sortSpec)` — [L189-L210](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L189-L210)
- **Kind**: Utility Function
- **Parameters / Props**: `sortSpec` (string or object, e.g. `'-createdAt name'` or `{ createdAt: -1 }`)
- **Returns / Output**: Array of single-key Prisma `orderBy` objects (`Array<Record<string, 'asc' | 'desc'>>`) or `undefined`.
- **Detailed Behavior**:
  1. Returns `undefined` if `sortSpec` is falsy or not a string/object (or an empty object).
  2. If `sortSpec` is a string, splits on whitespace, treats a leading `-` as `'desc'` (otherwise `'asc'`), maps `_id` to `id`, and returns the mapped array.
  3. If `sortSpec` is an object, iterates `Object.entries(sortSpec)`, maps `_id` to `id`, converts `-1`, `'desc'`, or `'DESC'` to `'desc'` (all others to `'asc'`), and returns the array if non-empty.

#### `parseSelect(selectSpec)` — [L212-L234](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L212-L234)
- **Kind**: Utility Function
- **Parameters / Props**: `selectSpec` (string or projection object)
- **Returns / Output**: `{ exclude: Set<string>, include: Set<string> }` or `null`.
- **Detailed Behavior**:
  1. Returns `null` if `selectSpec` is falsy.
  2. For string specs, splits on whitespace: tokens starting with `-` are added (without `-`) to `exclude`; other tokens have any leading `+` stripped and are added to `include`.
  3. For object specs, keys with `0` or `false` go into `exclude`, and keys with `1` or `true` go into `include`.

#### `translateFilter(filter, fieldMap, supportsExtraFields = false)` — [L239-L403](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L239-L403)
- **Kind**: Utility Function
- **Parameters / Props**: `filter`, `fieldMap`, `supportsExtraFields = false`
- **Returns / Output**: `{ where: object, postFilter: ((doc: object) => boolean) | null }`.
- **Detailed Behavior**:
  1. Returns `{ where: {}, postFilter: null }` if `filter` is empty or not an object.
  2. Iterates `Object.entries(filter)` (skipping `undefined` values):
     - **`$and`**: recursively translates each sub-filter, appending non-empty `where` clauses to `andClauses` and any `postFilter` functions to `postPredicates`.
     - **`$or`**: recursively translates each sub-filter; if any branch requires a `postFilter`, falls back to a `postPredicates` entry running `rawVal.some((sub) => matchDocInMemory(doc, sub))`; otherwise pushes `{ OR: orPrisma }` into `andClauses`.
     - **Unknown fields** (not in `fieldMap`, after mapping `_id` to `id`): if `supportsExtraFields` is true, adds an in-memory predicate via `matchDocInMemory(doc, { [rawKey]: rawVal })`; otherwise ignores the field.
     - **`id === null`**: pushes `{ id: '__NEVER_MATCH__' }` to `andClauses`.
     - **`RegExp` or `{ $regex, $options }`**: delegates to `parseRegexCondition`; emits Prisma conditions or `OR` equals branches for `'prisma'`/`'or_exact'`, or adds optional `prismaHint` plus a JS `RegExp` test in `postPredicates` for `'js_regex'`.
     - **Operator objects** (`$in`, `$nin`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`): translates `$in`/`$nin` (splitting out `null` for optional fields and coercing `Int` arrays to `Number`, or pushing `'__NEVER_MATCH__'` for empty `$in`), `$ne` (handling `null` vs `coerceFieldValue`), and range operators (`$gt`, `$gte`, `$lt`, `$lte`) via `coerceFieldValue`. Unknown object specs not handled by special operators pass through directly as `{ [key]: ops }`.
     - **Simple equality / `null`**: optional `null` translates to `{ [key]: null }`, required `null` to `{ id: '__NEVER_MATCH__' }`, and non-null values via `coerceFieldValue(rawVal, fMeta, false)`.
  3. Combines `andClauses` into `{}` (0 clauses), the single clause (1 clause), or `{ AND: andClauses }` (2+ clauses), and combines `postPredicates` with `.every(...)` (or `null` if empty).

#### `matchDocInMemory(doc, filter)` — [L408-L455](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L408-L455)
- **Kind**: Utility Function
- **Parameters / Props**: `doc`, `filter`
- **Returns / Output**: `boolean` indicating whether `doc` satisfies `filter`.
- **Detailed Behavior**:
  1. Returns `true` if `filter` is falsy or not an object.
  2. Iterates `Object.entries(filter)` (skipping `undefined`):
     - Recursively evaluates `$and` with `.every(...)` and `$or` with `.some(...)`.
     - Maps `_id` to `id` when reading `val = doc[key]`.
     - Tests `RegExp` values and `{ $regex, $options }` objects against `String(val ?? '')`.
     - Evaluates `$in`, `$nin`, `$ne`, `$gt`, `$gte`, `$lt`, and `$lte` operator objects against `val`.
     - For primitive or `Date` values, checks strict equality (`val !== rawVal` returns `false`).

#### `createPrismaModel({ modelName, delegateName, supportsExtraFields = false, preSave = null, methods = {}, populateMap = {}, defaults = {} })` — [L460-L1067](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L460-L1067)
- **Kind**: Factory Function
- **Parameters / Props**: Destructured options object:
  - `modelName` (Prisma DMMF model name)
  - `delegateName` (property name on `prisma` client)
  - `supportsExtraFields = false`
  - `preSave = null`
  - `methods = {}`
  - `populateMap = {}`
  - `defaults = {}`
- **Returns / Output**: The `PrismaDocument` class constructor augmented with Mongoose-style static model methods.
- **Detailed Behavior**: Resolves `fieldMap` via `getFieldMeta(modelName)` and defines inner helpers, `PrismaDocument`, `QueryBuilder`, and static query/mutation methods bound to `prisma[delegateName]`.

  ##### `delegate()` — [L470-L470](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L470-L470)
  - **Kind**: Inner Arrow-Function Helper (of `createPrismaModel`)
  - **Parameters / Props**: None
  - **Returns / Output**: `prisma[delegateName]` Prisma delegate object.
  - **Detailed Behavior**: Lazily resolves and returns the Prisma client delegate for `delegateName`.

  ##### `splitInputData(rawObj, isCreate = false)` — [L472-L504](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L472-L504)
  - **Kind**: Inner Helper Function (of `createPrismaModel`)
  - **Parameters / Props**: `rawObj`, `isCreate = false`
  - **Returns / Output**: `{ data: object, extra: object }`
  - **Detailed Behavior**:
    1. Merges `{ ...defaults, ...rawObj }` on create, or copies `rawObj` on update.
    2. Skips `__v` and `extraFields`; maps string `_id` to `data.id` only when `isCreate` is true.
    3. For fields present in `fieldMap` (excluding `id` when `!isCreate`), coerces values with `coerceFieldValue(rawVal, fMeta, isCreate)` and assigns defined results to `data`.
    4. For fields absent from `fieldMap`, if `supportsExtraFields` is true and `rawVal !== undefined`, places them into `extra`.
    5. When `supportsExtraFields` is true and `extra` is non-empty, sets `data.extraFields = JSON.parse(JSON.stringify(extra))`.

  ##### `formatPlainObject(row, selectSpec = null)` — [L506-L547](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L506-L547)
  - **Kind**: Inner Helper Function (of `createPrismaModel`)
  - **Parameters / Props**: `row`, `selectSpec = null`
  - **Returns / Output**: Formatted plain object with `_id` and flattened `extraFields`, or `null` if `!row`.
  - **Detailed Behavior**:
    1. Shallow-copies `row`. If `supportsExtraFields` is true, deletes `base.extraFields` and merges any keys from a plain-object `extraFields` onto `base` without overwriting existing properties.
    2. Sets `base._id = base.id`.
    3. Deep-clones object-valued `Json` fields using `structuredClone` so mutations do not share references.
    4. If `selectSpec` is provided, parses it via `parseSelect(selectSpec)`: if `include` is non-empty, returns an object containing `_id`, `id`, and only the included keys present on `base`; otherwise deletes any keys in `exclude`.

  ##### `class PrismaDocument` — [L549-L633](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L549-L633)
  - **Kind**: Inner Class (of `createPrismaModel`)
  - **Detailed Behavior**: Represents a Mongoose-like document instance with change-tracking metadata, serialization helpers, custom instance methods, and database persistence via `save()`.

    - ###### `PrismaDocument.constructor(data = {}, options = {})` — [L550-L579](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L550-L579)
      - **Kind**: Class Constructor
      - **Parameters / Props**: `data = {}`, `options = {}` (`{ isNew = true, selectSpec = null }`)
      - **Returns / Output**: New `PrismaDocument` instance.
      - **Detailed Behavior**: Builds `plain` from `{ ...defaults, ...data }` (when `isNew`) or `formatPlainObject(data, selectSpec)`. Synchronizes `id` and `_id`. Defines non-enumerable internal properties `_isNew`, `_selectSpec`, and `_originalPassword`, assigns `plain` fields onto `this`, and binds each entry in `methods` as a non-enumerable instance method on `this`.

    - ###### `PrismaDocument.prototype.isModified(field)` — [L581-L587](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L581-L587)
      - **Kind**: Class Method
      - **Parameters / Props**: `field`
      - **Returns / Output**: `boolean`
      - **Detailed Behavior**: Returns `true` if `this._isNew` is true; for `field === 'password'`, returns `this.password !== this._originalPassword`; for all other fields, returns `true`.

    - ###### `PrismaDocument.prototype.toObject()` — [L589-L597](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L589-L597)
      - **Kind**: Class Method
      - **Parameters / Props**: None
      - **Returns / Output**: Plain object copy of enumerable non-function properties on `this`, ensuring `_id` is set if `id` exists.
      - **Detailed Behavior**: Copies all enumerable entries from `this` where `typeof v !== 'function'` into `out`, sets `out._id = out.id` if missing, and returns `out`.

    - ###### `PrismaDocument.prototype.toJSON()` — [L599-L601](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L599-L601)
      - **Kind**: Class Method
      - **Parameters / Props**: None
      - **Returns / Output**: Plain object returned by `this.toObject()`.
      - **Detailed Behavior**: Delegates directly to `this.toObject()`.

    - ###### `PrismaDocument.prototype.save()` — [L603-L632](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L603-L632)
      - **Kind**: Async Class Method
      - **Parameters / Props**: None
      - **Returns / Output**: `Promise<PrismaDocument>` resolving to `this` after persistence.
      - **Detailed Behavior**:
        1. Awaits `preSave(this, this._isNew)` if `preSave` is configured.
        2. Serializes `raw = this.toObject()`.
        3. If `this._isNew`: extracts `data` via `splitInputData(raw, true)`, inserts via `delegate().create({ data })`, formats the returned row with `this._selectSpec`, assigns fresh properties onto `this`, sets `this._isNew = false`, and updates `_originalPassword`.
        4. If existing: extracts `{ data, extra }` via `splitInputData(raw, false)` (explicitly resetting `data.extraFields` when `supportsExtraFields` is true), updates via `delegate().update({ where: { id }, data })` using `this.id || this._id`, merges the formatted result onto `this`, and updates `_originalPassword`.

  ##### `wrapRow(row, selectSpec = null, useLean = false)` — [L635-L641](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L635-L641)
  - **Kind**: Inner Helper Function (of `createPrismaModel`)
  - **Parameters / Props**: `row`, `selectSpec = null`, `useLean = false`
  - **Returns / Output**: `null`, plain object (if `useLean`), or `PrismaDocument` instance.
  - **Detailed Behavior**: Returns `null` if `!row`; returns `formatPlainObject(row, selectSpec)` when `useLean` is true, or `new PrismaDocument(row, { isNew: false, selectSpec })` otherwise.

  ##### `applyPopulations(docs, populations)` — [L643-L703](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L643-L703)
  - **Kind**: Inner Async Helper Function (of `createPrismaModel`)
  - **Parameters / Props**: `docs`, `populations` (`Array<{ path, select }>`)
  - **Returns / Output**: `Promise<Array>` resolving to the mutated `docs` array.
  - **Detailed Behavior**:
    1. Returns `docs` immediately if `populations` or `docs` is empty.
    2. For each `{ path: popPath, select: popSelect }`, looks up `populateMap[popPath]` and `prisma[popCfg.delegateName]`, skipping unknown paths or delegates.
    3. Collects all referenced string IDs (or `item.id` objects for `isArray` relations) across `docs` into `idsToFetch`.
    4. Queries `targetDelegate.findMany({ where: { id: { in: Array.from(idsToFetch) } } })`, formats each row with `_id: r.id`, applies `parseSelect(popSelect)` inclusion/exclusion filtering, and stores them in `targetMap`.
    5. Replaces each `d[popPath]` reference on `docs` with the populated object(s) (or `null` for unmatched scalar IDs; filtering falsy entries for array relations).

  ##### `class QueryBuilder` — [L705-L809](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L705-L809)
  - **Kind**: Inner Thenable Class (of `createPrismaModel`)
  - **Detailed Behavior**: Implements a chainable Mongoose-compatible query builder supporting `sort`, `skip`, `limit`, `select`, `lean`, `populate`, `exec`, and Promise methods (`then`, `catch`, `finally`).

    - ###### `QueryBuilder.constructor({ isSingle = false, filter = {}, projection = null })` — [L706-L715](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L706-L715)
      - **Kind**: Class Constructor
      - **Parameters / Props**: `{ isSingle = false, filter = {}, projection = null }`
      - **Returns / Output**: New `QueryBuilder` instance.
      - **Detailed Behavior**: Initializes internal query state (`_isSingle`, `_filter`, `_selectSpec`, `_sortSpec`, `_skip`, `_limit`, `_lean`, `_populations`).

    - ###### `QueryBuilder.prototype.sort(sortSpec)` — [L717-L720](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L717-L720)
      - **Kind**: Class Method
      - **Parameters / Props**: `sortSpec`
      - **Returns / Output**: `this`
      - **Detailed Behavior**: Stores `_sortSpec = sortSpec` for chaining.

    - ###### `QueryBuilder.prototype.skip(n)` — [L722-L725](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L722-L725)
      - **Kind**: Class Method
      - **Parameters / Props**: `n`
      - **Returns / Output**: `this`
      - **Detailed Behavior**: Sets `_skip = Number(n) || 0` and returns `this`.

    - ###### `QueryBuilder.prototype.limit(n)` — [L727-L730](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L727-L730)
      - **Kind**: Class Method
      - **Parameters / Props**: `n`
      - **Returns / Output**: `this`
      - **Detailed Behavior**: Sets `_limit = Number(n)` and returns `this`.

    - ###### `QueryBuilder.prototype.select(selectSpec)` — [L732-L735](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L732-L735)
      - **Kind**: Class Method
      - **Parameters / Props**: `selectSpec`
      - **Returns / Output**: `this`
      - **Detailed Behavior**: Sets `_selectSpec = selectSpec` and returns `this`.

    - ###### `QueryBuilder.prototype.lean()` — [L737-L740](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L737-L740)
      - **Kind**: Class Method
      - **Parameters / Props**: None
      - **Returns / Output**: `this`
      - **Detailed Behavior**: Enables plain-object output (`_lean = true`) and returns `this`.

    - ###### `QueryBuilder.prototype.populate(path, select)` — [L742-L745](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L742-L745)
      - **Kind**: Class Method
      - **Parameters / Props**: `path`, `select`
      - **Returns / Output**: `this`
      - **Detailed Behavior**: Appends `{ path, select }` to `_populations` and returns `this`.

    - ###### `QueryBuilder.prototype.exec()` — [L747-L796](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L747-L796)
      - **Kind**: Async Class Method
      - **Parameters / Props**: None
      - **Returns / Output**: `Promise<PrismaDocument | object | null | Array>`
      - **Detailed Behavior**:
        1. Translates `_filter` via `translateFilter` and `_sortSpec` via `normalizeSort`.
        2. When `postFilter` is present: fetches all rows matching `{ where, orderBy }` via `delegate().findMany`, converts to lean objects and filters with `postFilter` in memory, then either returns the first wrapped/populated match (or `null` if `_isSingle`) or slices by `_skip`/`_limit`, wraps via `wrapRow`, and runs `applyPopulations`.
        3. When no `postFilter` is needed and `_isSingle` is true: calls `delegate().findFirst({ where, orderBy })`, returns `null` if missing, or wraps and populates the single document.
        4. Otherwise builds `queryArgs` (`where`, optional `orderBy`, `skip`, `take`), calls `delegate().findMany(queryArgs)`, wraps rows via `wrapRow`, applies `applyPopulations`, and returns `docs`.

    - ###### `QueryBuilder.prototype.then(resolve, reject)` — [L798-L800](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L798-L800)
      - **Kind**: Class Method (Thenable interface)
      - **Parameters / Props**: `resolve`, `reject`
      - **Returns / Output**: `Promise` from `this.exec().then(resolve, reject)`.
      - **Detailed Behavior**: Allows `QueryBuilder` instances to be `await`ed directly by delegating to `this.exec()`.

    - ###### `QueryBuilder.prototype.catch(reject)` — [L802-L804](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L802-L804)
      - **Kind**: Class Method (Thenable interface)
      - **Parameters / Props**: `reject`
      - **Returns / Output**: `Promise` from `this.exec().catch(reject)`.
      - **Detailed Behavior**: Attaches a rejection handler to `this.exec()`.

    - ###### `QueryBuilder.prototype.finally(cb)` — [L806-L808](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L806-L808)
      - **Kind**: Class Method (Thenable interface)
      - **Parameters / Props**: `cb`
      - **Returns / Output**: `Promise` from `this.exec().finally(cb)`.
      - **Detailed Behavior**: Attaches a `finally` callback to `this.exec()`.

  ##### `applyUpdateToExisting(existingRow, updateObj)` — [L811-L858](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L811-L858)
  - **Kind**: Inner Async Helper Function (of `createPrismaModel`)
  - **Parameters / Props**: `existingRow`, `updateObj`
  - **Returns / Output**: `Promise<PrismaDocument>` resolving to the saved updated document.
  - **Detailed Behavior**:
    1. Converts `existingRow` via `formatPlainObject` and clones into `nextRaw`.
    2. Applies `$set` via inner helper `applyOps(updateObj.$set)`.
    3. Applies `$unset` by setting specified keys on `nextRaw` to `null`.
    4. Applies `$inc` by adding `Number(incVal)` to `(Number(nextRaw[k]) || 0)`.
    5. Applies `$push` (supporting both direct values and `{ $each, $position: 0 }` specs) onto copied arrays.
    6. Copies any non-`$` root-level fields from `updateObj` (excluding `_id` and `id`) onto `nextRaw`.
    7. Instantiates `new PrismaDocument(nextRaw, { isNew: false })`, calls `await doc.save()`, and returns `doc`.

    - ###### `applyOps(obj)` — [L815-L820](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L815-L820)
      - **Kind**: Inner Arrow-Function Helper (of `applyUpdateToExisting`)
      - **Parameters / Props**: `obj`
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Iterates `Object.entries(obj)`, skipping `_id` and `id`, and assigns each `k: v` onto `nextRaw`.

  ##### `PrismaDocument.find(filter = {}, projection = null)` — [L861-L862](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L861-L862)
  - **Kind**: Static Model Method (Arrow Function)
  - **Parameters / Props**: `filter = {}`, `projection = null`
  - **Returns / Output**: `QueryBuilder` configured with `{ isSingle: false, filter, projection }`.
  - **Detailed Behavior**: Returns a multi-document `QueryBuilder` for the given filter and projection.

  ##### `PrismaDocument.findOne(filter = {}, projection = null)` — [L864-L865](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L864-L865)
  - **Kind**: Static Model Method (Arrow Function)
  - **Parameters / Props**: `filter = {}`, `projection = null`
  - **Returns / Output**: `QueryBuilder` configured with `{ isSingle: true, filter, projection }`.
  - **Detailed Behavior**: Returns a single-document `QueryBuilder` for the given filter and projection.

  ##### `PrismaDocument.findById(id, projection = null)` — [L867-L872](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L867-L872)
  - **Kind**: Static Model Method (Arrow Function)
  - **Parameters / Props**: `id`, `projection = null`
  - **Returns / Output**: `QueryBuilder` configured with `{ isSingle: true, ... }`.
  - **Detailed Behavior**: If `id` is missing or not a string, returns a `QueryBuilder` filtering on `{ id: '__NEVER_MATCH__' }`; otherwise returns a single-document `QueryBuilder` filtering on `{ id: String(id) }`.

  ##### `PrismaDocument.countDocuments(filter = {})` — [L874-L881](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L874-L881)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `filter = {}`
  - **Returns / Output**: `Promise<number>` count of matching records.
  - **Detailed Behavior**: Translates `filter`; if no `postFilter` is required, executes `delegate().count({ where })`. Otherwise fetches matching rows via `delegate().findMany({ where })`, wraps each as lean, filters by `postFilter`, and returns the resulting array length.

  ##### `PrismaDocument.create(input)` — [L883-L896](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L883-L896)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `input` (single object or array of objects)
  - **Returns / Output**: `Promise<PrismaDocument | PrismaDocument[]>`
  - **Detailed Behavior**: If `input` is an array, sequentially constructs `new PrismaDocument(item, { isNew: true })`, calls `await doc.save()`, and returns the created array; otherwise creates, saves, and returns a single `PrismaDocument`.

  ##### `PrismaDocument.insertMany(items = [], options = {})` — [L898-L910](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L898-L910)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `items = []`, `options = {}`
  - **Returns / Output**: `Promise<PrismaDocument[]>` array of inserted documents.
  - **Detailed Behavior**: Loops through `items`, creating and saving each `PrismaDocument`. If saving throws and `options?.ordered !== false`, rethrows the error; when `options?.ordered === false`, ignores errors for failing items and continues inserting remaining items.

  ##### `PrismaDocument.findByIdAndUpdate(id, update = {}, options = {})` — [L912-L928](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L912-L928)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `id`, `update = {}`, `options = {}`
  - **Returns / Output**: `Promise<PrismaDocument | null>`
  - **Detailed Behavior**: Returns `null` if `!id`. Looks up `delegate().findUnique({ where: { id: String(id) } })`. If not found: creates and returns a new document from `$setOnInsert`, `$set`, and root-level update fields when `options?.upsert` is truthy, or returns `null`. If found: updates via `applyUpdateToExisting(existing, update)` and returns `wrapRow(existing)` if `options?.new === false`, otherwise returns `updated`.

  ##### `PrismaDocument.findOneAndUpdate(filter = {}, update = {}, options = {})` — [L930-L953](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L930-L953)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `filter = {}`, `update = {}`, `options = {}`
  - **Returns / Output**: `Promise<PrismaDocument | null>`
  - **Detailed Behavior**: Translates `filter` to `where` and fetches `existing` via `delegate().findFirst({ where })`. If not found: when `options?.upsert` is truthy, seeds scalar non-operator filter keys (mapping `_id` to `id`) merged with `$setOnInsert`, `$set`, and root-level update keys into `PrismaDocument.create(...)`; otherwise returns `null`. If found: applies updates via `applyUpdateToExisting` and returns either the pre-update `wrapRow(existing)` (when `options?.new === false`) or the updated document.

  ##### `PrismaDocument.findByIdAndDelete(id)` — [L955-L961](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L955-L961)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `id`
  - **Returns / Output**: `Promise<PrismaDocument | null>`
  - **Detailed Behavior**: Returns `null` if `!id`. Fetches `existing` via `delegate().findUnique({ where: { id: String(id) } })`; if found, deletes it via `delegate().delete({ where: { id: String(id) } })` and returns `wrapRow(existing)`, else returns `null`.

  ##### `PrismaDocument.findOneAndDelete(filter = {})` — [L963-L969](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L963-L969)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `filter = {}`
  - **Returns / Output**: `Promise<PrismaDocument | null>`
  - **Detailed Behavior**: Translates `filter` to `where` and fetches `existing` via `delegate().findFirst({ where })`; if found, deletes by `existing.id` and returns `wrapRow(existing)`, else returns `null`.

  ##### `PrismaDocument.updateMany(filter = {}, update = {})` — [L971-L992](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L971-L992)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `filter = {}`, `update = {}`
  - **Returns / Output**: `Promise<{ modifiedCount: number, matchedCount: number }>`
  - **Detailed Behavior**: Translates `filter` and prepares `data` via `splitInputData` from `$set` and root non-`$` keys. If there is no `postFilter`, `$push`, `$inc`, `$unset`, and `!supportsExtraFields`, runs a single bulk `delegate().updateMany({ where, data })`. Otherwise fetches matching rows, filters with `postFilter` if present, sequentially updates each row via `applyUpdateToExisting(r, update)`, and returns the count.

  ##### `PrismaDocument.deleteMany(filter = {})` — [L994-L1008](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L994-L1008)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `filter = {}`
  - **Returns / Output**: `Promise<{ deletedCount: number }>`
  - **Detailed Behavior**: Translates `filter`; if no `postFilter` is required, executes `delegate().deleteMany({ where })`. Otherwise fetches candidate rows, filters with `postFilter(formatPlainObject(r))`, sequentially deletes each matching row by `r.id`, and returns `{ deletedCount: count }`.

  ##### `PrismaDocument.bulkWrite(ops = [])` — [L1010-L1026](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L1010-L1026)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `ops = []`
  - **Returns / Output**: `Promise<{ modifiedCount: number }>`
  - **Detailed Behavior**: Iterates sequentially over `ops`, executing `findOneAndUpdate` for `op.updateOne`, `create` for `op.insertOne`, and `findOneAndDelete` for `op.deleteOne`, incrementing `modifiedCount` per executed operation.

  ##### `PrismaDocument.aggregate(pipeline = [])` — [L1028-L1064](file:///D:/User%20Data/Desktop/asset-mgmt/server/lib/prismaModel.js#L1028-L1064)
  - **Kind**: Async Static Model Method
  - **Parameters / Props**: `pipeline = []`
  - **Returns / Output**: `Promise<Array<object>>`
  - **Detailed Behavior**: Loads all documents via `PrismaDocument.find({}).lean()` and sequentially executes MongoDB-style aggregation stages in memory:
    - **`$match`**: filters `docs` with `matchDocInMemory(d, stage.$match)`.
    - **`$group`**: groups by `stage.$group._id` (supporting `'$field'` references or `null` for a single group) and accumulates `$sum` operators (numeric constants or `'$field'` numeric sums).
    - **`$sort`**: sorts `docs` by the first key/direction pair in `stage.$sort` (`-1` descending, otherwise ascending).

---

### `server/middleware/auth.js`

[auth.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js) provides HMAC-SHA256 JWT creation, verification, secret validation, role normalization, and Express authentication/role-authorization middlewares. It also exports pre-configured role middlewares (`requireSuperAdmin` and `requireAdmin`) and records denied authorization attempts to the audit log.

#### `validateJwtSecret()` — [L13-L20](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L13-L20)
- **Kind**: Exported Utility Function
- **Parameters / Props**: None
- **Returns / Output**: `boolean` (`true` if `JWT_SECRET` is valid, `false` otherwise).
- **Detailed Behavior**: Reads `process.env.JWT_SECRET` and checks that it is a non-empty string whose trimmed length is at least 32 characters. If invalid or missing, logs a `[FATAL]` error to `console.error` without printing the secret and returns `false`; otherwise returns `true`.

#### `getJwtSecret()` — [L26-L32](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L26-L32)
- **Kind**: Exported Utility Function
- **Parameters / Props**: None
- **Returns / Output**: `string` (the trimmed `JWT_SECRET` value), or throws an `Error`.
- **Detailed Behavior**: Reads `process.env.JWT_SECRET` and verifies it is a string with trimmed length >= 32 characters. Throws an `Error` if missing or too short; otherwise returns `secret.trim()`.

#### `base64UrlEncode(str)` — [L35-L41](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L35-L41)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `str` (`string`)
- **Returns / Output**: `string` (URL-safe Base64-encoded string without `=` padding).
- **Detailed Behavior**: Converts `str` into a Node `Buffer`, encodes it as standard `base64`, strips all `=` padding characters, and replaces `+` with `-` and `/` with `_`.

#### `base64UrlDecode(str)` — [L43-L49](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L43-L49)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `str` (`string`)
- **Returns / Output**: `string` (UTF-8 decoded string).
- **Detailed Behavior**: Converts URL-safe Base64 characters (`-` to `+`, `_` to `/`), appends `=` padding until the length is a multiple of 4, and decodes the resulting Base64 buffer into a UTF-8 string.

#### `normalizeRole(role)` — [L51-L56](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L51-L56)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `role` (`string | undefined | null`)
- **Returns / Output**: `'Super Admin' | 'Admin' | 'User'`
- **Detailed Behavior**: Trims the input `role` (defaulting falsy values to `''`). Returns `'Super Admin'` for `'Super Admin'`, `'Admin'` for `'Admin'` or `'IT Admin'`, and `'User'` for any other value.

#### `generateToken(user)` — [L61-L90](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L61-L90)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `user` (`Object` containing `_id` or `id`, `name`, `username`, `email`, `role`, `department`, `employeeId`)
- **Returns / Output**: `string` (signed JWT in `<header>.<payload>.<signature>` format).
- **Detailed Behavior**: Retrieves the signing secret via `getJwtSecret()`, builds a standard `{ alg: 'HS256', typ: 'JWT' }` header, normalizes the user's role with `normalizeRole`, derives `username` from `user.username`, the local part of `user.email`, or `user.name`, and constructs a payload with `userId`, `name`, `username`, `email`, `role`, `department` (default `'IT'`), `employeeId` (default `null`), `iat` (current epoch seconds), and `exp` (`now + 7 days`). Base64url-encodes the JSON header and payload, signs `${encodedHeader}.${encodedPayload}` using HMAC-SHA256 in base64url format, and joins all three parts with dots.

#### `verifyJwtToken(token)` — [L95-L193](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L95-L193)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `token` (`string`)
- **Returns / Output**: `Object | null` (the decoded JWT payload if valid, or `null` on any validation failure).
- **Detailed Behavior**:
  1. Verifies `token` is a non-empty string that splits into exactly 3 non-empty dot-separated parts.
  2. Base64url-decodes and JSON-parses the header, ensuring it is a plain object with `alg === 'HS256'` and `typ === 'JWT'`.
  3. Retrieves the secret via `getJwtSecret()` (returning `null` if unavailable), recomputes the HMAC-SHA256 base64url signature, and compares it against the token signature using `crypto.timingSafeEqual` after checking equal buffer lengths.
  4. Base64url-decodes and JSON-parses the payload, ensuring it is a non-array object.
  5. Validates `payload.userId` is a non-empty string, `payload.exp` is a finite number strictly greater than the current epoch seconds (`now`), and, if `payload.iat` is defined, verifies `iat` is a finite number no more than 300 seconds in the future and strictly less than `payload.exp`.
  6. Returns `payload` if all checks pass, or `null` otherwise.

#### `extractToken(req)` — [L198-L210](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L198-L210)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `req` (Express `Request`)
- **Returns / Output**: `string | null` (extracted token or `null`).
- **Detailed Behavior**: Checks `req.headers['authorization']` and `req.headers['x-access-token']`. If present and starting with `'Bearer '`, strips the prefix and trims; otherwise returns the trimmed header value. Falls back to `req.query.token` (trimmed string) if present, or returns `null`.

#### `authenticateToken(req, res, next)` — [L216-L278](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L216-L278)
- **Kind**: Async Express Middleware
- **Parameters / Props**: `req`, `res`, `next` (Express middleware arguments)
- **Returns / Output**: Calls `next()` on success, or sends HTTP `401` / `403` JSON `{ success: false, message }` on failure.
- **Detailed Behavior**: Extracts the token via `extractToken(req)`, returning `401` if absent. Verifies the token with `verifyJwtToken(token)` and checks `verifiedPayload?.userId`, returning `401` if invalid/expired. Queries `User.findById(userId).select('-password')`; returns `401` if the user no longer exists and `403` if `user.active === false`. Populates `req.user` with sanitized user properties (`_id`, `id`, `name`, `username`, `email`, normalized `role`, `rawRole`, `department`, `employeeId`, `active`, `permissions`, `loginCount`, `lastLogin`, `lastLoginIp`) and calls `next()`. Catches unexpected errors, logs them, and returns `401`.

#### `optionalAuth(req, res, next)` — [L284-L317](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L284-L317)
- **Kind**: Async Express Middleware
- **Parameters / Props**: `req`, `res`, `next`
- **Returns / Output**: Always calls `next()`.
- **Detailed Behavior**: Extracts the token with `extractToken(req)`. If a token exists, attempts to verify it via `verifyJwtToken(token)` and loads `User.findById(userId).select('-password')`. If an active user is found (`user && user.active !== false`), attaches sanitized user fields (`_id`, `id`, `name`, `username`, `email`, normalized `role`, `rawRole`, `department`, `employeeId`, `active`, `permissions`) to `req.user`. Silently ignores any verification/DB errors and calls `next()`.

#### `requireRole(...allowedRoles)` — [L324-L367](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L324-L367)
- **Kind**: Middleware Factory Function (also used to export `requireSuperAdmin` at L369 and `requireAdmin` at L370)
- **Parameters / Props**: `...allowedRoles` (`string[]`)
- **Returns / Output**: Returns an async Express middleware function `(req, res, next)`.
- **Detailed Behavior**: Normalizes all `allowedRoles` upfront using `normalizeRole` and returns the inner RBAC middleware:
  - **Inner middleware `(req, res, next)` — [L327-L366](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/auth.js#L327-L366)**:
    - **Kind**: Async Express Middleware
    - **Parameters / Props**: `req`, `res`, `next`
    - **Returns / Output**: Calls `next()` if authorized, or responds with HTTP `401` / `403` JSON `{ success: false, message }`.
    - **Detailed Behavior**: Returns `401` if `req.user` is missing and `403` if `req.user.active === false`. Normalizes `req.user.role`; if not included in `normalizedAllowed`, attempts to record an `'UNAUTHORIZED_ACCESS'` (`'FAILED'`) entry in the `'Auth'` module via `recordAuditLog` (logging a warning if audit logging throws) and responds with HTTP `403`. Calls `next()` if authorized.

---

### `server/middleware/permissionMiddleware.js`

[permissionMiddleware.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js) manages cached role-permission lookups from the database, merges role defaults with per-user permission overrides, and provides the `checkPermission` Express middleware for module/action authorization.

#### `getCachedRolePermissions()` — [L10-L31](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js#L10-L31)
- **Kind**: Async Utility Function
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Object>` mapping role names to module permission maps.
- **Detailed Behavior**: Checks whether the module-level `rolePermissionsCache` is populated and younger than `CACHE_TTL_MS` (60,000 ms). On cache hit, returns `rolePermissionsCache`. On cache miss or expiration, queries `RolePermission.find()`, starts with a shallow copy of `DEFAULT_ROLE_PERMISSIONS`, and merges each DB document's `permissions` (calling `.toJSON()` if available). Updates `rolePermissionsCache` and `lastCacheUpdate` and returns the cache. If the DB query fails, logs a warning and returns `DEFAULT_ROLE_PERMISSIONS`.

#### `invalidatePermissionCache()` — [L33-L36](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js#L33-L36)
- **Kind**: Exported Utility Function
- **Parameters / Props**: None
- **Returns / Output**: `void`
- **Detailed Behavior**: Resets `rolePermissionsCache` to `null` and `lastCacheUpdate` to `0` so the next lookup refreshes permissions from the database.

#### `resolveUserPermissions(user)` — [L41-L77](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js#L41-L77)
- **Kind**: Async Utility Function
- **Parameters / Props**: `user` (`Object`)
- **Returns / Output**: `Promise<Object>` mapping each module in `SYSTEM_MODULES` to an array of permitted action strings.
- **Detailed Behavior**: Returns `{}` if `user` is falsy. Normalizes `user.role` via `normalizeRole`. If the canonical role is `'Super Admin'`, grants all `PERMISSION_ACTIONS` across every module in `SYSTEM_MODULES`. Otherwise fetches cached role permissions via `getCachedRolePermissions()`, clones the role's default permissions for each module in `SYSTEM_MODULES`, and applies any `user.permissions` overrides (handling Mongoose `.toJSON()`, `Map` instances, or plain objects whose values are arrays) by replacing the module's action array with a shallow copy.

#### `checkPermission(moduleName, requiredAction)` — [L83-L139](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js#L83-L139)
- **Kind**: Middleware Factory Function
- **Parameters / Props**: `moduleName` (`string`), `requiredAction` (`string`)
- **Returns / Output**: Returns an async Express middleware function `(req, res, next)`.
- **Detailed Behavior**: Creates and returns an Express middleware enforcing fine-grained module/action access control:
  - **Inner middleware `(req, res, next)` — [L84-L138](file:///D:/User%20Data/Desktop/asset-mgmt/server/middleware/permissionMiddleware.js#L84-L138)**:
    - **Kind**: Async Express Middleware
    - **Parameters / Props**: `req`, `res`, `next`
    - **Returns / Output**: Calls `next()` when authorized, or sends HTTP `401`, `403`, or `500` JSON `{ success: false, message }`.
    - **Detailed Behavior**: Returns `401` if `req.user` is missing and `403` if `req.user.active === false`. Normalizes `req.user.role` and immediately calls `next()` if `'Super Admin'`. Otherwise resolves effective permissions with `resolveUserPermissions(req.user)`, looks up `userPermissions[moduleName]`, and checks if it includes `requiredAction` or `'MANAGE'`. If unauthorized, logs an `'UNAUTHORIZED_ACCESS'` (`'FAILED'`) event to `recordAuditLog` and returns `403`. Catches unexpected errors, logs them, and returns `500`.

---

### `server/utils/assetTag.js`

[assetTag.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js) normalizes device types and departments into standardized short codes and generates sequential, collision-free asset tags in the `AST-<TYPE>-<DEPT>-<NNN>` format.

#### `normalizeLabel(value)` — [L95-L102](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js#L95-L102)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `value` (`unknown`)
- **Returns / Output**: `string` (normalized lowercase string).
- **Detailed Behavior**: Converts `value` to a string (defaulting falsy values to `''`), trims whitespace, lowercases it, normalizes spacing around parentheses (` (` and `)`), and collapses consecutive whitespace into single spaces.

#### `buildFallbackCode(label, fallback)` — [L104-L116](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js#L104-L116)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `label` (`unknown`), `fallback` (`string`)
- **Returns / Output**: `string` (short uppercase alphanumeric code).
- **Detailed Behavior**: Uppercases `label`, strips non-alphanumeric/non-whitespace characters, trims, and splits into non-empty words. Returns `fallback` if no words remain, the first 3 characters of the word if there is one word, or the initials (falling back to concatenated words if initials are shorter than 2 characters) truncated to 4 characters for multi-word labels.

#### `getAssetTypeCode(deviceType, category = '')` — [L121-L129](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js#L121-L129)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `deviceType` (`string`), `category` (`string`, default `''`)
- **Returns / Output**: `string` (uppercase device type code such as `'LAP'`, `'SRV'`, or `'AST'`).
- **Detailed Behavior**: Normalizes `deviceType` via `normalizeLabel` and returns its match from `ASSET_TYPE_CODE_MAP` if found. Otherwise normalizes `category` and checks `ASSET_TYPE_CODE_MAP`. If neither matches, generates a fallback code via `buildFallbackCode(deviceType || category, 'AST')`.

#### `getDepartmentCode(department)` — [L134-L139](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js#L134-L139)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `department` (`string`)
- **Returns / Output**: `string` (uppercase department code such as `'ADM'`, `'IT'`, or `'GEN'`).
- **Detailed Behavior**: Normalizes `department` with `normalizeLabel`. Returns `'GEN'` if empty, returns the mapped value from `DEPARTMENT_CODE_MAP` if present, or falls back to `buildFallbackCode(department, 'GEN')`.

#### `formatDepartmentAssetTag(deviceType, department, serialNumber, category = '')` — [L144-L149](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js#L144-L149)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `deviceType` (`string`), `department` (`string`), `serialNumber` (`number | string`), `category` (`string`, default `''`)
- **Returns / Output**: `string` formatted as `AST-<TYPE>-<DEPT>-<NNN>`.
- **Detailed Behavior**: Resolves `typeCode` via `getAssetTypeCode(deviceType, category)` and `deptCode` via `getDepartmentCode(department)`, clamps `Number(serialNumber) || 1` to at least `1`, zero-pads it to at least 3 digits, and returns `AST-${typeCode}-${deptCode}-${padded}`.

#### `generateNextDepartmentAssetTag({ deviceType, category, department, existingAssets, offset, usedTags })` — [L154-L190](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/assetTag.js#L154-L190)
- **Kind**: Exported Utility Function
- **Parameters / Props**: Destructured options object:
  - `deviceType` (default `'Laptop'`)
  - `category` (default `''`)
  - `department` (default `'General'`)
  - `existingAssets` (default `[]`)
  - `offset` (default `0`)
  - `usedTags` (`Set | null`, default `null`)
- **Returns / Output**: `string` (next non-colliding asset tag).
- **Detailed Behavior**: Computes `deptCode` via `getDepartmentCode(department)` and builds a case-insensitive regex matching `AST-<ANY>-<DEPT>-<NUM>`. Iterates over `existingAssets` to populate a `taken` `Set` (if `usedTags` was not supplied) with uppercased `assetNo` values, counts existing assets in the same department (`deptCount`), and tracks the highest numeric suffix (`maxSerial`) matching `tagPattern`. Starts at `candidateNum = Math.max(maxSerial, deptCount) + 1 + offset`, formats the tag via `formatDepartmentAssetTag`, and increments `candidateNum` while `taken` already contains the uppercased tag before returning the unique tag.

---

### `server/utils/auditService.js`

[auditService.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/auditService.js) implements centralized audit trail logging, including sensitive-field stripping, before/after field-level diff calculation, and persisting structured `AuditLog` entries with server timestamps and client IP/user context.

#### `sanitizeData(data)` — [L26-L46](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/auditService.js#L26-L46)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `data` (`unknown`)
- **Returns / Output**: `unknown` (primitive/Date returned unchanged, or sanitized shallow object copy).
- **Detailed Behavior**: Returns `data` as-is if falsy, non-object, or a `Date` instance. Converts Mongoose documents to plain objects via `data.toObject()` if present (otherwise shallow-copies `{ ...data }`). Iterates through entries, omitting any key in `SENSITIVE_FIELDS` (`password`, `token`, `jwt`, `vncPassword`, `windowsKey`, `officeKey`, `loginPassword`, `secret`, `authorization`, `creditCard`, `apiKey`) or `IGNORE_FIELDS` (`_id`, `__v`, `createdAt`, `updatedAt`, `sn`) as well as `undefined` values, and returns the resulting object.

#### `calculateDiff(before, after)` — [L52-L86](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/auditService.js#L52-L86)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `before` (`Object | null`), `after` (`Object | null`)
- **Returns / Output**: `{ oldValues: Object | null, newValues: Object | null, changedFields: Array<{ field: string, oldValue: any, newValue: any }> }`
- **Detailed Behavior**: Sanitizes `before` and `after` using `sanitizeData` (defaulting to `{}`). Collects the union of all keys across both objects and compares each key's value by converting `Date` instances with `.toISOString()` and other values with `JSON.stringify()`. When serialized values differ, records the old and new values (preserving `undefined` omission in `oldValues`/`newValues` and normalizing `undefined` to `null` inside `changedFields`). Returns `null` for `oldValues` or `newValues` when empty, and `[]` for `changedFields` when no differences exist.

#### `recordAuditLog({ req, action, module, recordId, recordIdentifier, oldValues, newValues, changedFields, status, details, description, errorDetails, userOverride, session, correlationId })` — [L92-L211](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/auditService.js#L92-L211)
- **Kind**: Async Exported Service Function
- **Parameters / Props**: Destructured options object:
  - `req` (default `null`)
  - `action` (`string`)
  - `module` (default `'Assets'`)
  - `recordId` (default `null`)
  - `recordIdentifier` (default `null`)
  - `oldValues` (default `null`)
  - `newValues` (default `null`)
  - `changedFields` (default `null`)
  - `status` (default `'SUCCESS'`)
  - `details` (default `null`)
  - `description` (default `null`)
  - `errorDetails` (default `null`)
  - `userOverride` (default `null`)
  - `session` (default `null`)
  - `correlationId` (default `null`)
- **Returns / Output**: `Promise<Object | null>` (created `AuditLog` document, or `null` if persistence fails).
- **Detailed Behavior**:
  1. Resolves actor identity (`userId`, `username`, `userFullName`, `userRole`) from `userOverride` first, then `req.user`, falling back to `'System'` / `'Admin'`.
  2. Resolves `ipAddress` using `getClientIp(req)`, `userAgent` from `req.headers['user-agent']` (default `'Unknown'` or `'Server Internal'`), `apiEndpoint` (`req.originalUrl || req.baseUrl || req.url`), and `httpMethod`.
  3. Determines `activeCorrelationId` from `correlationId`, `req.headers['x-correlation-id']`, `req.id`, or generates a random `REQ-<timestamp>-<hex>` ID.
  4. Computes field-level diff with `calculateDiff(oldValues, newValues)` if both `oldValues` and `newValues` are truthy and `!oldValues.__isCalculatedDiff`; otherwise sanitizes `oldValues` and `newValues` individually with `sanitizeData`.
  5. Builds `logDoc` with a generated `auditId` (`AUD-<timestamp>-<HEX>`), UTC `timestamp = new Date()`, fallback `actionDesc`, and backward-compatible fields (`role`, `details`, `user`, `assetTag`).
  6. Persists via `AuditLog.create([logDoc], session ? { session } : {})` and returns `createdLog[0] || createdLog`. Catches any errors, logs them via `console.error`, and returns `null`.

---

### `server/utils/clientIp.js`

[clientIp.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/clientIp.js) normalizes raw IPv4/IPv6 addresses and extracts the originating client IP address from Express request objects while respecting the `trust proxy` setting.

#### `normalizeIp(rawIp)` — [L6-L35](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/clientIp.js#L6-L35)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `rawIp` (`string`)
- **Returns / Output**: `string` (normalized IPv4/IPv6 string or `'unknown'`).
- **Detailed Behavior**: Returns `'unknown'` if `rawIp` is falsy or not a string. Trims whitespace, strips a trailing `:port` if the string matches `IPv4:port`, strips a leading `::ffff:` IPv4-mapped IPv6 prefix, and converts `::1` or `::` to `'127.0.0.1'`. Validates the result against IPv4 or IPv6 regexes and returns `ip` if valid, otherwise `'unknown'`.

#### `getClientIp(req)` — [L37-L66](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/clientIp.js#L37-L66)
- **Kind**: Exported Utility Function (also default export)
- **Parameters / Props**: `req` (Express `Request`)
- **Returns / Output**: `string` (normalized client IP address or `'unknown'`).
- **Detailed Behavior**: Returns `'unknown'` if `req` is falsy. First normalizes `req.ip` and returns it if not `'unknown'`. Next, only if `req.app?.get('trust proxy')` is truthy, inspects `req.headers['x-forwarded-for']`, takes the first comma-separated IP, normalizes it, and returns it if valid. Finally falls back to `req.socket?.remoteAddress || req.connection?.remoteAddress`, returning the normalized IP or `'unknown'`.

---

### `server/utils/mailer.js`

[mailer.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js) manages encrypted SMTP configuration storage in `MasterSetting` with environment variable fallback, Nodemailer transporter creation, SMTP connection testing, and password-reset OTP email delivery.

#### `getEncryptionKey()` — [L8-L10](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L8-L10)
- **Kind**: Internal Helper Function
- **Parameters / Props**: None
- **Returns / Output**: `Buffer` (32-byte SHA-256 digest derived from `JWT_SECRET`).
- **Detailed Behavior**: Calls `getJwtSecret()` and hashes it with SHA-256 to derive a 256-bit key for AES-256-GCM encryption/decryption of stored SMTP passwords.

#### `encryptSecret(plainText)` — [L12-L19](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L12-L19)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `plainText` (`string`)
- **Returns / Output**: `string` (empty string if falsy, or `<ivHex>:<authTagHex>:<cipherHex>`).
- **Detailed Behavior**: Returns `''` if `plainText` is falsy. Generates a random 12-byte IV, encrypts `String(plainText)` using `aes-256-gcm` with `getEncryptionKey()`, retrieves the GCM authentication tag, and returns the hex-encoded IV, tag, and ciphertext joined by colons.

#### `decryptSecret(payload)` — [L21-L41](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L21-L41)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `payload` (`string`)
- **Returns / Output**: `string` (decrypted plaintext or `''` on invalid input/decryption failure).
- **Detailed Behavior**: Validates `payload` is a string splitting into 3 colon-separated parts (`ivHex`, `tagHex`, `dataHex`). Initializes an `aes-256-gcm` decipher with `getEncryptionKey()` and the decoded IV, sets the auth tag, decrypts the ciphertext into UTF-8, and returns `''` in a `catch` block if authentication or parsing fails.

#### `readEnvSmtpConfig()` — [L43-L53](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L43-L53)
- **Kind**: Internal Helper Function
- **Parameters / Props**: None
- **Returns / Output**: `{ host, port, secure, user, pass, from, enabled, source }`
- **Detailed Behavior**: Reads `SMTP_HOST`, `SMTP_PORT` (default `587`), `SMTP_SECURE` (`true` if `'true'` or port is `465`), `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` (defaulting to `SMTP_USER`) from `process.env`. Sets `enabled` to `Boolean(host && user && pass)` and `source` to `'env'` or `'none'`.

#### `getSmtpConfig()` — [L58-L80](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L58-L80)
- **Kind**: Async Exported Utility Function
- **Parameters / Props**: None
- **Returns / Output**: `Promise<{ host, port, secure, user, pass, from, enabled, source }>`
- **Detailed Behavior**: Queries `MasterSetting.findOne({ key: 'smtp_config' })`. If `doc?.categories` is a non-array object with a `host`, parses `port` (default `587`), decrypts `passEncrypted` via `decryptSecret`, and returns the configuration with `source: 'database'`. If not found or if the DB read fails, falls back to `readEnvSmtpConfig()`.

#### `getPublicSmtpConfig()` — [L85-L98](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L85-L98)
- **Kind**: Async Exported Utility Function
- **Parameters / Props**: None
- **Returns / Output**: `Promise<{ host, port, secure, user, hasPassword, from, enabled, configured, source }>`
- **Detailed Behavior**: Calls `getSmtpConfig()` and returns a sanitized copy safe for the admin UI, replacing the raw `pass` with `hasPassword: Boolean(cfg.pass)` and computing `configured: Boolean(cfg.enabled && cfg.host && cfg.user && cfg.pass)`.

#### `saveSmtpConfig({ host, port, secure, user, pass, from, enabled })` — [L103-L131](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L103-L131)
- **Kind**: Async Exported Utility Function
- **Parameters / Props**: Destructured object `{ host, port, secure, user, pass, from, enabled = true }`
- **Returns / Output**: `Promise<Object>` (result of `getPublicSmtpConfig()`).
- **Detailed Behavior**: Loads the current config via `getSmtpConfig()`. Trims `host`, `user`, and `from` (defaulting to `user`), parses `port` (default `587`), and retains the existing DB password if `pass` is omitted or equal to the masked placeholder `'••••••••'`. Encrypts the resolved password with `encryptSecret`, builds `storedPayload` with an `updatedAt` ISO timestamp, upserts `MasterSetting` for `key: 'smtp_config'` via `findOneAndUpdate`, and returns `getPublicSmtpConfig()`.

#### `createTransporter(cfg)` — [L133-L154](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L133-L154)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `cfg` (`Object` with `host`, `port`, `secure`, `user`, `pass`)
- **Returns / Output**: Nodemailer `Transporter` instance.
- **Detailed Behavior**: Checks that `cfg.host`, `cfg.user`, and `cfg.pass` are all present; if not, throws an `Error` with `err.code = 'SMTP_NOT_CONFIGURED'`. Otherwise calls `nodemailer.createTransport` with SMTP host, port (default `587`), `secure`, `auth`, and timeouts (`connectionTimeout: 15000`, `greetingTimeout: 10000`, `socketTimeout: 20000`).

#### `verifyAndTestSmtp({ overrideConfig, testEmail } = {})` — [L159-L204](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L159-L204)
- **Kind**: Async Exported Service Function
- **Parameters / Props**: Optional destructured object `{ overrideConfig = null, testEmail = '' }`
- **Returns / Output**: `Promise<{ verified: true, testSentTo: string | null }>`
- **Detailed Behavior**: Loads saved config via `getSmtpConfig()` and, if `overrideConfig` is provided, merges overridden fields (preserving `saved.pass` if `overrideConfig.pass` is omitted or `'••••••••'`). Creates a transporter via `createTransporter(cfg)` and awaits `transporter.verify()`. If `testEmail` is non-empty after trimming, sends a test email (`Vitromed ITAM — SMTP Configuration Test`) with plain text and HTML bodies. Returns `{ verified: true, testSentTo }`.

#### `sendPasswordResetOtpEmail({ to, name, otp, expiresMinutes })` — [L209-L242](file:///D:/User%20Data/Desktop/asset-mgmt/server/utils/mailer.js#L209-L242)
- **Kind**: Async Exported Service Function
- **Parameters / Props**: Destructured object `{ to, name, otp, expiresMinutes = 10 }`
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**: Loads active SMTP config via `getSmtpConfig()`. Throws an `Error` with `err.code = 'SMTP_NOT_CONFIGURED'` if `cfg.enabled` is false. Creates a Nodemailer transporter via `createTransporter(cfg)` and sends an email to `to` with subject `'Password Reset OTP — Vitromed IT Asset Management'` containing both plain-text and styled HTML versions of the OTP and its expiration window (`expiresMinutes`, defaulting `name` to `'User'`).

---

### `server/models/Asset.js`
[Asset.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Asset.js) — Defines the `Asset` domain model using `createPrismaModel` with default asset metadata, extra-field support (`supportsExtraFields: true`), and financial/maintenance defaults, and re-exports all other domain models for backward compatibility.

No executable functions; exports constants/configuration/re-exports:
- `Asset` (named & default export): Prisma-backed model wrapper for the `asset` delegate with `supportsExtraFields: true` and default field values (`plant`, `userStatus`, `userName`, `department`, `floorCabin`, `deviceType`, `pcGroup`, `warrantyDetails`, `category`, `specifications`, `peripheralsList`, `status`, `workingCondition`, `receiptAcknowledged`, `acknowledgementNotes`, `purchasePrice`, `currentValue`, `lastMaintenanceCost`, `lastMaintenanceIsOutside`, `lastMaintenancePoNumber`, `history`).
- Re-exported domain models: `User`, `Department`, `Location`, `Employee`, `Vendor`, `Software`, `NetworkDevice`, `Maintenance`, `AuditLog`, `Notification`, `PurchaseOrder`, `Invoice`, `MasterSetting`, `Inward`, `Transfer`.

---

### `server/models/AuditLog.js`
[AuditLog.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/AuditLog.js) — Defines the `AuditLog` model for recording system audit trail events with default metadata and a `preSave` normalization/ID-generation hook.

#### `preSave(doc)` — [L13-L35](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/AuditLog.js#L13-L35)
- **Kind**: Async Model Lifecycle Hook (`preSave` arrow function)
- **Parameters / Props**: `doc` (the `AuditLog` document instance being saved)
- **Returns / Output**: `Promise<void>` (mutates `doc` in place)
- **Detailed Behavior**:
  1. Generates `doc.auditId` in the format `AUD-<timestamp>-<8-char-uppercase-hex>` using `crypto.randomBytes(4)` if `doc.auditId` is falsy.
  2. Synchronizes role aliases between `doc.userRole` and `doc.role` when one is set and the other is missing.
  3. Synchronizes user identity aliases across `doc.user` and `doc.username`, falling back to `'System'` if neither is provided.
  4. Sets `doc.userFullName` to `doc.username` if `doc.userFullName` is missing and `doc.username` is present.
  5. Synchronizes description aliases between `doc.description` and `doc.details` when one is missing.
  6. Synchronizes identifier aliases between `doc.recordIdentifier` and `doc.assetTag` when one is missing.
  7. Sets `doc.timestamp` to `new Date()` if not already set.

---

### `server/models/Department.js`
[Department.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Department.js) — Defines the `Department` model wrapped around the `department` Prisma delegate with default `manager` and `location` values.

No executable functions; exports constants/configuration/re-exports:
- `Department` (named & default export): Prisma-backed model wrapper for the `department` delegate with defaults (`manager: 'Head of Department'`, `location: 'Vitromed'`).

---

### `server/models/Employee.js`
[Employee.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Employee.js) — Defines the `Employee` model wrapped around the `employee` Prisma delegate with default organizational and asset-count fields.

No executable functions; exports constants/configuration/re-exports:
- `Employee` (named & default export): Prisma-backed model wrapper for the `employee` delegate with defaults (`sapId`, `designation`, `plant`, `location`, `status`, `allocatedAssetsCount`).

---

### `server/models/index.js`
[index.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/index.js) — Barrel module that aggregates and re-exports all domain models and RBAC permission constants from `server/models/`.

No executable functions; exports constants/configuration/re-exports:
- `Asset`, `User`, `Department`, `Location`, `Employee`, `Vendor`, `Software`, `NetworkDevice`, `Maintenance`, `AuditLog`, `Notification`, `PurchaseOrder`, `Invoice`, `MasterSetting`, `Inward`, `Transfer`, `RolePermission`, `DEFAULT_ROLE_PERMISSIONS`, `SYSTEM_MODULES`, `PERMISSION_ACTIONS`.

---

### `server/models/Inward.js`
[Inward.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Inward.js) — Defines the `Inward` model for inward asset receipts, including default accessory checklists, verification/document structures, and population mapping for `createdAssets`.

No executable functions; exports constants/configuration/re-exports:
- `Inward` (named & default export): Prisma-backed model wrapper for the `inward` delegate with default fields (`invoiceNumber`, `purchaseOrderNumber`, `poNumber`, `receivedAt`, `category`, `deviceType`, `quantity`, `manufacturer`, `model`, `specifications`, `accessories`, `attachments`, `documents`, `notes`, `remarks`, `status`, `verificationDetails`, `createdAssets`, `items`, `createdBy`) and `populateMap` (`createdAssets` -> `asset` array).

---

### `server/models/Location.js`
[Location.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Location.js) — Defines the `Location` model wrapped around the `location` Prisma delegate with default building, floor, and room values.

No executable functions; exports constants/configuration/re-exports:
- `Location` (named & default export): Prisma-backed model wrapper for the `location` delegate with defaults (`building: 'Tower A'`, `floor: '1st Floor'`, `room: 'Room 101'`).

---

### `server/models/Maintenance.js`
[Maintenance.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Maintenance.js) — Defines the `Maintenance` model for tracking asset repair/service tickets, diagnostics, QC results, and `assetId` population mapping.

No executable functions; exports constants/configuration/re-exports:
- `Maintenance` (named & default export): Prisma-backed model wrapper for the `maintenance` delegate with defaults (`reportedBy`, `issueCategory`, `priority`, `status`, `diagnosis`, `rootCause`, `recommendedAction`, `diagnosedBy`, `repairType`, `isOutsideRepair`, `poNumber`, `vendor`, `serviceVendor`, `warrantyStatus`, `partsReplaced`, `serviceNotes`, `repairCost`, `cost`, `qcResult`, `qcNotes`, `qcBy`, `finalDisposition`, `attachments`, `technician`, `resolution`, `history`, `createdBy`, `updatedBy`) and `populateMap` (`assetId` -> single `asset`).

---

### `server/models/MasterSetting.js`
[MasterSetting.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/MasterSetting.js) — Defines the `MasterSetting` model for storing system-wide master lookup lists (categories, plants, departments, locations, vendors, statuses, and roles).

No executable functions; exports constants/configuration/re-exports:
- `MasterSetting` (named & default export): Prisma-backed model wrapper for the `masterSetting` delegate with empty array defaults for `categories`, `plants`, `departments`, `locations`, `vendors`, `statuses`, and `roles`.

---

### `server/models/NetworkDevice.js`
[NetworkDevice.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/NetworkDevice.js) — Defines the `NetworkDevice` model for IT network infrastructure inventory with default hardware, rack, and status attributes.

No executable functions; exports constants/configuration/re-exports:
- `NetworkDevice` (named & default export): Prisma-backed model wrapper for the `networkDevice` delegate with defaults (`deviceType`, `vendor`, `model`, `firmwareVersion`, `location`, `rack`, `uPosition`, `status`).

---

### `server/models/Notification.js`
[Notification.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Notification.js) — Defines the `Notification` model wrapped around the `notification` Prisma delegate with default `type` and `read` state.

No executable functions; exports constants/configuration/re-exports:
- `Notification` (named & default export): Prisma-backed model wrapper for the `notification` delegate with defaults (`type: 'alert'`, `read: false`).

---

### `server/models/Procurement.js`
[Procurement.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Procurement.js) — Defines the `PurchaseOrder` and `Invoice` domain models for procurement workflows.

No executable functions; exports constants/configuration/re-exports:
- `PurchaseOrder` (named export): Prisma-backed model wrapper for the `purchaseOrder` delegate with defaults (`status: 'Ordered'`, `totalAmount: 0`, `currency: 'INR'`, `items: []`).
- `Invoice` (named export): Prisma-backed model wrapper for the `invoice` delegate with defaults (`amount: 0`, `taxAmount: 0`, `paymentStatus: 'Paid'`).

---

### `server/models/RolePermission.js`
[RolePermission.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/RolePermission.js) — Defines system module names, permission action constants, default role-permission matrices (`Super Admin`, `Admin`, `User`), and the `RolePermission` Prisma model.

#### `SYSTEM_MODULES.reduce((acc, mod) => ...)` — [L38-L41](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/RolePermission.js#L38-L41)
- **Kind**: Inline Array Reducer Callback (Module Initialization Helper)
- **Parameters / Props**: `acc` (accumulator object mapping module names to action arrays), `mod` (module name string from `SYSTEM_MODULES`)
- **Returns / Output**: `Record<string, string[]>` — the updated accumulator object with every module assigned a copy of `PERMISSION_ACTIONS`.
- **Detailed Behavior**:
  1. Iterates through each module name `mod` in `SYSTEM_MODULES`.
  2. Assigns `acc[mod] = [...PERMISSION_ACTIONS]` so the `'Super Admin'` role receives every permission action on every module by default.
  3. Returns `acc` to construct `DEFAULT_ROLE_PERMISSIONS['Super Admin']`.

Also exports:
- `SYSTEM_MODULES`: Array of 20 module name strings.
- `PERMISSION_ACTIONS`: Array of 8 action strings (`VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT`, `IMPORT`, `APPROVE`, `MANAGE`).
- `DEFAULT_ROLE_PERMISSIONS`: Default permission map for `'Super Admin'`, `'Admin'`, and `'User'`.
- `RolePermission` (named & default export): Prisma-backed model wrapper for the `rolePermission` delegate with `defaults: { permissions: {} }`.

---

### `server/models/Software.js`
[Software.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Software.js) — Defines the `Software` model for tracking software titles, license types, seat counts, and licensing costs.

No executable functions; exports constants/configuration/re-exports:
- `Software` (named & default export): Prisma-backed model wrapper for the `software` delegate with defaults (`version`, `vendor`, `licenseType`, `licenseCount`, `usedLicenses`, `cost`).

---

### `server/models/Transfer.js`
[Transfer.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Transfer.js) — Defines the `Transfer` model for tracking asset transfer requests, approval/handover/acknowledgement/cancellation metadata, and transfer history.

No executable functions; exports constants/configuration/re-exports:
- `Transfer` (named & default export): Prisma-backed model wrapper for the `transfer` delegate with defaults (`reason`, `destinationLocation`, `remarks`, `assetCondition`, `accessoriesTransferred`, `accessoryNotes`, `status`, `approvedBy`, `handedOverBy`, `acknowledgedBy`, `acknowledgementNotes`, `cancelledBy`, `cancellationReason`, `history`, `createdBy`, `updatedBy`).

---

### `server/models/User.js`
[User.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/User.js) — Defines the `User` model with default account settings, email/username normalization and bcrypt password hashing on save, password verification with legacy plain-text upgrade, and role canonicalization.

#### `preSave(doc)` — [L14-L30](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/User.js#L14-L30)
- **Kind**: Async Model Lifecycle Hook (`preSave` arrow function)
- **Parameters / Props**: `doc` (the `User` document instance being saved)
- **Returns / Output**: `Promise<void>` (mutates `doc` in place)
- **Detailed Behavior**:
  1. If `doc.email` is truthy, converts it to a lowercase, trimmed string.
  2. If `doc.username` is missing and `doc.email` is present, derives `doc.username` from the local part of `doc.email` (before `@`), lowercased and trimmed; otherwise, if `doc.username` is present, lowercases and trims it.
  3. Checks `doc.isModified('password') && doc.password`. If the password does not already start with `$2a$` or `$2b$`, generates a salt (`bcrypt.genSalt(10)`) and hashes `doc.password` with `bcrypt.hash`.

#### `comparePassword(candidatePassword)` — [L32-L45](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/User.js#L32-L45)
- **Kind**: Async Instance Method
- **Parameters / Props**: `candidatePassword` (string — plaintext password to verify)
- **Returns / Output**: `Promise<boolean>` (`true` if the password matches, `false` otherwise)
- **Detailed Behavior**:
  1. Returns `false` immediately if `candidatePassword` or `this.password` is falsy.
  2. Checks if `this.password` is a bcrypt hash (`$2a$` or `$2b$` prefix). If so, delegates verification to `bcrypt.compare(candidatePassword, this.password)` and returns the result.
  3. Otherwise, treats `this.password` as a legacy unhashed password and compares directly (`this.password === candidatePassword`).
  4. If the legacy password matches, assigns `this.password = candidatePassword` and calls `await this.save()` (which triggers `preSave` to transparently upgrade and hash the stored password with bcrypt), then returns `isMatch`.

#### `getCanonicalRole()` — [L46-L51](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/User.js#L46-L51)
- **Kind**: Instance Method
- **Parameters / Props**: None
- **Returns / Output**: `'Super Admin' | 'Admin' | 'User'`
- **Detailed Behavior**:
  1. Trims `this.role` (defaulting to `''` if falsy).
  2. Returns `'Super Admin'` when the trimmed role is `'Super Admin'`.
  3. Returns `'Admin'` when the trimmed role is `'Admin'` or `'IT Admin'`.
  4. Returns `'User'` for all other values.

---

### `server/models/Vendor.js`
[Vendor.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/models/Vendor.js) — Defines the `Vendor` model wrapped around the `vendor` Prisma delegate with a default vendor category.

No executable functions; exports constants/configuration/re-exports:
- `Vendor` (named & default export): Prisma-backed model wrapper for the `vendor` delegate with `defaults: { category: 'Hardware & IT Equipment' }`.

---

### `server/controllers/index.js`
[index.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/index.js)

Barrel module that re-exports all domain controller functions across the server for backward compatibility and centralized imports.

No executable functions; exports constants/configuration/re-exports:
- Re-exports all named exports (`export *`) from:
  - `./assetInventoryController.js`
  - `./employeeController.js`
  - `./orgController.js`
  - `./softwareController.js`
  - `./maintenanceController.js`
  - `./inwardController.js`
  - `./transferController.js`
  - `./systemController.js`
  - `./permissionController.js`

---

### `server/controllers/assetInventoryController.js`
[assetInventoryController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js)

Core controller module managing IT asset inventory CRUD, lifecycle operations (assignment, return, transfer, maintenance return, retirement, multi-asset allocation, receipt acknowledgement), spreadsheet normalization/bulk import, CSV export, warranty/inventory statistics, and custodian matching helpers.

#### `isNAOrDummy(val)` — [L28-L36](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L28-L36)
- **Kind**: Utility Function (Exported)
- **Parameters / Props**: `val` (any)
- **Returns / Output**: `boolean` (`true` if the value is empty, non-string, or represents a placeholder/dummy string; otherwise `false`).
- **Detailed Behavior**:
  1. Returns `true` if `val` is falsy or not of type `'string'`.
  2. Trims and lowercases `val` into `s`; returns `true` if `s` is empty.
  3. Checks exact membership in `['-', '--', '---', 'nil', 'null', 'none', 'unknown', 'not applicable', 'not available', 'assembled']`; returns `true` if matched.
  4. Strips all non-alphanumeric characters into `clean` and checks membership in `['na', 'none', 'nil', 'null', 'notapplicable', 'notavailable', 'unknown', 'assembled']`; returns `true` if matched, otherwise `false`.

#### `sanitizeAssetCategoryFields(assetData)` — [L38-L126](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L38-L126)
- **Kind**: Utility Function (Exported)
- **Parameters / Props**: `assetData` (object)
- **Returns / Output**: The mutated `assetData` object with irrelevant category-specific software/hardware/accessory fields cleared.
- **Detailed Behavior**:
  1. Inspects `(assetData.deviceType || assetData.category || '').toLowerCase()` to classify the device into one of five mutually exclusive groups:
     - `isPower`: matches `ups`, `inverter`, `power`, `battery`, `pdu`, `stabilizer`, `servo`, `biometric`.
     - `isNetwork`: matches `switch`, `router`, `firewall`, `access point`, `network`.
     - `isPrinter`: matches `printer`, `scanner`, `copier`, `mfp`.
     - `isDisplay`: matches `monitor`, `display`, `screen`, `projector`.
     - `isCctv`: matches `cctv`, `camera`, `nvr`, `dvr`, `surveillance`.
  2. For `isPower`: clears `ramSize`, `osVersion`, `windowsType`, `windowsKey`, `officeSoftware`, `officeKey`, `mailSoftware`, `loginUserName`, `loginPassword`, `antivirus` to `''`, and filters comma-separated `accessories` to remove items matching `/laptop bag|bag|mouse|k\/b|keyboard|headphone|headset/i`.
  3. For `isNetwork`: clears `ramSize`, `windowsType`, `windowsKey`, `officeSoftware`, `officeKey`, `mailSoftware` to `''`, and filters `accessories` against `/laptop bag|bag|mouse|headphone/i`.
  4. For `isPrinter` or `isDisplay`: clears `ramSize`, `osVersion`, `windowsType`, `windowsKey`, `officeSoftware`, `officeKey` to `''`, and filters `accessories` against `/laptop bag|bag|mouse|headphone/i`.
  5. For `isCctv`: clears `ramSize`, `windowsType`, `windowsKey`, `officeSoftware`, `officeKey`, `mailSoftware`, `loginUserName`, `loginPassword`, `antivirus` to `''`, and filters `accessories` against `/laptop bag|bag|mouse|k\/b|keyboard|headphone|headset/i`.
  6. Returns `assetData`.

#### `getAssets(req, res)` — [L130-L258](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L130-L258)
- **Kind**: Async Express Controller (`GET /api/assets`)
- **Parameters / Props**: `req` (Express request with query params `search`, `status`, `plant`, `category`, `deviceType`, `department`, `vendor`, `page`, `limit`, and optional `req.user`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `503` if database is disconnected (`{ success: false, message, data: [] }`).
  - `200` with `{ success: true, count, data: assets, pagination }`.
  - `500` on unhandled errors (`{ success: false, message }`).
- **Detailed Behavior**:
  1. Best-effort auto-heal (wrapped in `try/catch {}`): queries `Asset.find` for records whose `sr` matches dummy values (`'N/A'`, `'N\\A'`, `'NA'`, `'None'`, `'-'`, `''`, or `/^n[/\\._-]?a$/i`) and updates each via `Asset.findByIdAndUpdate` to `SR-${d.assetNo}` or `SR-AST-${d._id.toString().slice(-6)}`.
  2. Checks `isDBConnected()`; returns `503` if false.
  3. Applies RBAC scoping if `req.user` has `normalizeRole(req.user.role) === 'User'`: restricts `query` via `$and: [{ $or: userConditions }]` matching `mailId` (case-insensitive regex on `req.user.email`), `userName` (case-insensitive regex on `req.user.name`), or `empCode` (`req.user.employeeId`), falling back to `query.userName = req.user.name || 'Unassigned'`.
  4. Applies case-insensitive regex `$or` filter if `search` is provided across `assetNo`, `sr`, `make`, `model`, `userName`, `empCode`, `mailId`, `hostName`, `ipAddress`, `department`, and `plant`.
  5. Applies exact filters for `status`, `plant`, `category`, `deviceType`, `department`, and `vendor` (mapped to `query.vendorName`) whenever provided and not `'All'`.
  6. Parses `page` and `limit`; counts matching docs (`Asset.countDocuments(query)`), queries `Asset.find(query).sort({ sn: 1, createdAt: -1 })`, applies `.skip((page - 1) * limit).limit(limit)` if paginated, converts each doc with `.toObject()` and passes it through `sanitizeAssetCategoryFields`.
  7. Returns `200` with asset list and pagination metadata (`page`, `limit`, `total`, `totalPages`, `hasMore`).

#### `getAssetById(req, res)` — [L262-L288](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L262-L288)
- **Kind**: Async Express Controller (`GET /api/assets/:id`)
- **Parameters / Props**: `req` (Express request with `req.params.id` and optional `req.user`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `403` if a `'User'` role caller does not own the asset.
  - `200` with `{ success: true, data: asset }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Fetches asset with `Asset.findById(req.params.id)`; returns `404` if missing.
  2. Sanitizes fields with `sanitizeAssetCategoryFields(rawAsset.toObject())`.
  3. If `req.user` has normalized role `'User'`, verifies ownership by checking case-insensitive `mailId` vs `req.user.email`, case-insensitive `userName` vs `req.user.name`, or `empCode === req.user.employeeId`; returns `403` if none match.
  4. Responds `200` with the sanitized asset.

#### `createAsset(req, res)` — [L292-L358](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L292-L358)
- **Kind**: Async Express Controller (`POST /api/assets`)
- **Parameters / Props**: `req` (Express request with asset fields in `req.body`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `201` with `{ success: true, data: asset, message: 'Asset created successfully' }`.
  - `400` on validation/creation error.
- **Detailed Behavior**:
  1. Sanitizes `{ ...req.body }` via `sanitizeAssetCategoryFields`.
  2. Auto-increments `sn` from the highest existing `Asset.findOne().sort({ sn: -1 })` if `sn` is not provided.
  3. If `assetNo` is missing or `isNAOrDummy(assetNo)`, fetches existing `{ assetNo, department }` records and generates a department tag using `generateNextDepartmentAssetTag`.
  4. If `isNAOrDummy(assetData.sr)`, generates fallback `sr` using cleaned `plant` (`SR-<PLANT>-<assetNo>` or `SR-<PLANT>-<6-digit timestamp>`).
  5. Normalizes dummy `userName` to `'Unassigned'` (and defaults `status` to `'Available'` if `req.body.status` was omitted) and dummy `empCode` to `''`.
  6. Initializes `assetData.history` with a `'Created'` entry by `req.user?.name || req.body.actorName || 'IT Admin'` if empty.
  7. Persists via `Asset.create(assetData)`, records a `CREATE` audit log (`module: 'Assets'`, ignoring audit failures), and returns `201`.

#### `updateAsset(req, res)` — [L362-L391](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L362-L391)
- **Kind**: Async Express Controller (`PUT /api/assets/:id`)
- **Parameters / Props**: `req` (Express request with `req.params.id` and update payload in `req.body`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `200` with `{ success: true, data: updated, message: 'Asset updated successfully' }`.
  - `400` on error.
- **Detailed Behavior**:
  1. Finds existing asset by `req.params.id`; returns `404` if absent.
  2. Captures `oldState = asset.toObject()`, sanitizes `{ ...req.body }` via `sanitizeAssetCategoryFields`, and updates via `Asset.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true })`.
  3. Computes change diff using `calculateDiff(oldState, updated.toObject())` and logs an `UPDATE` audit entry (swallowing audit errors).
  4. Returns `200` with the updated asset.

#### `deleteAsset(req, res)` — [L395-L418](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L395-L418)
- **Kind**: Async Express Controller (`DELETE /api/assets/:id`)
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `200` with `{ success: true, message: 'Asset deleted successfully' }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Deletes the asset with `Asset.findByIdAndDelete(req.params.id)`; returns `404` if not found.
  2. Best-effort records a `DELETE` audit log with `sanitizeData(asset)`.
  3. Returns `200` confirmation.

#### `assignAsset(req, res)` — [L422-L478](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L422-L478)
- **Kind**: Async Express Controller (`POST /api/assets/:id/assign`)
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ userName, empCode, mailId, department, plant, assignedDate, expectedReturnDate, remarks, actorName }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `200` with `{ success: true, data: asset, message }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Looks up `Asset.findById(req.params.id)`; returns `404` if missing.
  2. Snapshots `oldState` (`status`, `userName`, `empCode`, `mailId`, `department`).
  3. Updates `status` to `'Assigned'`, overwrites custodian/location fields when provided, sets `assignedDate` (defaulting to `new Date()`) and `expectedReturnDate` (or `null`), and optionally sets `remarks`.
  4. Prepends an `'Assigned'` entry to `asset.history`, calls `asset.save()`, records an `ALLOCATE` audit log, and returns `200`.

#### `returnAsset(req, res)` — [L482-L524](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L482-L524)
- **Kind**: Async Express Controller (`POST /api/assets/:id/return`)
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ returnDate, returnCondition, remarks, actorName }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `200` with `{ success: true, data: asset, message: 'Asset returned to available inventory' }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Finds asset by `req.params.id`; returns `404` if missing.
  2. Resets `status` to `'Available'`, `userName` to `'Unassigned'`, `empCode` and `mailId` to `''`, `assignedDate` and `expectedReturnDate` to `null`, updates `workingCondition` (`returnCondition || asset.workingCondition || 'Good'`), and optionally updates `remarks`.
  3. Unshifts a `'Returned'` history entry, saves the asset, records a `RETURN` audit log, and responds `200`.

#### `transferAsset(req, res)` — [L528-L571](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L528-L571)
- **Kind**: Async Express Controller (`POST /api/assets/:id/transfer`)
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ newUserName, newEmpCode, newMailId, newDepartment, newPlant, remarks, actorName }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `200` with `{ success: true, data: asset, message }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Looks up `Asset.findById(req.params.id)`; returns `404` if missing.
  2. Captures `oldUser` and `oldDept`, then updates `userName`, `empCode`, `mailId`, `department`, `plant`, sets `status = 'Assigned'`, `assignedDate = new Date()`, and optionally `remarks`.
  3. Prepends a `'Transferred'` history item, saves the asset, records a `TRANSFER` audit log, and returns `200`.

#### `returnFromMaintenance(req, res)` — [L575-L695](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L575-L695)
- **Kind**: Async Express Controller (`POST /api/assets/:id/maintenance-return`)
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ maintenanceEndDate, lastMaintenanceCost, lastMaintenanceResolution, serviceVendor, actorName, isOutsideRepair, poNumber, poAttachment }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `400` if `isOutsideRepair` is truthy and `poNumber` or `poAttachment.fileUrl` is missing.
  - `200` with `{ success: true, data: asset, message: 'Asset returned from maintenance successfully' }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Fetches asset by ID (`404` if absent).
  2. If `isOutsideRepair` is truthy, enforces non-empty trimmed `poNumber` and `poAttachment.fileUrl`, returning `400` on missing fields.
  3. Restores `asset.status` to `'Assigned'` if `asset.userName` is assigned (not `'Unassigned'`), otherwise `'Available'`. Updates `maintenanceEndDate`, `lastMaintenanceCost`, `lastMaintenanceResolution`, `serviceVendor`, and outside repair PO metadata (`lastMaintenanceIsOutside`, `lastMaintenancePoNumber`, `lastMaintenancePoAttachment`).
  4. Prepends `'Maintenance Returned'` to `asset.history` and saves the asset.
  5. Queries `Maintenance.findOne` for an open ticket (`assetId: asset._id`, `status: { $nin: ['Returned', 'Cancelled', 'Resolved', 'Closed'] }`). If found, updates ticket status to `'Returned'`, sets `finalDisposition`, `completedDate`, `returnedDate`, `isOutsideRepair`, PO details/attachment (avoiding duplicate `fileUrl`), `vendor`, `repairCost`, `serviceNotes`, adds a `'Maintenance Finalized'` history entry, and saves it (catching and warning on ticket errors).
  6. Records a `MAINTENANCE_RETURN` audit log and returns `200`.

#### `retireAsset(req, res)` — [L699-L737](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L699-L737)
- **Kind**: Async Express Controller (`POST /api/assets/:id/retire`)
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ retireReason, actorName }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `200` with `{ success: true, data: asset, message: 'Asset retired successfully' }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Finds asset by ID (`404` if missing).
  2. Sets `status = 'Retired'`, clears custodian fields (`userName = 'Unassigned'`, `empCode = ''`, `mailId = ''`), formats retirement `remarks` with current date (`en-GB`) and `retireReason`, and unshifts a `'Retired'` history entry.
  3. Saves the asset, logs a `RETIRE` audit entry, and responds `200`.

#### `getAssetStats(req, res)` — [L741-L765](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L741-L765)
- **Kind**: Async Express Controller (`GET /api/assets/stats/summary`)
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: JSON HTTP response:
  - `200` with `{ success: true, data: { totalAssets, assignedAssets, availableAssets, maintenanceAssets, retiredAssets, totalEmployees, dbConnected } }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Executes `Asset.countDocuments()` across all assets and filtered by `status` (`'Assigned'`, `'Available'`, `'Under Maintenance'`, `'Retired'`), plus `Employee.countDocuments()` and `isDBConnected()`.
  2. Returns the aggregated counts in `200` JSON.

#### `normalizeExcelAssetRecord(rawItem, fallbackSn = 1)` — [L774-L1025](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L774-L1025)
- **Kind**: Utility Function (Exported)
- **Parameters / Props**: `rawItem` (object), `fallbackSn` (number, default `1`)
- **Returns / Output**: Normalized asset payload object ready for Mongoose `Asset`, or `null` if `rawItem` is not an object.
- **Detailed Behavior**:
  1. Returns `null` if `!rawItem || typeof rawItem !== 'object'`.
  2. Extracts and normalizes asset tag (`assetNo`), serial (`sr`), `make` (default `'Standard'`), `model` (default `'Standard'`), and numeric sequence `sn` (default `fallbackSn`).
  3. Resolves custodian `userName` across multiple header aliases, ignores company/plant/status words (`'vitromed'`, `'jppl'`, etc.), and maps dummy/stock values to `'Unassigned'`. Clears dummy `empCode` and `department`.
  4. Extracts hardware specs (`deviceType` default `'Laptop'`, `hostName`, `ipAddress`, `pcGroup` default `'Workgroup'`, `escanPolicy`, `processor`, `ramSize`, `storage`, `monitorDetails`, `monitorSerialNo`, `dataBackup`, `accessories`, `remarks`), OS/software fields, and procurement fields (`billCopyDate`, `warrantyDetails` default `'3 Years On-Site'`).
  5. Normalizes `status` against `VALID_STATUSES` with synonym mapping (e.g., `'active'`/`'in use'` -> `'Assigned'` if assigned or `'Available'`; `'scrap'`/`'disposed'` -> `'Retired'`; `'repair'` -> `'Under Maintenance'`).
  6. Generates deterministic `SR-<PLANT>-<assetNo>` or `SR-<PLANT>-<paddedSn>` if `isNAOrDummy(sr)`, clears dummy `assetNo`, and returns the normalized object.

- **Inner Functions of `normalizeExcelAssetRecord`**:
  - `getVal(...possibleKeys)` — [L778-L798](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L778-L798)
    - **Kind**: Inner Helper Function
    - **Parameters / Props**: `...possibleKeys` (string[])
    - **Returns / Output**: First non-empty trimmed string value found, or `''`.
    - **Detailed Behavior**: Checks exact key lookup on `rawItem` first; if none match, performs a fallback scan stripping non-alphanumeric characters and comparing case-insensitively against `Object.keys(rawItem)`.
  - `normalizeOptionalField(val)` — [L878-L882](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L878-L882)
    - **Kind**: Inner Helper Function
    - **Parameters / Props**: `val` (any)
    - **Returns / Output**: Trimmed string, `'N/A'` if matching `/^n\/?a$/i`, or `''` for empty/null/dash/none values.
    - **Detailed Behavior**: Converts `val` to trimmed string, returns `''` for `['-', '--', 'null', 'none', 'nil']` or empty strings, standardizes `n/a`/`na` to `'N/A'`, and otherwise returns the trimmed value.

#### `levenshtein(a, b)` — [L1032-L1052](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1032-L1052)
- **Kind**: Utility Function (Internal)
- **Parameters / Props**: `a` (string), `b` (string)
- **Returns / Output**: `number` (edit distance between `a` and `b`).
- **Detailed Behavior**:
  1. Returns `b.length` if `a` is empty or `a.length` if `b` is empty.
  2. Builds a `(b.length + 1) x (a.length + 1)` dynamic programming matrix computing minimum single-character insertions, deletions, and substitutions, returning `matrix[b.length][a.length]`.

#### `findMatchingEmployee(userName, department, allEmployees = [], empCode = '')` — [L1054-L1181](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1054-L1181)
- **Kind**: Utility Function (Exported)
- **Parameters / Props**: `userName` (string), `department` (string), `allEmployees` (array, default `[]`), `empCode` (string, default `''`)
- **Returns / Output**: Matched employee object from `allEmployees`, or `null` if unassigned or ambiguous.
- **Detailed Behavior**:
  1. If `empCode` is valid (not `isNAOrDummy`) and its cleaned alphanumeric form is not in `['os1110', 'admin']`, searches `allEmployees` for an exact cleaned `employeeId`/`empCode` match and returns it immediately if found.
  2. Returns `null` if `userName` is falsy or matches `unassignedKeys` (e.g., `'unassigned'`, `'na'`, `'stock'`, `'vitromed'`, `'jppl'`, etc.).
  3. Splits `userName` on `/`, `,`, `&` into multi-person segments and strips honorifics/parentheticals.
  4. Iterates `allEmployees`, scoring department overlap (`deptMatched`) and name match (`nameConfidence`: exact match = `3`, honorific-stripped exact or substring `>= 4` chars = `2`, multi-person segment exact/core/substring or same-department `levenshtein <= 2` typo tolerance with primary segment bonus).
  5. Selection rules: returns unique department+name match; if multiple department matches exist, returns highest `nameConfidence`; otherwise returns only if a single unique high-confidence (`>= 2`) match exists across the company; returns `null` when ambiguous.

- **Inner Functions of `findMatchingEmployee`**:
  - `stripHonorifics(name)` — [L1078-L1084](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1078-L1084)
    - **Kind**: Inner Helper Function
    - **Parameters / Props**: `name` (string)
    - **Returns / Output**: Cleaned name string without parentheticals or leading titles.
    - **Detailed Behavior**: Removes `(...)` clauses, strips leading honorific prefixes (`mr`, `mrs`, `ms`, `sh`, `dr`, `er` with optional period), and collapses whitespace.

#### `bulkImportAssets(req, res)` — [L1185-L1376](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1185-L1376)
- **Kind**: Async Express Controller (`POST /api/assets/bulk-import`)
- **Parameters / Props**: `req` (Express request with body `{ items = [], overwrite = false, actorName = 'IT Admin' }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `200` with `{ success: true, message, summary: { total, inserted, updated, skipped, errors, errorDetails }, data: { createdCount, updatedCount, skippedCount, errorCount, errors } }`.
  - `500` on top-level failure.
- **Detailed Behavior**:
  1. Determines starting `nextSn` from highest `Asset.sn`, dynamically imports `../models/Employee.js` and loads all employees, and loads existing `{ assetNo, department, sr }` records into `usedAssetTags` and `usedSerials` sets.
  2. Loops over `items`:
     - Normalizes each row with `normalizeExcelAssetRecord(items[i], nextSn)`.
     - Calls `findMatchingEmployee`; if matched, links `assignedEmployeeId`, `departmentId`, `locationId`, updates `userName`, `empCode`, `department`, `plant`, fills valid `mailId`/`officialNumber`, and sets `status = 'Assigned'` if `Available`/empty. If `'Unassigned'`, clears `empCode` and converts assigned-like statuses to `'Available'`.
     - Looks up existing asset by `sr`, then by `{ plant, assetNo }`, then by legacy `SR-<PLANT>-<paddedSn>` regex.
     - If found and `overwrite` is true: preserves existing `sr` when new `sr` starts with `'SR-'`, preserves structured `AST-...` tags over unstructured ones, generates a department tag via `generateNextDepartmentAssetTag` if legacy numeric/blank, and updates via `Asset.findByIdAndUpdate`; increments `updatedCount`. If `overwrite` is false, increments `skippedCount`.
     - If not found: deduplicates colliding `sr` values by appending `-${suffix}`, generates department asset tag if legacy numeric/blank, creates the record via `Asset.create`, increments `insertedCount` and `nextSn`.
     - Catches per-row errors into `errorCount` and `errors`.
  3. Aggregates `Asset` counts by `assignedEmployeeId` and runs `Employee.bulkWrite` to synchronize `allocatedAssetsCount` across all employees (ignoring errors).
  4. Records a `BULK_IMPORT` audit log and returns `200` summary.

- **Inner Functions of `bulkImportAssets`**:
  - `isStructuredTag(tag)` — [L1267](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1267)
    - **Kind**: Inner Helper Function
    - **Parameters / Props**: `tag` (string)
    - **Returns / Output**: `boolean` (`true` if matching `/^AST-[A-Z0-9]+-[A-Z0-9]+-\d+$/i`).
    - **Detailed Behavior**: Tests whether `tag` conforms to the structured `AST-XXX-XXX-NNN` format.
  - `isLegacyNumericOrBlank(tag)` — [L1268](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1268)
    - **Kind**: Inner Helper Function
    - **Parameters / Props**: `tag` (string)
    - **Returns / Output**: `boolean` (`true` if `tag` is falsy or purely numeric).
    - **Detailed Behavior**: Checks `!tag || /^\d+$/.test(String(tag).trim())`.

#### `exportAssetsCSV(req, res)` — [L1381-L1409](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1381-L1409)
- **Kind**: Async Express Controller (`GET /api/assets/export-master-csv`)
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: `200` CSV file download (`Content-Type: text/csv`, `Content-Disposition: attachment; filename="Company_Asset_Master.csv"`), or `500` JSON on error.
- **Detailed Behavior**:
  1. Queries all assets sorted by `{ sn: 1, createdAt: -1 }`.
  2. Builds CSV rows with headers `['S/N', 'Plant', 'Asset No', 'User Name', 'Emp Code', 'Dept', 'Make', 'Model', 'Serial No', 'Status']`, escaping each cell via `escapeCSV`.
  3. Joins lines with `\r\n`, sets download headers, and sends the CSV body.

- **Inner Functions of `exportAssetsCSV`**:
  - `escapeCSV(val)` — [L1385](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1385)
    - **Kind**: Inner Helper Function
    - **Parameters / Props**: `val` (any)
    - **Returns / Output**: Double-quoted CSV cell string with internal quotes doubled.
    - **Detailed Behavior**: Converts `val` (default `''`) to string, replaces `"` with `""`, and wraps in `"..."`.

#### `seedSampleMasterRow(req, res)` — [L1413-L1442](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1413-L1442)
- **Kind**: Async Express Controller (`POST /api/assets/seed/sample-master-row`)
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: JSON HTTP response: `200` with `{ success: true, data: saved, message: 'Sample master row seeded' }`, or `500` on error.
- **Detailed Behavior**:
  1. Defines a hardcoded sample laptop asset (`sn: 109`, `assetNo: '21'`, `sr: 'CND744D8ZH'`, `make: 'HP'`, `model: 'HP Laptop 15-bs1xx'`, etc.).
  2. Upserts the record via `Asset.findOneAndUpdate({ sr: sampleRecord.sr }, { $set: sampleRecord }, { upsert: true, new: true, setDefaultsOnInsert: true })` and returns `200`.

#### `getWarrantySummary(req, res)` — [L1446-L1480](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1446-L1480)
- **Kind**: Async Express Controller (`GET /api/assets/warranty/summary`)
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: JSON HTTP response: `200` with `{ success: true, data: { total, active, expiringSoon, expired, unknown } }`, or `500` on error.
- **Detailed Behavior**:
  1. Fetches all assets via `Asset.find()` and computes `now` and `in90Days` (`now + 90 days`).
  2. Categorizes each asset: no `warrantyEndDate` -> `unknown`; `end < now` -> `expired`; `end <= in90Days` -> increments both `expiringSoon` and `active`; otherwise increments `active`.
  3. Responds `200` with the summary counts.

#### `getAvailableAssets(req, res)` — [L1486-L1522](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1486-L1522)
- **Kind**: Async Express Controller (`GET /api/assets/available` or equivalent available-stock route)
- **Parameters / Props**: `req` (Express request with query params `search`, `category`, `deviceType`, `location`), `res` (Express response)
- **Returns / Output**: JSON HTTP response: `200` with `{ success: true, count, data: availableAssets }`, or `500` on error.
- **Detailed Behavior**:
  1. Initializes `filter = { status: 'Available' }`.
  2. Adds case-insensitive exact regex filters for `category`, `deviceType`, and `location` (mapped to `filter.plant`) when provided and not `'All'`.
  3. If `search` is non-empty, adds `$or` regex filter across `assetNo`, `sr`, `make`, `model`, `deviceType`, and `category`.
  4. Queries `Asset.find(filter).sort({ assetNo: 1, createdAt: -1 })` and returns `200`.

#### `allocateAssets(req, res)` — [L1524-L1685](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1524-L1685)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with body `{ employeeId, employeeName, employeeCode, email, department, location, plant, assetIds = [], assetId, allocationDate, assignedDate, purpose, expectedReturnDate, remarks, actorName }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `400` if no assets selected, employee name/ID missing, target employee is `'Resigned'`/`'Inactive'`/`'Terminated'`, or any selected asset is not `'Available'`.
  - `404` if any selected asset ID is not found.
  - `200` with `{ success: true, message, allocationId, employee, assets: updatedAssets }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Normalizes `targetAssetIds` from `assetIds` or single `assetId`; returns `400` if empty.
  2. Looks up `targetEmployee` in `Employee` by `_id` (if 24-hex ObjectId), `employeeId`, or `email`, falling back to `employeeCode` or `employeeName`.
  3. Resolves custodian metadata (`finalName`, `finalCode`, `finalEmail`, `finalDept`, `finalLocation`); returns `400` if `finalName` is missing or if matched employee status is `'Resigned'`, `'Inactive'`, or `'Terminated'`.
  4. Fetches `Asset.find({ _id: { $in: targetAssetIds } })`; returns `404` if count mismatches and `400` if any asset's `status !== 'Available'`.
  5. Generates a random `allocationRef` (`ALC-VIT-XXXXXX`), updates each asset to `'Assigned'` with custodian details, `assignedDate`, `expectedReturnDate`, `purpose` (default `'Regular Work'`), resets `receiptAcknowledged = false` and `receiptAcknowledgedAt = null`, prepends an `'Assigned'` history item, saves each asset, and records an `ALLOCATE` audit log (`module: 'Allocation'`).
  6. If `targetEmployee` did not exist, attempts best-effort `Employee.create(...)` with status `'Active'`.
  7. Returns `200` with allocation reference, employee summary, and updated assets.

#### `acknowledgeAsset(req, res)` — [L1687-L1729](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/assetInventoryController.js#L1687-L1729)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ acknowledgementNotes, notes, actorName }`), `res` (Express response)
- **Returns / Output**: JSON HTTP response:
  - `404` if asset not found.
  - `200` with `{ success: true, message, data: asset }`.
  - `500` on error.
- **Detailed Behavior**:
  1. Fetches asset by `req.params.id`; returns `404` if absent.
  2. Sets `receiptAcknowledged = true`, `receiptAcknowledgedAt = new Date()`, and `acknowledgementNotes = acknowledgementNotes || notes || 'Asset received in good working condition'`.
  3. Prepends a `'Receipt Acknowledged'` history entry, saves the asset, records an `ACKNOWLEDGE` audit log (`module: 'Assets'`), and returns `200`.

---

### `server/controllers/systemController.js`

[systemController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js)

Provides Express controller handlers and internal helper utilities for authentication, OTP-based password resets, SMTP configuration, user management and activity analytics, audit logging, notifications, master system settings, database seeding/purging, purchase orders, and invoices.

#### `loginUser(req, res)` — [L36-L154](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L36-L154)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body.email` and `req.body.password`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON with `{ success: true, token, user }` on success; HTTP `401`, `403`, or `500` JSON with `{ success: false, message }` on error.
- **Detailed Behavior**:
  1. Trims and lowercases `req.body.email` (`cleanInput`) and trims `req.body.password` (`cleanPass`), then captures the client IP via `getClientIp(req)`.
  2. Maps `'admin'` to `'admin@vitromed.com'` (`searchEmail`) and queries `User.findOne` matching `email`, `username`, or case-insensitive exact `name`.
  3. Checks if credentials match the built-in default admin (`'admin'` or `'admin@vitromed.com'` with `'Admin@123'` or `'admin123'`). If no user exists and `isAdminMatch` is true, bootstraps a default `Super Admin` `User` document.
  4. Verifies the password via `user.comparePassword(cleanPass)` (or `isAdminMatch` for `admin@vitromed.com`). If invalid or user not found, records a `FAILED_LOGIN` audit log via `recordAuditLog` and responds with `401`.
  5. If `user.active === false`, records a `FAILED_LOGIN` audit log noting account deactivation and responds with `403`.
  6. Increments `user.loginCount`, updates `user.lastLogin` and `user.lastLoginIp`, backfills `user.username` from email prefix if missing, and saves the `User` document.
  7. Normalizes the role with `normalizeRole(user.role)`, generates a JWT via `generateToken(user)`, resolves permissions via `resolveUserPermissions(user)`, records a `LOGIN` audit log, and returns `200` with the token and user profile payload. Catches errors and returns `500`.

#### `logoutUser(req, res)` — [L156-L174](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L156-L174)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request, optionally with `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message: 'Logged out successfully' }`, or `500` JSON on error.
- **Detailed Behavior**:
  1. If `req.user` is present, records a `LOGOUT` audit log in module `'Auth'` including the user's name, role, email, and client IP via `getClientIp(req)`.
  2. Responds with HTTP `200` confirmation; returns HTTP `500` if an error is thrown.

#### `getMe(req, res)` — [L176-L203](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L176-L203)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.user.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, user }` (excluding password), HTTP `404` if user not found, or HTTP `500` on error.
- **Detailed Behavior**:
  1. Queries `User.findById(req.user.id).select('-password')`.
  2. Returns `404` if no user exists.
  3. Resolves effective permissions via `resolveUserPermissions(user)` and canonical role via `normalizeRole(user.role)`.
  4. Responds with `200` and the formatted `user` object including profile fields, login metadata, and `permissions`.

#### `changePassword(req, res)` — [L205-L251](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L205-L251)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.user.id` and `req.body.{ currentPassword, newPassword }`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON on success; HTTP `400`, `404`, or `500` JSON on validation failure or error.
- **Detailed Behavior**:
  1. Validates that both `currentPassword` and `newPassword` are provided (`400` if missing) and that `newPassword.length >= 6` (`400` if shorter).
  2. Fetches the user by `req.user.id`; returns `404` if not found.
  3. Verifies `currentPassword` using `user.comparePassword(currentPassword)`. If invalid, records a `FAILED` `PASSWORD_CHANGE` audit log and returns `400`.
  4. Sets `user.password = newPassword`, saves the user (triggering model password hashing), records a `SUCCESS` `PASSWORD_CHANGE` audit log with client IP, and returns `200`.

#### `resetUserPassword(req, res)` — [L253-L300](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L253-L300)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`, `req.body.newPassword`, and `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON on success; HTTP `400`, `403`, `404`, or `500` JSON on failure.
- **Detailed Behavior**:
  1. Normalizes caller role via `normalizeRole(req.user?.role)` and validates `newPassword` exists and has length `>= 6` (`400` otherwise).
  2. Finds the target user via `User.findById(req.params.id)`; returns `404` if missing.
  3. Enforces role safeguard: if `callerRole === 'Admin'` and the target user's normalized role is not `'User'`, records a `PRIVILEGE_ESCALATION_BLOCKED` audit log and returns `403`.
  4. Updates `targetUser.password = newPassword`, saves the document, records a `PASSWORD_RESET` audit log in module `'User Management'`, and responds with `200`.

#### `getOtpSettingKey(userId)` — [L306-L306](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L306-L306)
- **Kind**: Internal Helper Arrow Function
- **Parameters / Props**: `userId` (User ID / ObjectId)
- **Returns / Output**: String key formatted as `` `otp_reset:${userId}` ``.
- **Detailed Behavior**:
  1. Constructs the `MasterSetting.key` identifier used to store and retrieve a user's password-reset OTP payload.

#### `hashOtpValue(userId, otp)` — [L308-L312](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L308-L312)
- **Kind**: Internal Helper Arrow Function
- **Parameters / Props**: `userId` (User ID), `otp` (String or number OTP)
- **Returns / Output**: Hex-encoded HMAC-SHA256 digest string.
- **Detailed Behavior**:
  1. Creates an HMAC-SHA256 hash keyed with `getJwtSecret()` over `` `${userId}:${String(otp || '').trim()}` `` and returns its hexadecimal representation.

#### `findUserByIdentifier(rawIdentifier)` — [L314-L326](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L314-L326)
- **Kind**: Internal Async Helper Arrow Function
- **Parameters / Props**: `rawIdentifier` (Email, username, or display name string)
- **Returns / Output**: Promise resolving to a matching `User` Mongoose document or `null`.
- **Detailed Behavior**:
  1. Trims and lowercases `rawIdentifier`; returns `null` if empty.
  2. Maps `'admin'` to `'admin@vitromed.com'`, escapes regex special characters in `cleanInput`, and executes `User.findOne` matching `email`, `username`, or case-insensitive exact `name`.

#### `validateStoredOtp(user, otpInput)` — [L328-L385](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L328-L385)
- **Kind**: Internal Async Helper Arrow Function
- **Parameters / Props**: `user` (`User` document), `otpInput` (User-submitted OTP string/number)
- **Returns / Output**: Object `{ valid: true, key }` on match, or `{ valid: false, status, message }` on validation/attempt failure.
- **Detailed Behavior**:
  1. Validates `otpInput` matches a 6-digit string (`/^\d{6}$/`); otherwise returns `{ valid: false, status: 400, ... }`.
  2. Fetches `MasterSetting` for `getOtpSettingKey(user._id)` and reads `doc?.categories`. Returns `400` if no active OTP record or `otpHash` exists.
  3. Checks expiration (`Date.now() > Number(record.expiresAt || 0)`); if expired, deletes the `MasterSetting` key and returns `400`.
  4. Checks if `attempts >= OTP_MAX_ATTEMPTS` (5); if exceeded, deletes the key and returns `429`.
  5. Compares `record.otpHash` and `hashOtpValue(user._id, cleanOtp)` in constant time using `crypto.timingSafeEqual`.
  6. On mismatch, increments `attempts`. If `nextAttempts >= OTP_MAX_ATTEMPTS`, deletes the key and returns `429`; otherwise updates `attempts` in `MasterSetting` and returns `400` with remaining attempts count. Returns `{ valid: true, key }` on match.

#### `requestPasswordResetOtp(req, res)` — [L387-L484](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L387-L484)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body.{ identifier, email }`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON (generic response or `{ ...genericResponse, maskedEmail, expiresMinutes }`), or HTTP `400`, `429`, `502`, `503`, `500` JSON.
- **Detailed Behavior**:
  1. Reads and trims `identifier || email`; returns `400` if empty.
  2. Checks SMTP readiness via `getPublicSmtpConfig()`; returns `503` if SMTP is not configured.
  3. Looks up the user via `findUserByIdentifier(rawId)`. If the user does not exist, is inactive, or lacks a valid email containing `'@'`, returns `200` with a generic non-enumerating message.
  4. Checks existing `MasterSetting` OTP record against `OTP_COOLDOWN_MS` (60s); returns `429` with wait seconds if still in cooldown.
  5. Generates a 6-digit OTP using `crypto.randomInt(100000, 1000000)`, hashes it with `hashOtpValue`, sets expiry (`OTP_EXPIRY_MINUTES = 10`), and upserts the payload into `MasterSetting`.
  6. Sends the OTP email via `sendPasswordResetOtpEmail`. If sending fails, deletes the stored OTP record from `MasterSetting` and returns `502`.
  7. Records a `PASSWORD_RESET_OTP_REQUESTED` audit log, masks the email address for display (`maskedEmail`), and returns `200`.

#### `verifyPasswordResetOtp(req, res)` — [L486-L511](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L486-L511)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body.{ identifier, email, otp }`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON on valid OTP, or HTTP `400`, `429`, or `500` JSON.
- **Detailed Behavior**:
  1. Validates `identifier || email` is non-empty (`400` if missing).
  2. Looks up active user via `findUserByIdentifier(rawId)`; returns `400` if not found or inactive.
  3. Validates the OTP via `validateStoredOtp(user, otp)`. Returns `check.status` and message on failure, or `200` confirming OTP verification.

#### `resetPasswordWithOtp(req, res)` — [L513-L566](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L513-L566)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body.{ identifier, email, otp, newPassword }`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON on password reset, or HTTP `400`, `429`, or `500` JSON.
- **Detailed Behavior**:
  1. Validates `identifier || email` is present and `newPassword` has length `>= 6` (`400` otherwise).
  2. Resolves active user via `findUserByIdentifier(rawId)`; returns `400` if missing or inactive.
  3. Validates the OTP with `validateStoredOtp(user, otp)`. If invalid, records a `PASSWORD_RESET_OTP_FAILED` audit log and returns `check.status`.
  4. Assigns `user.password = String(newPassword)`, saves the user, deletes the OTP `MasterSetting` record (`MasterSetting.deleteMany({ key: check.key })`), records a `PASSWORD_RESET_OTP` success audit log, and returns `200`.

#### `getSmtpSettings(req, res)` — [L568-L575](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L568-L575)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data }` with public SMTP configuration, or `500` JSON on error.
- **Detailed Behavior**:
  1. Calls `getPublicSmtpConfig()` from `../utils/mailer.js` and returns the sanitized SMTP config in `data`.

#### `updateSmtpSettings(req, res)` — [L577-L602](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L577-L602)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body.{ host, port, secure, user, pass, from, enabled }`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: saved, message }`, or `400` / `500` JSON on failure.
- **Detailed Behavior**:
  1. Defaults `enabled = true`. When `enabled` is truthy, validates that `host` and `user` are non-empty (`400` otherwise).
  2. Persists SMTP settings via `saveSmtpConfig({ host, port, secure, user, pass, from, enabled })`.
  3. Records an `UPDATE` audit log in module `'System Settings'` (`recordIdentifier: 'smtp_config'`) omitting the password in `newValues`, and returns `200`.

#### `testSmtpSettings(req, res)` — [L604-L625](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L604-L625)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with optional `req.body.{ testEmail, host, port, secure, user, pass, from }`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: result, message }`, or HTTP `400` JSON on SMTP test failure.
- **Detailed Behavior**:
  1. Determines if override credentials are supplied (`Boolean(host || user)`).
  2. Calls `verifyAndTestSmtp({ overrideConfig, testEmail: testEmail || user || '' })`.
  3. Returns `200` indicating whether a test email was sent or the connection was verified; catches errors and returns `400`.

#### `getUserActivityStats(req, res)` — [L627-L696](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L627-L696)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data }` with activity metrics and recent audit logs; HTTP `403`, `404`, or `500` JSON on failure.
- **Detailed Behavior**:
  1. Enforces access control: if `normalizeRole(req.user?.role) === 'User'` and `req.params.id !== callerId`, returns `403`.
  2. Loads `targetUser` via `User.findById(targetUserId).select('-password')`; returns `404` if not found.
  3. Builds a Mongo query matching `userId`, `username`, or `user` against the target user's ID, name, username, or email.
  4. Runs 8 parallel `AuditLog` queries via `Promise.all` for `totalOperations`, `totalLogins`, `lastLoginRecord`, `lastActiveRecord`, `assetsCreated`, `assetsUpdated`, `recordsDeleted`, and `recentActivity` (up to 50 latest entries).
  5. Returns `200` with combined user profile fields, computed totals (`totalLogins` using `Math.max(targetUser.loginCount || 0, totalLogins)`), timestamps, IP, and `recentActivity`.

#### `getUsers(req, res)` — [L698-L714](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L698-L714)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: sanitized }`, or `500` JSON on error.
- **Detailed Behavior**:
  1. Fetches all `User` documents excluding `password`, sorted alphabetically by `name`.
  2. Converts each document to a plain object and attaches `canonicalRole: normalizeRole(obj.role)`.
  3. Responds with `200` and the sanitized array.

#### `getUserById(req, res)` — [L716-L726](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L716-L726)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: obj }`, HTTP `404` if missing, or `500` on error.
- **Detailed Behavior**:
  1. Finds user by `req.params.id` excluding `password`; returns `404` if not found.
  2. Converts to object, attaches `canonicalRole: normalizeRole(obj.role)`, and returns `200`.

#### `createUser(req, res)` — [L728-L826](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L728-L826)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body.{ name, email, password, role, department, employeeId }` and `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `201` JSON `{ success: true, data: userPayload, user: userPayload, message }`; HTTP `400`, `403`, or `500` JSON on failure.
- **Detailed Behavior**:
  1. Normalizes caller role and target role (`role || 'User'`), and verifies `name`, `email`, and `password` are provided (`400` otherwise).
  2. Safeguard 1: If `callerRole === 'Admin'` and `targetRole !== 'User'`, logs `PRIVILEGE_ESCALATION_BLOCKED` and returns `403`.
  3. Safeguard 2: If `callerRole !== 'Super Admin'` and `targetRole === 'Super Admin'`, logs `PRIVILEGE_ESCALATION_BLOCKED` and returns `403`.
  4. Checks for duplicate normalized email via `User.findOne`; returns `400` if already registered.
  5. Derives `username` from the email prefix, creates the `User` document (`active: true`, `loginCount: 0`, default `department: 'IT'`), records a `CREATE` audit log in `'User Management'`, and responds with `201`.

#### `updateUser(req, res)` — [L828-L975](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L828-L975)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`, `req.body`, and `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: sanitizedUser, message }`; HTTP `403`, `404`, or `500` JSON on failure.
- **Detailed Behavior**:
  1. Finds `targetUser` by `req.params.id`; returns `404` if missing.
  2. Normalizes `email` and `role` in `updateData` if present.
  3. Safeguard 1: Blocks `Admin` callers from editing non-`User` accounts or elevating a role above `'User'`, logging `PRIVILEGE_ESCALATION_BLOCKED` (`403`).
  4. Safeguard 2: Blocks non-`Super Admin` callers from editing a `Super Admin` or assigning the `Super Admin` role (`403`).
  5. Safeguard 3: Prevents deactivating or demoting the last active `Super Admin` by counting active `Super Admin` documents (`403` if `<= 1`).
  6. Safeguard 4: Prevents callers from deactivating their own currently logged-in account (`403`).
  7. Captures `oldState`, strips empty `password`, detects `roleChanged` and `statusChanged`, merges `updateData` via `Object.assign`, and calls `targetUser.save()`.
  8. Computes field diff with `calculateDiff(oldState, newState)`, records a general `UPDATE` audit log, plus conditional `ROLE_CHANGE` and `ACCOUNT_ACTIVATED` / `ACCOUNT_DEACTIVATED` audit logs.
  9. Strips `password` from the response object and returns `200`.

#### `deleteUser(req, res)` — [L977-L1029](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L977-L1029)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON on deletion; HTTP `400`, `404`, or `500` JSON on failure.
- **Detailed Behavior**:
  1. Finds the user by `req.params.id`; returns `404` if missing.
  2. Safeguard 1: If the user is a `Super Admin`, checks `User.countDocuments({ role: 'Super Admin', active: true })` and rejects deletion with `400` if `<= 1`.
  3. Safeguard 2: Rejects deletion with `400` if `String(user._id) === callerId`.
  4. Deletes the user via `User.findByIdAndDelete(req.params.id)`, records a `DELETE` audit log in `'User Management'`, and returns `200`.

#### `getAuditLogs(req, res)` — [L1035-L1211](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1035-L1211)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.user` and `req.query.{ search, role, action, module, status, startDate, endDate, sort, page, limit, export }`), `res` (Express response)
- **Returns / Output**: HTTP `200` CSV attachment (`audit-trail.csv`) when `export=csv`, or HTTP `200` JSON `{ success: true, data: logs, pagination }`; HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Scopes results for `User` role callers strictly to their own `userId`, `username`, `name`, or `email`.
  2. Applies optional filters: multi-field regex `search` (merged via `$and` if user-scoped `$or` already exists), `role` filter (handling `'Admin'` as `['Admin', 'IT Admin']`, ignored for `'User'` callers), case-insensitive exact `action`, `module`, uppercase `status`, and `startDate` / `endDate` (`endDate` set to `23:59:59.999`) range on `timestamp`.
  3. Sets sort direction (`sort === 'oldest' ? 1 : -1`) on `{ timestamp, _id }`.
  4. If `export === 'csv'`, fetches up to 5000 matching logs, records a `DATA_EXPORT` audit log, formats timestamps in IST (`Asia/Kolkata`), serializes rows using inner helper `escapeCsv`, sets `Content-Type: text/csv; charset=utf-8` and `Content-Disposition`, and sends the CSV.
  5. Otherwise paginates (`page >= 1`, `1 <= limit <= 200`, default 50) using `AuditLog.find` and `AuditLog.countDocuments` in parallel and returns `200` with `data` and `pagination`.
  - **Inner Function**: `escapeCsv(val)` — [L1151-L1155](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1151-L1155)
    - **Kind**: Inner Helper Arrow Function
    - **Parameters / Props**: `val` (Any field value)
    - **Returns / Output**: CSV-safe double-quoted string (`'""'` for `null`/`undefined`).
    - **Detailed Behavior**: Converts objects via `JSON.stringify` and primitives via `String`, escapes embedded double quotes as `""`, and wraps the result in double quotes.

#### `createAuditLog(req, res)` — [L1213-L1232](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1213-L1232)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body` audit fields), `res` (Express response)
- **Returns / Output**: HTTP `201` JSON `{ success: true, data: log }`, or HTTP `400` JSON on error.
- **Detailed Behavior**:
  1. Calls `recordAuditLog` using `req.body` fields with defaults (`action: 'CUSTOM_ACTION'`, `module: 'Assets'`, `status: 'SUCCESS'`, `description: req.body.description || req.body.details`).
  2. Responds with `201` and the created log entry.

#### `clearAuditLogs(req, res)` — [L1234-L1251](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1234-L1251)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `403` JSON `{ success: false, message: 'Forbidden: Audit logs are append-only immutable records and cannot be cleared or deleted.' }`.
- **Detailed Behavior**:
  1. Attempts to log an `UNAUTHORIZED_DELETION_ATTEMPT` (`FAILED`) audit entry in module `'System'` (ignoring logging errors).
  2. Always rejects the purge request with HTTP `403` to enforce append-only immutability.

#### `getNotifications(req, res)` — [L1257-L1264](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1257-L1264)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: notifications }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Queries `Notification.find().sort({ createdAt: -1 }).limit(50)` and returns the latest 50 notifications.

#### `createNotification(req, res)` — [L1266-L1273](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1266-L1273)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body`), `res` (Express response)
- **Returns / Output**: HTTP `201` JSON `{ success: true, data: notif }`, or HTTP `400` JSON on error.
- **Detailed Behavior**:
  1. Creates a new `Notification` document directly from `req.body` and responds with `201`.

#### `markNotificationRead(req, res)` — [L1275-L1282](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1275-L1282)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message: 'Notification marked as read' }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Updates the notification matching `req.params.id` to `{ read: true }` via `Notification.findByIdAndUpdate` and responds with `200`.

#### `markAllNotificationsRead(req, res)` — [L1284-L1291](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1284-L1291)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message: 'All notifications marked as read' }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Executes `Notification.updateMany({ read: false }, { $set: { read: true } })` and responds with `200`.

#### `deleteNotification(req, res)` — [L1293-L1300](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1293-L1300)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message: 'Notification deleted' }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Calls `Notification.findByIdAndDelete(req.params.id)` and responds with `200`.

#### `clearNotifications(req, res)` — [L1302-L1309](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1302-L1309)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message: 'All notifications cleared' }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Calls `Notification.deleteMany({})` to remove all notification records and responds with `200`.

#### `getMasterSettings(req, res)` — [L1315-L1356](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1315-L1356)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: setting }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Queries `MasterSetting.findOne({ key: 'master_config' })`.
  2. If no record exists, creates and seeds the default `master_config` document containing default `plants` (Vitromed, JPPL, Avacara), 12 `departments`, and 8 asset `statuses` with colors and descriptions.
  3. Returns `200` with the settings document.

#### `updateMasterSettings(req, res)` — [L1358-L1385](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1358-L1385)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body` and `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: updated, message }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Reads existing `master_config` document (`oldSettings`), then upserts `req.body` via `MasterSetting.findOneAndUpdate({ key: 'master_config' }, { $set: req.body }, { upsert: true, new: true })`.
  2. Computes field diffs with `calculateDiff`, records an `UPDATE` audit log in `'System Settings'` (`recordIdentifier: 'master_config'`), and responds with `200`.

#### `clearAllData(req, res)` — [L1391-L1421](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1391-L1421)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message: 'All system data removed cleanly.' }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Executes `deleteMany({})` in parallel across 13 collections (`Asset`, `Employee`, `Department`, `Location`, `Vendor`, `Software`, `NetworkDevice`, `Maintenance`, `Notification`, `PurchaseOrder`, `Invoice`, `Inward`, `Transfer`), intentionally preserving `User`, `MasterSetting`, and `AuditLog`.
  2. Records a `DELETE` audit log in `'System Settings'` and responds with `200`.

#### `seedDemoData(req, res)` — [L1423-L1440](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1423-L1440)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message: 'Demo data successfully populated', result }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Dynamically imports `seedComprehensiveITAMData` from `../seed/demoSeed.js` and invokes it.
  2. Records a `CREATE` audit log in `'System Settings'` and returns `200` with `result`.

#### `feedUserData(req, res)` — [L1442-L1459](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1442-L1459)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message, count }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Dynamically imports `feedRealUserData` from `../seed/feedUserData.js` and awaits the returned `count`.
  2. Records a `CREATE` audit log in `'System Settings'` noting the seeded system count and returns `200`.

#### `getPurchaseOrders(req, res)` — [L1461-L1468](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1461-L1468)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: orders }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Queries all `PurchaseOrder` documents sorted descending by `orderDate` and returns `200`.

#### `getPurchaseOrderById(req, res)` — [L1470-L1478](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1470-L1478)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: order }`, HTTP `404` if missing, or HTTP `500` on error.
- **Detailed Behavior**:
  1. Looks up `PurchaseOrder.findById(req.params.id)`, returns `404` if absent, or returns `200` with the document.

#### `createPurchaseOrder(req, res)` — [L1480-L1505](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1480-L1505)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body` and `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `201` JSON `{ success: true, data: order, message }`, or HTTP `400` JSON on error.
- **Detailed Behavior**:
  1. Auto-generates `poNumber` in the format `` `PO-VIT-${year}-${count + 1 padded to 4 digits}` `` if omitted in `req.body`.
  2. Creates the `PurchaseOrder` document, records a `CREATE` audit log in `'Purchase Orders'`, and returns `201`.

#### `updatePurchaseOrder(req, res)` — [L1507-L1530](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1507-L1530)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and `req.body`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: order, message }`, HTTP `404` if not found, or HTTP `500` on error.
- **Detailed Behavior**:
  1. Fetches `oldOrder` by ID and updates the document via `PurchaseOrder.findByIdAndUpdate(req.params.id, req.body, { new: true })`; returns `404` if not found.
  2. Computes changes via `calculateDiff`, records an `UPDATE` audit log in `'Purchase Orders'`, and returns `200`.

#### `deletePurchaseOrder(req, res)` — [L1532-L1551](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1532-L1551)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON on deletion, HTTP `404` if missing, or HTTP `500` on error.
- **Detailed Behavior**:
  1. Deletes the document via `PurchaseOrder.findByIdAndDelete(req.params.id)`; returns `404` if not found.
  2. Records a `DELETE` audit log in `'Purchase Orders'` with `oldValues` and returns `200`.

#### `getInvoices(req, res)` — [L1553-L1560](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1553-L1560)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: invs }`, or HTTP `500` JSON on error.
- **Detailed Behavior**:
  1. Queries all `Invoice` documents sorted descending by `createdAt` and returns `200`.

#### `getInvoiceById(req, res)` — [L1562-L1570](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1562-L1570)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: inv }`, HTTP `404` if missing, or HTTP `500` on error.
- **Detailed Behavior**:
  1. Looks up `Invoice.findById(req.params.id)`, returns `404` if missing, or responds with `200` and the invoice document.

#### `createInvoice(req, res)` — [L1572-L1590](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1572-L1590)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body`), `res` (Express response)
- **Returns / Output**: HTTP `201` JSON `{ success: true, data: inv, message }`, or HTTP `400` JSON on error.
- **Detailed Behavior**:
  1. Creates a new `Invoice` document from `req.body`, records a `CREATE` audit log in `'Invoices'`, and responds with `201`.

#### `updateInvoice(req, res)` — [L1592-L1615](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1592-L1615)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and `req.body`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: inv, message }`, HTTP `404` if missing, or HTTP `500` on error.
- **Detailed Behavior**:
  1. Loads `oldInv` by ID and updates via `Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true })`; returns `404` if not found.
  2. Computes field diff with `calculateDiff`, records an `UPDATE` audit log in `'Invoices'`, and responds with `200`.

#### `deleteInvoice(req, res)` — [L1617-L1636](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/systemController.js#L1617-L1636)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON on deletion, HTTP `404` if missing, or HTTP `500` on error.
- **Detailed Behavior**:
  1. Deletes the invoice via `Invoice.findByIdAndDelete(req.params.id)`; returns `404` if not found.
  2. Records a `DELETE` audit log in `'Invoices'` with `oldValues` and responds with `200`.

---

### `server/controllers/employeeController.js`

[employeeController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js)

Manages employee lifecycle operations including directory retrieval with auto-seeding from assigned assets, CRUD operations, bulk spreadsheet imports with deduplication, asset assignment/history lookups, and employee offboarding with hardware recovery.

#### `normalizeOptionalContact(val, { lowercase = false } = {})` — [L25-L32](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L25-L32)

- **Kind**: Utility Function
- **Parameters / Props**: `val` (any), `{ lowercase = false } = {}` (options object)
- **Returns / Output**: `string` — normalized contact value (`''`, `'N/A'`, or trimmed/lowercased string)
- **Detailed Behavior**:
  1. Returns `''` if `val` is `undefined` or `null`.
  2. Converts `val` to a trimmed string (`s`) and lowercase copy (`lower`).
  3. Returns `''` if `lower` is empty or matches placeholder tokens (`'-'`, `'--'`, `'null'`, `'none'`, `'nil'`).
  4. Returns `'N/A'` if `lower` matches `'n/a'`, `'na'`, or `'n\\a'`.
  5. Otherwise returns `lower` when `lowercase` is `true`, or `s` when `false`.

#### `extractOptionalField(item, normalizedKeyNames, options)` — [L34-L42](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L34-L42)

- **Kind**: Utility Function
- **Parameters / Props**: `item` (object), `normalizedKeyNames` (`string[]`), `options` (object passed to `normalizeOptionalContact`)
- **Returns / Output**: `{ hasColumn: boolean, value: string }`
- **Detailed Behavior**:
  1. Iterates over `Object.keys(item)`, strips non-alphanumeric characters after lowercasing each key, and filters keys included in `normalizedKeyNames`.
  2. Sets `hasColumn` to `true` if at least one key matched (`matchedKeys.length > 0`).
  3. Searches `matchedKeys` in order for the first non-null, non-undefined, non-empty trimmed value (`rawVal`).
  4. Returns `{ hasColumn, value: normalizeOptionalContact(rawVal, options) }`.

#### `getEmployees(req, res)` — [L48-L91](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L48-L91)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express Request), `res` (Express Response)
- **Returns / Output**: HTTP `200` `{ success: true, data: employees }` or HTTP `500` `{ success: false, message }`
- **Detailed Behavior**:
  1. Initializes an empty Mongoose query object `query = {}`.
  2. Checks if `req.user` exists and `normalizeRole(req.user.role) === 'User'`; if so, restricts `query` using `$or` conditions matching `req.user.email` (lowercased), `req.user.name`, or `req.user.employeeId` (falling back to `{ name: req.user.name }` if none are populated).
  3. Queries `Employee.find(query).sort({ name: 1 })`.
  4. If no employees are found, queries `Asset.find({ userName: { $nin: ['Unassigned', '', null] } })`, deduplicates case-insensitively by `userName`, and constructs new `Employee` documents starting auto-generated IDs at `VIT-1001` (or `a.empCode`), capitalizing names, normalizing `mailId`/`officialNumber`, and defaulting `department` (`'General'`), `location` (`a.plant || '22Godam'`), `designation`, and `status` (`'Active'`).
  5. Inserts any generated employee documents via `Employee.insertMany(newEmps, { ordered: false })` (ignoring duplicate-key errors) and re-queries `Employee.find().sort({ name: 1 })`.
  6. Responds with HTTP `200` and `{ success: true, data: employees }`, or HTTP `500` on error.

#### `getEmployeeById(req, res)` — [L93-L101](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L93-L101)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: employee }`, HTTP `404` `{ success: false, message: 'Employee not found' }`, or HTTP `500`
- **Detailed Behavior**:
  1. Calls `Employee.findById(req.params.id)`.
  2. Returns HTTP `404` if no matching record exists.
  3. Returns HTTP `200` with the employee document, or HTTP `500` if an exception occurs.

#### `createEmployee(req, res)` — [L103-L157](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L103-L157)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`: `{ employeeId, sapId, name, email, department, location, designation, phone, status, actorName }`), `res`
- **Returns / Output**: HTTP `201` `{ success: true, data: employee, message }`, HTTP `400` validation error, or HTTP `500`
- **Detailed Behavior**:
  1. Validates that `name?.trim()` is present; returns HTTP `400` otherwise.
  2. Checks if `employeeId` is blank or a placeholder (`'n/a'`, `'na'`, `'none'`, `'-'`, `'null'`). If so, queries the highest `VIT-<digits>` `employeeId` (`Employee.findOne({ employeeId: /^VIT-\d+$/ }).sort({ employeeId: -1 })`) and generates the next sequential `VIT-<num>` starting from `1001`.
  3. Checks `Employee.findOne({ employeeId: employeeId.trim() })` for duplicates; if found, returns HTTP `400`.
  4. Normalizes `email` (lowercased) and `phone` via `normalizeOptionalContact`.
  5. Creates the employee record via `Employee.create(...)` with defaults (`department: 'General'`, `location: '22Godam'`, `designation: 'Associate'`, `status: 'Active'`).
  6. Records a `'CREATE'` audit log entry in module `'Employees'` via `recordAuditLog` with `sanitizeData(employee)`.
  7. Responds with HTTP `201` and the created employee.

#### `bulkImportEmployees(req, res)` — [L159-L384](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L159-L384)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`: `{ employees: rawEmployees, actorName, updateExisting = false }`), `res`
- **Returns / Output**: HTTP `201` `{ success: true, message, data: results }`, HTTP `400` if array missing/empty, or HTTP `500`
- **Detailed Behavior**:
  1. Validates that `rawEmployees` is a non-empty array; returns HTTP `400` otherwise.
  2. Computes starting `nextNum` from the highest existing `VIT-\d+` `employeeId` (default `1001`).
  3. Loads all existing employees into lookup maps (`existingIdMap`, `existingNameMap`, `existingNameListMap`, `existingNameDeptMap`) and a `usedIds` set.
  4. Iterates through `rawEmployees`:
     - Extracts `name` from `name`, `'Full Name'`, or `'Name'`; logs an error into `results.errors` and skips the row if blank or N/A.
     - Extracts `rawId`, `sapId`, `email` (via `extractOptionalField`), `department` (default `'General'`), `location` (default `'Vitromed'`), `designation` (default `'Staff Associate'`), `phone` (via `extractOptionalField`), and `status` (via inner `normalizeStatus`).
     - Matches against existing records first by `normId` (only if the candidate's normalized name matches `normName`), then by `normName|normDept`, then by unique `normName`.
     - If matched and `updateExisting` is `true`, updates the existing `Employee` via `Employee.findByIdAndUpdate` (preserving existing fields when optional columns are absent, and avoiding overwriting `VIT-\d+` IDs or IDs owned by another employee) and pushes to `results.updated`; if `updateExisting` is `false`, pushes a skip entry to `results.skipped`.
     - If unmatched, allocates a unique `finalId` (appending `'-2'`, `'-3'`, etc. on collision for explicit IDs, or incrementing `VIT-<nextNum>`), updates in-memory maps, and queues `newDoc` in `toInsert`.
  5. Inserts queued new documents via `Employee.insertMany(toInsert)` and stores them in `results.created`.
  6. Logs a `'BULK_IMPORT'` audit event via `recordAuditLog`.
  7. Responds with HTTP `201` and summary counts/details.

##### Inner Helper `isBlankOrNA(val)` — [L200-L204](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L200-L204)

- **Kind**: Inner Utility Function (inside `bulkImportEmployees`)
- **Parameters / Props**: `val` (any)
- **Returns / Output**: `boolean`
- **Detailed Behavior**: Returns `true` if `val` is falsy, not a string, empty after trimming, or matches `'n/a'`, `'na'`, `'n\\a'`, `'-'`, `'--'`, `'null'`, `'none'`, or `'nil'` (case-insensitive).

##### Inner Helper `normalizeStatus(val)` — [L206-L214](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L206-L214)

- **Kind**: Inner Utility Function (inside `bulkImportEmployees`)
- **Parameters / Props**: `val` (any)
- **Returns / Output**: `'Active' | 'Exited' | 'Resigned' | 'On Leave' | 'Notice Period'`
- **Detailed Behavior**: Defaults to `'Active'` when non-string/falsy; maps substrings `'left'`/`'exit'`/`'inactive'`/`'terminated'` to `'Exited'`, `'resign'` to `'Resigned'`, `'leave'` to `'On Leave'`, `'notice'` to `'Notice Period'`, and anything else to `'Active'`.

#### `updateEmployee(req, res)` — [L386-L464](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L386-L464)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`; `req.body`: `{ employeeId, sapId, name, email, department, location, designation, phone, status, actorName }`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: updated, message }`, HTTP `404`, HTTP `400`, or HTTP `500`
- **Detailed Behavior**:
  1. Fetches `oldEmp` by `id`; returns HTTP `404` if not found.
  2. If `employeeId` changed and is not a dummy N/A value, checks for another `Employee` with that `employeeId` (`_id: { $ne: id }`) and returns HTTP `400` on conflict.
  3. Updates the employee via `Employee.findByIdAndUpdate` with `{ new: true, runValidators: true }`, retaining previous values for omitted fields and trimming/lowercasing provided fields.
  4. If `employeeId` or `name` changed, runs `Asset.updateMany` matching previous `userName` or `empCode` (case-insensitive regex) to synchronize `userName`, `empCode`, `mailId`, `department`, and `plant` across assigned assets.
  5. Computes field changes via `calculateDiff` and logs an `'UPDATE'` audit event via `recordAuditLog`.
  6. Responds with HTTP `200` and the updated employee.

#### `deleteEmployee(req, res)` — [L466-L501](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L466-L501)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, message }`, HTTP `404`, HTTP `400`, or HTTP `500`
- **Detailed Behavior**:
  1. Fetches `emp` via `Employee.findById(id)`; returns HTTP `404` if missing.
  2. Counts assigned assets via `Asset.countDocuments({ $or: [{ userName: emp.name }, { empCode: emp.employeeId }] })`; if `assignedCount > 0`, returns HTTP `400` refusing deletion until assets are returned/transferred.
  3. Deletes the record via `Employee.findByIdAndDelete(id)`.
  4. Records a `'DELETE'` audit log entry with `sanitizeData(emp)`.
  5. Responds with HTTP `200`.

#### `getEmployeeAssets(req, res)` — [L503-L567](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L503-L567)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`, `req.user`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, count, employee, data: assets }`, HTTP `403`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Resolves `emp` by ObjectId (if `id` matches 24 hex characters) or falls back to `Employee.findOne` matching `employeeId`, lowercased `email`, or `name`. Returns HTTP `404` if not found.
  2. Enforces RBAC: if `req.user` has normalized role `'User'`, verifies `req.user` matches `emp` by `email`, `name`, or `employeeId`; returns HTTP `403` otherwise.
  3. Queries `Asset.find` for assets with `status` in `['Assigned', 'Under Maintenance']` matching `{ assignedEmployeeId: emp._id }` or legacy unlinked records (`assignedEmployeeId: null`) matching `empCode` or `userName` via case-insensitive exact regex, sorted by `createdAt: -1`.
  4. Responds with HTTP `200`, asset `count`, summary `employee` object, and `data: assets`.

#### `getEmployeeHistory(req, res)` — [L569-L635](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L569-L635)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, count, data: combinedTimeline }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Looks up `emp` by ObjectId or `employeeId`/`email`/`name`; returns HTTP `404` if not found.
  2. Queries `Asset.find` for any asset matching `userName`, `empCode`, or `history.details` containing the employee's `name` or `employeeId` (case-insensitive).
  3. Iterates through each asset's `history` entries, filtering entries whose `details` mention the employee's name or code (or where `asset.userName` matches), and pushes normalized timeline objects (`assetId`, `assetNo`, `deviceType`, `make`, `model`, `sr`, `action`, `date`, `user`, `details`) into `combinedTimeline`.
  4. Sorts `combinedTimeline` descending by `date` and responds with HTTP `200`.

#### `employeeExit(req, res)` — [L637-L720](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/employeeController.js#L637-L720)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`; `req.body`: `{ exitDate, exitRemarks, workingCondition, assetIds, actorName }`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, message, data: { employee, recoveredAssetsCount } }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Looks up `emp` by ObjectId or `employeeId`/`email`; returns HTTP `404` if not found.
  2. Sets `emp.status = 'Resigned'` and saves the employee document.
  3. Builds an `Asset` query for assets in `['Assigned', 'Under Maintenance']` matching the employee's `userName` or `empCode` (and optionally filtered to `assetIds` if a non-empty array is provided).
  4. Iterates through matching `assignedAssets`, resetting each asset to `'Available'`, `userName: 'Unassigned'`, `empCode: ''`, `mailId: ''`, `workingCondition: cond` (default `'Good'`), `assignedDate: null`, `expectedReturnDate: null`, updating `remarks`, prepending a `'Returned (Employee Exit)'` entry to `asset.history`, and saving each asset.
  5. Records an `'OFFBOARD'` audit log entry via `recordAuditLog`.
  6. Responds with HTTP `200` containing `employee` and `recoveredAssetsCount`.

---

### `server/controllers/inwardController.js`

[inwardController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js)

Handles procurement inward entry management, including filtering/search, CRUD operations, quality/quantity verification, automatic hardware `Asset` creation with department asset tag generation, and audit logging.

#### `getInwards(req, res)` — [L27-L54](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js#L27-L54)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.query`: `{ status, vendor, category, search }`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: inwards }` or HTTP `500` `{ success: false, message }`
- **Detailed Behavior**:
  1. Builds a Mongoose filter `query` adding `status`, `vendor`, and `category` when present and not `'All'`.
  2. If `search` is non-empty after trimming, adds a case-insensitive `$or` regex filter across `inwardNumber`, `vendor`, `invoiceNumber`, `purchaseOrderNumber`, `poNumber`, `manufacturer`, `model`, and `remarks`.
  3. Queries `Inward.find(query).sort({ receivedDate: -1, createdAt: -1 })` and responds with HTTP `200`.

#### `getInwardById(req, res)` — [L56-L64](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js#L56-L64)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: inward }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Queries `Inward.findById(req.params.id).populate('createdAssets')`.
  2. Returns HTTP `404` if not found, otherwise HTTP `200` with the populated inward record.

#### `createInward(req, res)` — [L66-L90](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js#L66-L90)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`), `res`
- **Returns / Output**: HTTP `201` `{ success: true, data: inward, message }` or HTTP `400`
- **Detailed Behavior**:
  1. If `req.body.inwardNumber` is omitted, generates a sequential identifier `INW-VIT-<year>-<4-digit count + 1>` using `Inward.countDocuments()`.
  2. Creates the document via `Inward.create({ ...req.body, inwardNumber })`.
  3. Logs a `'CREATE'` audit entry in module `'Inward'` via `recordAuditLog` with `sanitizeData(inward)`.
  4. Responds with HTTP `201`, or HTTP `400` on validation/creation failure.

#### `updateInward(req, res)` — [L92-L115](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js#L92-L115)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`, `req.body`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: inward, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Looks up `oldInward` via `Inward.findById(req.params.id)`; returns HTTP `404` if not found.
  2. Updates the record via `Inward.findByIdAndUpdate(req.params.id, req.body, { new: true })`.
  3. Computes diff via `calculateDiff` and logs an `'UPDATE'` audit entry via `recordAuditLog`.
  4. Responds with HTTP `200` and the updated inward entry.

#### `verifyInward(req, res)` — [L117-L162](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js#L117-L162)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`; `req.body`: `{ verifiedBy = 'IT Admin', verificationNotes = '', items = [], hasDiscrepancy = false, discrepancyReason = '' }`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: inward, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Fetches `inward` by `id`; returns HTTP `404` if missing.
  2. Sets `inward.status` to `'Discrepancy'` if `hasDiscrepancy` is truthy, otherwise `'Verified'`.
  3. Populates `inward.verificationDetails` with `verifiedBy`, `verifiedAt: new Date()`, `verificationNotes`, `hasDiscrepancy`, and `discrepancyReason`.
  4. Replaces `inward.items` if a non-empty `items` array is supplied, and calls `inward.save()`.
  5. Records a `'VERIFY'` audit log entry via `recordAuditLog` and responds with HTTP `200`.

#### `createAssetsFromInward(req, res)` — [L164-L268](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js#L164-L268)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`; `req.body`: `{ assetList = [], actorName = 'IT Admin' }`), `res`
- **Returns / Output**: HTTP `201` `{ success: true, count, data: createdAssets, inward, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Fetches `inward` by `id`; returns HTTP `404` if not found.
  2. Determines `nextSn` from `Asset.findOne().sort({ sn: -1 })` and loads existing `{ assetNo, department }` records into `existingAssetsForTags` and `usedAssetTags` to prevent tag collisions.
  3. Resolves `invoiceImageUrl` from `inward.attachments` or `inward.documents` (preferring items typed or named `'invoice'`/`'bill'`, falling back to the first attachment/document).
  4. Iterates over `assetList`:
     - Determines serial number `serial` (`item.serialNumber`, `item.sr`, or random `SR-XXXXXX`) and skips creating an asset if `Asset.findOne({ sr: serial })` already exists.
     - Uses `item.assetTag` or calls `generateNextDepartmentAssetTag` using `deviceType`, `category`, `department`, `existingAssetsForTags`, and `usedAssetTags`.
     - Creates a new `Asset` via `Asset.create(...)` with `status: 'Available'`, inward metadata (`vendorName`, `inwardNumber`, `billNo`, `billCopyDate`, `invoiceImage`, `po`, `purchaseDate`, `deliveryDate`), merged `specifications`, and an `'Inward Created'` history entry.
     - Pushes the created asset to `createdAssets` and its `_id` to `inward.createdAssets`.
  5. Sets `inward.status = 'Asset Created'` and saves `inward`.
  6. Logs an `'INWARD_ASSET_CREATION'` audit entry via `recordAuditLog` and responds with HTTP `201`.

#### `deleteInward(req, res)` — [L270-L289](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/inwardController.js#L270-L289)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Deletes the document via `Inward.findByIdAndDelete(req.params.id)`; returns HTTP `404` if not found.
  2. Records a `'DELETE'` audit log entry with `sanitizeData(inward)`.
  3. Responds with HTTP `200`.

---

### `server/controllers/orgController.js`

[orgController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js)

Provides CRUD Express controllers for organizational master entities—Departments (including the exported `COMPANY_DEPARTMENTS` default list), Locations, and Vendors—with automatic default seeding on list endpoints.

#### `getDepartments(req, res)` — [L53-L71](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L53-L71)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: departments }` or HTTP `500` `{ success: false, message }`
- **Detailed Behavior**:
  1. Checks `Department.countDocuments()`. If fewer than 25 departments exist, loops over `COMPANY_DEPARTMENTS` and upserts each via `Department.findOneAndUpdate` with generated `DEPT-XX` codes and `location: 'Vitromed'`.
  2. Queries `Department.find().sort({ name: 1 })` and responds with HTTP `200`.

#### `getDepartmentById(req, res)` — [L73-L81](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L73-L81)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: dept }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Fetches `dept` via `Department.findById(req.params.id)`.
  2. Returns HTTP `404` if missing, otherwise HTTP `200` with `dept`.

#### `createDepartment(req, res)` — [L83-L100](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L83-L100)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`: `{ name, manager, location, code }`), `res`
- **Returns / Output**: HTTP `201` `{ success: true, data: dept, message }`, HTTP `400`, or HTTP `500`
- **Detailed Behavior**:
  1. Validates that `name` is present and non-empty after trimming; returns HTTP `400` otherwise.
  2. Generates a fallback `code` (`DEPT-<3-digit random>`) if omitted and upserts the department via `Department.findOneAndUpdate({ name: cleanName }, ..., { upsert: true, new: true })` with defaults `manager: 'Head of Department'` and `location: 'Vitromed'`.
  3. Responds with HTTP `201`.

#### `updateDepartment(req, res)` — [L102-L110](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L102-L110)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`, `req.body`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: dept, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Updates the department via `Department.findByIdAndUpdate(req.params.id, req.body, { new: true })`.
  2. Returns HTTP `404` if not found, otherwise HTTP `200` with the updated record.

#### `deleteDepartment(req, res)` — [L112-L120](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L112-L120)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Deletes the department via `Department.findByIdAndDelete(req.params.id)`.
  2. Returns HTTP `404` if missing, otherwise HTTP `200` confirming deletion.

#### `getLocations(req, res)` — [L126-L144](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L126-L144)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: locations }` or HTTP `500`
- **Detailed Behavior**:
  1. Ensures default plant locations `['Vitromed', 'Biotech']` exist by checking `Location.findOne({ name: p })` and creating missing ones with default `address` and `building: 'Main Facility'`.
  2. Queries `Location.find().sort({ name: 1 })` and responds with HTTP `200`.

#### `getLocationById(req, res)` — [L146-L154](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L146-L154)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: location }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Fetches `location` via `Location.findById(req.params.id)`.
  2. Returns HTTP `404` if not found, otherwise HTTP `200`.

#### `createLocation(req, res)` — [L156-L163](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L156-L163)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`), `res`
- **Returns / Output**: HTTP `201` `{ success: true, data: location, message }` or HTTP `400`
- **Detailed Behavior**:
  1. Creates a new location via `Location.create(req.body)` and responds with HTTP `201`, or HTTP `400` on error.

#### `updateLocation(req, res)` — [L165-L173](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L165-L173)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`, `req.body`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: location, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Updates the location via `Location.findByIdAndUpdate(req.params.id, req.body, { new: true })`.
  2. Returns HTTP `404` if missing, otherwise HTTP `200`.

#### `deleteLocation(req, res)` — [L175-L183](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L175-L183)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Deletes the location via `Location.findByIdAndDelete(req.params.id)`.
  2. Returns HTTP `404` if missing, otherwise HTTP `200`.

#### `getVendors(req, res)` — [L189-L196](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L189-L196)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: vendors }` or HTTP `500`
- **Detailed Behavior**:
  1. Queries `Vendor.find().sort({ name: 1 })` and responds with HTTP `200`.

#### `getVendorById(req, res)` — [L198-L206](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L198-L206)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: vendor }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Fetches `vendor` via `Vendor.findById(req.params.id)`.
  2. Returns HTTP `404` if not found, otherwise HTTP `200`.

#### `createVendor(req, res)` — [L208-L215](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L208-L215)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`), `res`
- **Returns / Output**: HTTP `201` `{ success: true, data: vendor, message }` or HTTP `400`
- **Detailed Behavior**:
  1. Creates a new vendor via `Vendor.create(req.body)` and responds with HTTP `201`, or HTTP `400` on error.

#### `updateVendor(req, res)` — [L217-L225](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L217-L225)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`, `req.body`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, data: vendor, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Updates the vendor via `Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true })`.
  2. Returns HTTP `404` if not found, otherwise HTTP `200`.

#### `deleteVendor(req, res)` — [L227-L235](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/orgController.js#L227-L235)

- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` `{ success: true, message }`, HTTP `404`, or HTTP `500`
- **Detailed Behavior**:
  1. Deletes the vendor via `Vendor.findByIdAndDelete(req.params.id)`.
  2. Returns HTTP `404` if missing, otherwise HTTP `200`.

---

### `server/controllers/maintenanceController.js`
[maintenanceController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js) implements the Express route controllers for the full asset maintenance ticket lifecycle, including ticket creation, diagnostics, repair tracking (internal and external vendor PO validation), QC inspection, completion/disposition, cancellation, and history queries. It coordinates updates across `Maintenance`, `Asset`, `Employee`, and audit logging via `recordAuditLog`.

#### `getMaintenance(req, res)` — [L26-L76](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L26-L76)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with query params `status`, `search`, `assetId`, `employeeId`, `priority`, `issueCategory`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, count: number, data: Maintenance[] }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Extracts optional filter parameters (`status`, `search`, `assetId`, `employeeId`, `priority`, `issueCategory`) from `req.query` and initializes an empty MongoDB filter `query`.
  2. Applies `status` filter when present and not `'All'`: if `status === 'Active'`, filters `status: { $nin: ['Returned', 'Cancelled', 'Resolved', 'Closed'] }`; otherwise matches exact `status`.
  3. Applies exact filters for `priority` and `issueCategory` (when present and not `'All'`) and `assetId`.
  4. If `employeeId` is provided, sets `query.$or` matching `employeeId`, `empCode`, or `employeeName`.
  5. If `search` has non-whitespace text, builds a case-insensitive `$regex` `$or` condition across `maintenanceId`, `ticketId`, `assetTag`, `assetSerial`, `assetMake`, `assetModel`, `employeeName`, `empCode`, `issueDescription`, `issue`, and `vendor` (overwriting `query.$or` if previously set by `employeeId`).
  6. Executes `Maintenance.find(query)`, populates `assetId` (`assetNo sr make model deviceType category status plant userName department`), and sorts by `{ reportedDate: -1, createdAt: -1 }`.
  7. Responds with `200` and the ticket array/count, or `500` on error.

#### `getMaintenanceById(req, res)` — [L78-L87](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L78-L87)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: Maintenance }`
  - `404 Not Found`: `{ success: false, message: 'Maintenance record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Queries `Maintenance.findById(req.params.id)` and populates `assetId` with `assetNo sr make model deviceType category status plant userName department warrantyStartDate warrantyEndDate purchaseDate`.
  2. Returns `404` if no document is found; otherwise returns `200` with the ticket document. Catches errors and returns `500`.

#### `createMaintenance(req, res)` — [L89-L256](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L89-L256)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with body fields `maintenanceId`, `assetId`, `assetTag`, `issueDescription`, `issue`, `issueCategory = 'Hardware'`, `priority = 'Medium'`, `reportedBy = 'IT Staff'`, `reportedDate`, `expectedReturnDate`, `serviceNotes`, `vendor`, `repairType`, `actorName`, `isOutsideRepair`, `poNumber`, `poAttachment`, and optional fallback `employeeName`, `empCode`, `department`), `res` (Express response)
- **Returns / Output**:
  - `201 Created`: `{ success: true, data: Maintenance, message: string }`
  - `400 Bad Request`: Validation failures (missing PO number/attachment on outside repair with PO data, retired/disposed asset, or existing active ticket)
  - `404 Not Found`: `{ success: false, message: 'Target asset not found for maintenance' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Resolves description via `issueDescription || issue || 'Hardware/Software Issue'`.
  2. Determines `isOutside` from `isOutsideRepair` (if defined) or `repairType === 'Vendor Repair'`. Trims `poNumber` and validates `poAttachment.fileUrl`. If `isOutside` is true and either `poNumber` or `poAttachment` is provided, requires both `cleanPoNumber` and `cleanPoAttachment` (returning `400` if either is missing).
  3. Looks up the target `Asset` by `Asset.findById(assetId)`, falling back to `Asset.findOne({ $or: [{ assetNo: assetTag }, { sr: assetTag }] })`. Returns `404` if not found.
  4. Rejects with `400` if `asset.status` is `'Retired'` or `'Disposed'`.
  5. Checks `Maintenance.findOne` for an existing ticket on `asset._id` where `status` is not in `['Returned', 'Cancelled', 'Resolved', 'Closed']`; returns `400` with the active ticket if found.
  6. Generates `maintenanceId` if omitted by finding the highest existing `MNT-VIT-\d+` ticket, incrementing its numeric suffix (defaulting to `101`), and formatting as `MNT-VIT-XXXXXX` (6 zero-padded digits).
  7. Derives custodian fields (`employeeName`, `empCode`, `department`) from `asset` if `asset.userName` exists and is not `'Unassigned'`, otherwise from `req.body` (defaulting department to `'General'`).
  8. Creates the `Maintenance` document with status `'Reported'`, initial `attachments` (if `cleanPoAttachment` exists), and an initial `history` entry (`'Issue Reported'`).
  9. Updates `asset.status` to `'Under Maintenance'`, unshifts a `'Sent to Maintenance'` entry onto `asset.history`, and saves `asset`.
  10. Calls `recordAuditLog` with action `'MAINTENANCE_CREATED'` in module `'Maintenance'`.
  11. Returns `201` with the created ticket.

#### `updateMaintenance(req, res)` — [L258-L268](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L258-L268)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and `req.body`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: Maintenance, message: 'Maintenance record updated successfully' }`
  - `404 Not Found`: `{ success: false, message: 'Maintenance record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Verifies existence via `Maintenance.findById(req.params.id)`; returns `404` if absent.
  2. Updates the document via `Maintenance.findByIdAndUpdate(req.params.id, req.body, { new: true })` and returns `200` with the updated record.

#### `diagnoseMaintenance(req, res)` — [L270-L312](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L270-L312)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ diagnosis, rootCause, recommendedAction, diagnosedBy, actorName }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: Maintenance, message: 'Diagnosis updated successfully' }`
  - `404 Not Found`: `{ success: false, message: 'Maintenance record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Fetches `Maintenance.findById(req.params.id)`; returns `404` if not found.
  2. Updates `diagnosis`, `rootCause`, `recommendedAction` (preserving existing values if omitted), sets `diagnosedBy` (`diagnosedBy || actorName || 'IT Support'`), `diagnosisDate` to `new Date()`, and `status` to `'Under Diagnosis'`.
  3. Unshifts a `'Diagnosis Completed'` entry onto `ticket.history` and saves `ticket`.
  4. Pushes a `'Maintenance Diagnosis'` history entry at position `0` on the linked `Asset` via `Asset.findByIdAndUpdate(ticket.assetId, ...)`.
  5. Returns `200` with the updated ticket.

#### `startRepairMaintenance(req, res)` — [L314-L388](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L314-L388)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ repairType, vendor, serviceVendor, warrantyStatus, sentDate, expectedReturnDate, partsReplaced, serviceNotes, repairCost, status, actorName, isOutsideRepair, poNumber, poAttachment }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: Maintenance, message: string }`
  - `404 Not Found`: `{ success: false, message: 'Maintenance record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Fetches `Maintenance.findById(req.params.id)`; returns `404` if missing.
  2. Updates `repairType` and computes `isOutsideRepair` (from `isOutsideRepair` if defined, or `true` when `repairType === 'Vendor Repair'`).
  3. Updates trimmed `poNumber` if defined. If `poAttachment?.fileUrl` is provided, sets `ticket.poAttachment` and appends a `'Purchase Order'` attachment to `ticket.attachments` if not already present (deduplicated by `fileUrl`).
  4. Conditionally updates `vendor`/`serviceVendor`, `warrantyStatus`, `sentDate`, `expectedReturnDate`, `partsReplaced`, `serviceNotes`, and numeric `repairCost`/`cost` (`parseFloat(repairCost) || 0`).
  5. Sets `ticket.status` to `status || (ticket.vendor ? 'Awaiting Vendor' : 'In Repair')`.
  6. Unshifts a history entry (`'Repair Completed'` if `nextStatus === 'QC Pending'`, else `'Repair Updated'`), saves `ticket`, and returns `200`.

#### `qcMaintenance(req, res)` — [L390-L445](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L390-L445)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ qcResult, qcNotes, qcBy, actorName }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: Maintenance, message: string }`
  - `400 Bad Request`: `{ success: false, message: 'QC Result must be either "Passed" or "Failed"' }`
  - `404 Not Found`: `{ success: false, message: 'Maintenance record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Fetches `Maintenance.findById(req.params.id)`; returns `404` if not found.
  2. Validates `qcResult` is strictly `'Passed'` or `'Failed'`, returning `400` otherwise.
  3. Sets `qcResult`, `qcNotes` (default `''`), `qcBy` (`qcBy || actorName || 'IT QC Inspector'`), and `qcDate`.
  4. Transitions `ticket.status` to `'Ready'` if `qcResult === 'Passed'`, or `'In Repair'` if `'Failed'`.
  5. Unshifts `'QC Passed'` or `'QC Failed'` onto `ticket.history` and saves `ticket`.
  6. Pushes a matching QC history item at index `0` on the linked `Asset` via `Asset.findByIdAndUpdate`.
  7. Returns `200` with the updated ticket and status message.

#### `completeMaintenance(req, res)` — [L447-L610](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L447-L610)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ finalDisposition, remarks, actorName, serviceNotes, repairCost, isOutsideRepair, vendor, serviceVendor, poNumber, poAttachment }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: { ticket: Maintenance, asset: Asset }, message: string }`
  - `400 Bad Request`: QC not passed/ready, or missing PO Number / PO attachment for outside vendor repair
  - `404 Not Found`: Maintenance record or associated asset record not found
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Fetches `Maintenance.findById(req.params.id)` (`404` if missing).
  2. Enforces QC gate: requires `ticket.qcResult === 'Passed'` and `ticket.status === 'Ready'`, returning `400` otherwise.
  3. Resolves outside repair flag (`outside`) from `isOutsideRepair` or `ticket.isOutsideRepair || ticket.repairType === 'Vendor Repair'`.
  4. If `outside` is true, validates that trimmed `finalPoNumber` and `finalPoAttachment.fileUrl` exist (returning `400` if missing), sets `isOutsideRepair`, `poNumber`, `poAttachment`, optional `vendor`/`serviceVendor`, and adds the PO file to `ticket.attachments` if not already present. If `outside` is false and `isOutsideRepair !== undefined`, sets `ticket.isOutsideRepair = false`.
  5. Updates `serviceNotes` and `repairCost`/`cost` if provided.
  6. Determines `disposition` (`finalDisposition || (ticket.employeeName ? 'Return to Employee' : 'Return to Stock')`) and fetches `Asset.findById(ticket.assetId)` (`404` if missing).
  7. Updates `asset` based on `disposition`:
     - `'Return to Employee'`: sets `asset.status = 'Assigned'` and unshifts `'Returned from Maintenance'`.
     - `'Return to Stock'`: sets `asset.status = 'Available'`, clears custodian (`userName = 'Unassigned'`, `empCode = ''`, `mailId = ''`), and unshifts `'Returned to Stock'`.
     - `'Retire'`: sets `asset.status = 'Retired'` and unshifts `'Retired'`.
  8. Records last maintenance metadata on `asset` (`lastMaintenanceIsOutside`, `lastMaintenancePoNumber`, `lastMaintenancePoAttachment`, `serviceVendor`, `lastMaintenanceCost`, `lastMaintenanceResolution`) and saves `asset`.
  9. Marks `ticket.status = 'Returned'`, sets `finalDisposition`, `completedDate`, `returnedDate`, unshifts `'Maintenance Finalized'` onto `ticket.history`, and saves `ticket`.
  10. Calls `recordAuditLog` (`action: 'MAINTENANCE_COMPLETED'`, `module: 'Maintenance'`) and returns `200` with `{ ticket, asset }`.

#### `cancelMaintenance(req, res)` — [L612-L647](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L612-L647)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ cancelReason, actorName }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: Maintenance, message: string }`
  - `404 Not Found`: `{ success: false, message: 'Maintenance record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Fetches `Maintenance.findById(req.params.id)` (`404` if not found).
  2. Sets `ticket.status = 'Cancelled'`, unshifts a `'Maintenance Cancelled'` entry to `ticket.history`, and saves `ticket`.
  3. Fetches the linked `Asset`; if found, restores `asset.status` to `'Assigned'` (if `asset.userName` is set and not `'Unassigned'`) or `'Available'`, unshifts a `'Maintenance Cancelled'` entry onto `asset.history`, and saves `asset`.
  4. Returns `200` with the cancelled ticket.

#### `reportAssetIssue(req, res)` — [L649-L668](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L649-L668)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ issue, issueDescription, issueCategory = 'Hardware', priority = 'Medium', reportedBy, notes, actorName }`), `res` (Express response)
- **Returns / Output**: Delegates response directly to `createMaintenance(req, res)`, or returns `404`/`500` on asset lookup/error.
- **Detailed Behavior**:
  1. Looks up `Asset.findById(req.params.id)`; returns `404` if missing.
  2. Populates `req.body` fields (`assetId`, `assetTag`, `issueDescription`, `issueCategory`, `priority`, `reportedBy`) from the resolved asset and request payload.
  3. Delegates execution to `createMaintenance(req, res)`.

#### `getAssetMaintenanceHistory(req, res)` — [L670-L677](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L670-L677)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, count: number, data: Maintenance[] }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Queries `Maintenance.find({ assetId: req.params.id })` sorted by `{ reportedDate: -1, createdAt: -1 }`.
  2. Returns `200` with count and matching maintenance records.

#### `getEmployeeMaintenanceHistory(req, res)` — [L679-L694](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L679-L694)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, count: number, data: Maintenance[] }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Looks up `Employee.findById(req.params.id)` to retrieve `employeeId` and `name`.
  2. Builds an `$or` filter matching `employeeId: req.params.id`, `empCode: emp?.employeeId || req.params.id`, and `employeeName: emp?.name || ''`.
  3. Queries `Maintenance.find(filter)` sorted by `{ reportedDate: -1, createdAt: -1 }` and responds with `200`.

#### `resolveMaintenance` — [L696-L696](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L696-L696)
- **Kind**: Exported Controller Alias
- **Parameters / Props**: Same as `completeMaintenance(req, res)`
- **Returns / Output**: Same as `completeMaintenance(req, res)`
- **Detailed Behavior**:
  1. Re-exports `completeMaintenance` under the alias `resolveMaintenance`.

#### `deleteMaintenance(req, res)` — [L698-L706](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/maintenanceController.js#L698-L706)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, message: string }`
  - `404 Not Found`: `{ success: false, message: 'Maintenance record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Deletes the ticket via `Maintenance.findByIdAndDelete(req.params.id)`.
  2. Returns `404` if not found; otherwise returns `200` with a deletion confirmation message citing `ticket.maintenanceId || ticket.ticketId`.

---

### `server/controllers/transferController.js`
[transferController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js) implements the Express route controllers for inter-employee asset custody transfers, enforcing status/concurrency rules across creation, approval, physical handover, atomic receipt acknowledgement, cancellation, and asset/employee history lookups. It persists state across `Transfer`, `Asset`, `Employee`, `Notification`, and audit logs via `recordAuditLog`.

#### `getTransfers(req, res)` — [L28-L91](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L28-L91)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with query params `status`, `search`, `assetId`, `fromEmployeeId`, `toEmployeeId`, `fromEmpCode`, `toEmpCode`, `employeeId`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, count: number, data: Transfer[] }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Builds a MongoDB `query` object from `status` (when not `'All'`), `assetId`, `fromEmployeeId`, and `toEmployeeId` (`fromEmpCode` and `toEmpCode` are destructured but not added to `query`).
  2. If `employeeId` is provided, sets `query.$or` across `fromEmployeeId`, `toEmployeeId`, `fromEmpCode`, `toEmpCode`, `fromEmail`, and `toEmail`.
  3. If `search` is provided, builds a case-insensitive regex `$or` array across `transferId`, `assetTag`, `assetMake`, `assetModel`, `assetSerial`, `fromEmployeeName`, `toEmployeeName`, `fromEmpCode`, `toEmpCode`, and `reason`. If `query.$or` already exists (from `employeeId`), combines both via `$and`; otherwise assigns `query.$or`.
  4. Executes `Transfer.find(query).sort({ createdAt: -1 })` and returns `200` with count and results.

#### `getTransferById(req, res)` — [L95-L116](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L95-L116)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, data: Transfer }`
  - `404 Not Found`: `{ success: false, message: 'Transfer record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Looks up `Transfer` by `transferId` if `id` starts with `'TRF-'`, by `Transfer.findById(id)` if `id` matches a 24-char hex ObjectId, or by `transferId` otherwise.
  2. Returns `404` if not found, or `200` with the transfer document.

#### `createTransfer(req, res)` — [L120-L310](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L120-L310)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with body `{ assetId, toEmployeeId, toEmployeeName, toEmpCode, toDepartment, toLocation, toDesignation, toEmail, transferDate, reason, destinationLocation, remarks, assetCondition, accessoriesTransferred, accessoryNotes, actorName }`), `res` (Express response)
- **Returns / Output**:
  - `201 Created`: `{ success: true, message: 'Asset transfer request created successfully', data: Transfer }`
  - `400 Bad Request`: Missing `assetId` or destination employee, asset not `'Assigned'`, inactive/resigned recipient, same custodian, or active transfer already in progress
  - `404 Not Found`: `{ success: false, message: 'Asset not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Validates `assetId` and at least one of `toEmployeeId` or `toEmployeeName`, returning `400` if missing.
  2. Fetches `Asset.findById(assetId)` (`404` if missing). Enforces that `asset.status === 'Assigned'`, returning tailored `400` errors for `'Under Maintenance'`/`'Under QC'`, `'Retired'`/`'Disposed'`, or other statuses.
  3. Attempts to resolve the destination `Employee` via `toEmployeeId` (`_id`, `employeeId`, or `name`), `toEmpCode`, or `toEmployeeName`. Rejects with `400` if the employee's status is `'Resigned'` or `'Inactive'`.
  4. Resolves destination metadata (name, code, department, location, designation, email) from `destEmp` with request/asset fallbacks, and checks case-insensitively that the destination is not already the current custodian (matching code or name).
  5. Checks for concurrency conflicts by ensuring no `Transfer` exists for `asset._id` in `['Pending', 'Approved', 'Handover Pending', 'Acknowledgement Pending']`.
  6. Generates `transferId` using `Transfer.countDocuments()` formatted as `TRF-VIT-XXXXXX` (`count + 101`, 6-digit zero-padded).
  7. Creates the `Transfer` record in `'Pending'` status with an initial `'Transfer Created'` history entry.
  8. Logs `'TRANSFER_REQUEST'` via `recordAuditLog`, creates a `'Asset Transfer Requested'` `Notification` (`type: 'assignment'`), and responds with `201`.

#### `approveTransfer(req, res)` — [L314-L370](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L314-L370)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ actorName, notes }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, message: string, data: Transfer }`
  - `400 Bad Request`: Transfer not in `'Pending'` status or underlying asset not in `'Assigned'` status
  - `404 Not Found`: Transfer record or underlying asset not found
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Finds the `Transfer` by ObjectId `_id` (if 24-hex) or `transferId` (`404` if missing).
  2. Validates `transfer.status === 'Pending'` (`400` otherwise).
  3. Fetches `Asset.findById(transfer.assetId)` (`404` if missing) and verifies `asset.status === 'Assigned'` (`400` otherwise).
  4. Updates `transfer.status` to `'Approved'`, sets `approvedBy` (`actorName || 'IT Admin'`) and `approvedDate`, pushes a `'Transfer Approved'` entry onto `transfer.history`, and saves `transfer`.
  5. Records `'TRANSFER_APPROVED'` audit log and responds with `200`.

#### `handoverTransfer(req, res)` — [L374-L428](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L374-L428)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ actorName, assetCondition, accessoriesTransferred, accessoryNotes, notes }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, message: string, data: Transfer }`
  - `400 Bad Request`: Transfer status is neither `'Approved'` nor `'Handover Pending'`
  - `404 Not Found`: Transfer record or underlying asset not found
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Finds `Transfer` by `_id` or `transferId` (`404` if missing) and enforces status is `'Approved'` or `'Handover Pending'` (`400` otherwise).
  2. Verifies `Asset.findById(transfer.assetId)` exists (`404` if missing).
  3. Updates optional condition/accessory fields (`assetCondition`, `accessoriesTransferred`, `accessoryNotes`), sets `handedOverBy` (`actorName || 'IT Admin'`), `handoverDate`, and transitions `status` to `'Acknowledgement Pending'`.
  4. Pushes `'Handover Confirmed'` onto `transfer.history`, saves `transfer`, logs `'TRANSFER_HANDOVER'` via `recordAuditLog`, and responds with `200`.

#### `acknowledgeTransfer(req, res)` — [L432-L545](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L432-L545)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ actorName, notes, acknowledgementNotes }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, message: string, data: { transfer: Transfer, asset: Asset } }`
  - `400 Bad Request`: Transfer already `'Completed'` or `'Cancelled'`, or asset custodian changed since transfer creation
  - `404 Not Found`: Transfer record or underlying asset not found
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Finds `Transfer` by `_id` or `transferId` (`404` if missing) and rejects with `400` if status is `'Completed'` or `'Cancelled'`.
  2. Fetches `Asset.findById(transfer.assetId)` (`404` if missing).
  3. Enforces custodian concurrency check: verifies current `asset.empCode`/`asset.userName` still matches `transfer.fromEmpCode`/`transfer.fromEmployeeName`, returning `400` if custodian changed.
  4. Atomically updates `asset` fields to the destination employee (`userName`, `empCode`, `department`, `mailId`, optional `plant` from `destinationLocation`, `status = 'Assigned'`, `userStatus = 'Active'`, `workingCondition`, `receiptAcknowledged = true`, `receiptAcknowledgedAt`, `acknowledgementNotes`).
  5. Unshifts `'Acknowledged'` and `'Transferred'` events onto `asset.history` and saves `asset`.
  6. Marks `transfer.status = 'Completed'`, sets `acknowledgedBy`, `acknowledgementDate`, `acknowledgementNotes`, pushes `'Acknowledgement Received'` onto `transfer.history`, and saves `transfer`.
  7. Logs `'TRANSFER_COMPLETED'` via `recordAuditLog`, creates an `'Asset Transfer Completed'` `Notification`, and returns `200` with `{ transfer, asset }`.

#### `cancelTransfer(req, res)` — [L549-L615](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L549-L615)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id` and body `{ actorName, cancellationReason, reason }`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, message: string, data: Transfer }`
  - `400 Bad Request`: Transfer is already `'Completed'` or `'Cancelled'`
  - `404 Not Found`: `{ success: false, message: 'Transfer record not found' }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Finds `Transfer` by `_id` or `transferId` (`404` if missing) and rejects with `400` if already `'Completed'` or `'Cancelled'`.
  2. Transitions `transfer.status` to `'Cancelled'`, records `cancelledBy`, `cancelledDate`, `cancellationReason` (`cancellationReason || reason || 'Cancelled by administrator'`), pushes `'Transfer Cancelled'` onto `transfer.history`, and saves `transfer`.
  3. Fetches `Asset.findById(transfer.assetId)`; if found, unshifts `'Transfer Cancelled'` onto `asset.history` and saves `asset`.
  4. Logs `'TRANSFER_CANCELLED'` via `recordAuditLog` and returns `200` with the cancelled transfer.

#### `getAssetTransfers(req, res)` — [L619-L634](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L619-L634)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, count: number, data: Transfer[] }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Queries `Transfer.find` with `$or` matching `assetId` (if `id` is a 24-char hex ObjectId), `assetTag: id`, or `assetSerial: id`, sorted by `{ createdAt: -1 }`.
  2. Returns `200` with count and transfer history array.

#### `getEmployeeTransfers(req, res)` — [L638-L656](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/transferController.js#L638-L656)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`), `res` (Express response)
- **Returns / Output**:
  - `200 OK`: `{ success: true, count: number, data: Transfer[] }`
  - `500 Internal Server Error`: `{ success: false, message: string }`
- **Detailed Behavior**:
  1. Queries `Transfer.find` with `$or` matching `fromEmployeeId`, `toEmployeeId`, `fromEmpCode`, `toEmpCode`, `fromEmail`, or `toEmail` against `req.params.id`, sorted by `{ createdAt: -1 }`.
  2. Returns `200` with count and matching incoming/outgoing transfers.

---

### `server/controllers/permissionController.js`

[permissionController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/permissionController.js) provides Express controller handlers for managing the global role-permission matrix and per-user permission overrides. It integrates with the permission cache, role normalization, effective permission resolution, and audit logging utilities.

#### `getRolePermissionMatrix(req, res)` — [L16-L33](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/permissionController.js#L16-L33)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON with `{ success: true, matrix, modules, actions, data: { modules, actions, matrix } }`, or HTTP `500` JSON `{ success: false, message }` on error.
- **Detailed Behavior**:
  1. Calls `getCachedRolePermissions()` to retrieve the cached global role-permission matrix.
  2. Responds with status `200` containing `SYSTEM_MODULES`, `PERMISSION_ACTIONS`, and the fetched `permissions` matrix both at the top level and nested inside `data`.
  3. Catches any thrown error and returns HTTP `500` with `err.message`.

#### `updateRolePermissionMatrix(req, res)` — [L40-L97](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/permissionController.js#L40-L97)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.body.role`, `req.body.permissions`, `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message, data: existingDoc }`; HTTP `400` if targeting `Super Admin` or invalid `permissions` payload; HTTP `500` on error.
- **Detailed Behavior**:
  1. Extracts `{ role, permissions }` from `req.body` and normalizes `role` via `normalizeRole(role)`.
  2. Rejects updates to `'Super Admin'` with HTTP `400` (`'Super Admin permissions are complete and immutable.'`).
  3. Validates that `permissions` is a truthy object; otherwise returns HTTP `400` (`'Invalid permissions payload.'`).
  4. Queries `RolePermission.findOne({ role: normalizedRole })` and captures `oldPermissions` from `existingDoc?.permissions` or `DEFAULT_ROLE_PERMISSIONS[normalizedRole]`.
  5. Creates a new `RolePermission` document if none exists, or updates `existingDoc.permissions` and `existingDoc.updatedBy` (defaulting to `'Super Admin'` if `req.user?.name` is absent), then persists via `await existingDoc.save()`.
  6. Invalidates the cached matrix via `invalidatePermissionCache()`.
  7. Computes the diff using `calculateDiff(oldPermissions, permissions)` and writes an audit entry via `recordAuditLog()` with `action: 'PERMISSION_CHANGE'`, `module: 'System Settings'`, and `recordIdentifier: normalizedRole`.
  8. Returns HTTP `200` with the updated `existingDoc`.

#### `getUserPermissionsHandler(req, res)` — [L104-L140](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/permissionController.js#L104-L140)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`, `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: { userId, name, role, overrides, effective, modules, actions } }`; HTTP `403` if a standard user requests another user's permissions; HTTP `404` if user not found; HTTP `500` on error.
- **Detailed Behavior**:
  1. Extracts `targetUserId` from `req.params.id`, `callerId` from `String(req.user?.id || req.user?._id || '')`, and `callerRole` from `normalizeRole(req.user?.role)`.
  2. If `callerRole === 'User'` and `targetUserId !== callerId`, returns HTTP `403` (`'Forbidden: You can only view your own permissions.'`).
  3. Fetches the user via `User.findById(targetUserId).select('-password')`. Returns HTTP `404` if not found.
  4. Computes effective permissions with `await resolveUserPermissions(user)`.
  5. Returns HTTP `200` with `userId`, `name`, normalized `role`, `overrides` (`user.permissions || {}`), `effective`, `SYSTEM_MODULES`, and `PERMISSION_ACTIONS`.

#### `updateUserPermissionsHandler(req, res)` — [L147-L187](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/permissionController.js#L147-L187)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (Express request with `req.params.id`, `req.body.permissions`, `req.user`), `res` (Express response)
- **Returns / Output**: HTTP `200` JSON `{ success: true, message, data: { userId, overrides, effective } }`; HTTP `404` if user not found; HTTP `500` on error.
- **Detailed Behavior**:
  1. Looks up `User.findById(req.params.id)`. Returns HTTP `404` (`'User not found'`) if missing.
  2. Captures `oldOverrides` from `user.permissions` (calling `.toJSON()` if available, or defaulting to `{}`).
  3. Sets `user.permissions = permissions || {}` and saves via `await user.save()`.
  4. Computes `diff = calculateDiff(oldOverrides, permissions || {})` and records an audit log entry via `recordAuditLog()` with `action: 'PERMISSION_CHANGE'`, `module: 'User Management'`, `recordId: user._id`, and `recordIdentifier: user.email`.
  5. Recomputes effective permissions via `await resolveUserPermissions(user)`.
  6. Responds with HTTP `200` containing `userId`, `overrides`, and `effective`.

---

### `server/controllers/softwareController.js`

[softwareController.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js) implements CRUD Express controller functions for both Software licenses (`Software` model) and Network Infrastructure devices (`NetworkDevice` model).

#### `getSoftware(req, res)` — [L25-L32](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L25-L32)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: softwareList }`, or HTTP `500` JSON `{ success: false, message }`.
- **Detailed Behavior**: Queries `Software.find().sort({ softwareName: 1 })` to list all software records sorted alphabetically by `softwareName` and returns them with status `200`.

#### `getSoftwareById(req, res)` — [L34-L42](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L34-L42)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: software }`, HTTP `404` if not found, or HTTP `500` on error.
- **Detailed Behavior**: Calls `Software.findById(req.params.id)`. Returns HTTP `404` (`'Software license not found'`) if falsy, otherwise HTTP `200` with `software`.

#### `createSoftware(req, res)` — [L44-L51](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L44-L51)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`), `res`
- **Returns / Output**: HTTP `201` JSON `{ success: true, data: software, message }`, or HTTP `400` on error.
- **Detailed Behavior**: Creates a new record via `Software.create(req.body)` and responds with HTTP `201` and `'Software license created successfully'`. Catches validation/creation errors and returns HTTP `400`.

#### `updateSoftware(req, res)` — [L53-L61](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L53-L61)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`, `req.body`), `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: software, message }`, HTTP `404` if not found, or HTTP `500` on error.
- **Detailed Behavior**: Calls `Software.findByIdAndUpdate(req.params.id, req.body, { new: true })`. Returns HTTP `404` if no document matched, otherwise HTTP `200` with the updated record.

#### `deleteSoftware(req, res)` — [L63-L71](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L63-L71)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, message }`, HTTP `404` if not found, or HTTP `500` on error.
- **Detailed Behavior**: Deletes the record via `Software.findByIdAndDelete(req.params.id)`. Returns HTTP `404` if missing, or HTTP `200` with ``Software "${software.softwareName}" deleted successfully``.

#### `getNetworkDevices(req, res)` — [L77-L84](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L77-L84)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req`, `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: devices }`, or HTTP `500` on error.
- **Detailed Behavior**: Fetches all records from `NetworkDevice.find().sort({ hostname: 1 })` sorted alphabetically by `hostname` and returns HTTP `200`.

#### `getNetworkDeviceById(req, res)` — [L86-L94](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L86-L94)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: device }`, HTTP `404` if not found, or HTTP `500` on error.
- **Detailed Behavior**: Calls `NetworkDevice.findById(req.params.id)`. Returns HTTP `404` (`'Network device not found'`) if missing, otherwise HTTP `200`.

#### `createNetworkDevice(req, res)` — [L96-L103](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L96-L103)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.body`), `res`
- **Returns / Output**: HTTP `201` JSON `{ success: true, data: device, message }`, or HTTP `400` on error.
- **Detailed Behavior**: Calls `NetworkDevice.create(req.body)` and responds with HTTP `201` and `'Network device registered successfully'`. Catches errors with HTTP `400`.

#### `updateNetworkDevice(req, res)` — [L105-L113](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L105-L113)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`, `req.body`), `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, data: device, message }`, HTTP `404` if not found, or HTTP `500` on error.
- **Detailed Behavior**: Updates via `NetworkDevice.findByIdAndUpdate(req.params.id, req.body, { new: true })`. Returns HTTP `404` if not found, otherwise HTTP `200`.

#### `deleteNetworkDevice(req, res)` — [L115-L123](file:///D:/User%20Data/Desktop/asset-mgmt/server/controllers/softwareController.js#L115-L123)
- **Kind**: Async Express Controller
- **Parameters / Props**: `req` (`req.params.id`), `res`
- **Returns / Output**: HTTP `200` JSON `{ success: true, message }`, HTTP `404` if not found, or HTTP `500` on error.
- **Detailed Behavior**: Removes the device via `NetworkDevice.findByIdAndDelete(req.params.id)`. Returns HTTP `404` if missing, or HTTP `200` with ``Network node "${device.hostname}" removed successfully``.

---

### `server/scripts/backup_db.js`

[backup_db.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/backup_db.js) is a standalone CLI script that connects to PostgreSQL via Prisma, reads all rows across 17 database tables, and writes a timestamped JSON backup file to the `backups/` directory.

#### `createBackup()` — [L11-L57](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/backup_db.js#L11-L57)
- **Kind**: Async CLI Script Function (invoked immediately at [L59](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/backup_db.js#L59))
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`; writes `backups/postgres_backup_<timestamp>.json` on disk and logs progress to stdout, or exits with code `1` on failure.
- **Detailed Behavior**:
  1. Loads `server/.env` and connects to PostgreSQL via `connectDB()`. Throws if connection returns falsy.
  2. Ensures `../../backups` exists using `fs.mkdirSync(..., { recursive: true })` and builds an ISO timestamped filename (`postgres_backup_<timestamp>.json`).
  3. Iterates over 17 Prisma delegates (`asset`, `user`, `employee`, `department`, `location`, `vendor`, `software`, `networkDevice`, `maintenance`, `inward`, `transfer`, `auditLog`, `notification`, `purchaseOrder`, `invoice`, `masterSetting`, `rolePermission`), calling `delegate.findMany()` for each and storing the arrays in `backupData`.
  4. Serializes `backupData` with `JSON.stringify(backupData, null, 2)` and writes it synchronously to `backupFile`.
  5. Calls `disconnectDB()`. On any error, logs the message and calls `process.exit(1)`.

---

### `server/scripts/check_local_user.js`

[check_local_user.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/check_local_user.js) is a diagnostic CLI script that inspects all PostgreSQL `User` records and tests their hashed passwords against common default passwords.

#### `checkUser()` — [L4-L14](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/check_local_user.js#L4-L14)
- **Kind**: Async CLI Script Function (invoked immediately at [L16](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/check_local_user.js#L16))
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`; logs each user's metadata and `bcrypt.compare` boolean results to stdout.
- **Detailed Behavior**:
  1. Connects to PostgreSQL via `await connectDB()`.
  2. Queries all users with `await prisma.user.findMany()`.
  3. Loops over each user `u`, logging `u.email`, `u.username`, and `u.role`, followed by `bcrypt.compare` checks against `'admin123'`, `'Admin@123'`, and `'Password@321'`.
  4. Disconnects via `await disconnectDB()`.

---

### `server/scripts/clean_slate_reset.js`

[clean_slate_reset.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/clean_slate_reset.js) is a CLI maintenance script that wipes operational/transactional tables in PostgreSQL while preserving master configuration data (`users`, `locations`, and `departments`).

#### `cleanSlateReset()` — [L10-L62](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/clean_slate_reset.js#L10-L62)
- **Kind**: Async CLI Script Function (invoked immediately at [L64](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/clean_slate_reset.js#L64))
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`; prints a summary table of wiped counts and preserved master record counts.
- **Detailed Behavior**:
  1. Connects to PostgreSQL via `connectDB()`, throwing if connection fails.
  2. Iterates through 11 Prisma delegates (`asset`, `employee`, `transfer`, `maintenance`, `inward`, `notification`, `networkDevice`, `software`, `purchaseOrder`, `invoice`, `auditLog`).
  3. For each table, calls `delegate.count()`; if `countBefore > 0`, calls `delegate.deleteMany({})` and records `{ before, deleted, after: 0 }`. Errors on individual tables are caught and recorded as `{ error: err.message }`.
  4. Queries remaining counts on `prisma.user`, `prisma.location`, and `prisma.department`.
  5. Logs `console.table(results)` and preserved master counts, then calls `await disconnectDB()`. Top-level errors are caught and logged.

---

### `server/scripts/migrate_mongo_to_postgres.js`

[migrate_mongo_to_postgres.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/migrate_mongo_to_postgres.js) is a CLI migration script that reads a MongoDB JSON backup file and idempotently inserts missing records across 17 collections into PostgreSQL via the Mongoose-style model adapters.

#### `migrate()` — [L54-L108](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/migrate_mongo_to_postgres.js#L54-L108)
- **Kind**: Async CLI Script Function (invoked at [L110-L113](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/migrate_mongo_to_postgres.js#L110-L113) with a `.catch((err) => ...)` fatal error handler calling `process.exit(1)`)
- **Parameters / Props**: None (reads optional backup path from `process.argv[2]`, falling back to `DEFAULT_BACKUP_PATH`)
- **Returns / Output**: `Promise<void>`; logs per-collection migration counts via `console.table(summary)` or exits with code `1` on missing file/DB failure.
- **Detailed Behavior**:
  1. Checks `fs.existsSync(DEFAULT_BACKUP_PATH)` and exits with code `1` if missing; connects to PostgreSQL via `connectDB()` and exits with code `1` if unsuccessful.
  2. Parses the JSON backup file into `raw`.
  3. Iterates over the 17 configured entries in `COLLECTIONS` (`users`, `locations`, `departments`, `vendors`, `employees`, `softwares`, `networkdevices`, `assets`, `inwards`, `maintenances`, `transfers`, `purchaseorders`, `invoices`, `mastersettings`, `rolepermissions`, `notifications`, `auditlogs`).
  4. For each document, clones it into `cleanDoc` and removes `__v`. Checks for an existing record by `_id` (`Model.findOne({ _id: String(cleanDoc._id) })`) and, if not found and `uniqueField !== 'id'`, by `uniqueField`.
  5. Skips existing records (`skipped++`) or inserts via `await Model.create(cleanDoc)` (`inserted++`), catching and logging per-record errors (`failed++`).
  6. Prints `console.table(summary)` and calls `await disconnectDB()`.

---

### `server/scripts/regenerate_asset_tags.js`

[regenerate_asset_tags.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/regenerate_asset_tags.js) is a CLI utility script that recalculates and updates standardized department-based `assetNo` tags for every asset in PostgreSQL inside a single Prisma transaction.

#### `regenerateAllAssetTags()` — [L11-L67](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/regenerate_asset_tags.js#L11-L67)
- **Kind**: Async CLI Script Function (invoked at [L69-L72](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/regenerate_asset_tags.js#L69-L72) with a `.catch((err) => ...)` handler calling `process.exit(1)`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`; updates `assetNo` for all assets in PostgreSQL and logs summary and up to 12 sample mappings.
- **Detailed Behavior**:
  1. Connects to PostgreSQL via `connectDB()`, exiting with code `1` if connection fails.
  2. Inside a `try ... finally` block (which always calls `await disconnectDB()`), fetches all assets ordered by `[{ sn: 'asc' }, { createdAt: 'asc' }]` selecting `id`, `sn`, `assetNo`, `deviceType`, `category`, and `department`.
  3. Maintains `deptCounters` (`Map`) and `usedTags` (`Set`). For each asset, computes `deptCode = getDepartmentCode(asset.department)`, increments sequence `nextSeq`, and generates `newTag = formatDepartmentAssetTag(asset.deviceType, asset.department, nextSeq, asset.category)`, incrementing `nextSeq` in a `while` loop until `newTag.toUpperCase()` is unique in `usedTags`.
  4. Records `deptCounters`, `usedTags`, and pushes `{ id, oldTag, newTag, department, deviceType }` to `updates`.
  5. Applies all updates atomically via `await prisma.$transaction(updates.map((u) => prisma.asset.update({ where: { id: u.id }, data: { assetNo: u.newTag } })))`.
  6. Logs total updated assets, distinct department code count, and the first 12 tag transitions via `updates.slice(0, 12).forEach(...)`.

---

### `server/scripts/restore_assets.js`

[restore_assets.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/restore_assets.js) is a CLI script that reads hardware asset records from a local Excel workbook (`d:/User Data/Desktop/data for asset.xlsx`), reconciles employees, upserts assets into PostgreSQL, and recalculates employee `allocatedAssetsCount`.

#### `restore()` — [L16-L132](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/restore_assets.js#L16-L132)
- **Kind**: Async CLI Script Function (invoked at [L134](file:///D:/User%20Data/Desktop/asset-mgmt/server/scripts/restore_assets.js#L134) with `.catch(console.error)`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`; upserts assets, updates employee allocation counts, and logs inserted/updated/total asset counts.
- **Detailed Behavior**:
  1. Connects via `await connectDB()`.
  2. Reads `'Sheet1'` from `'d:/User Data/Desktop/data for asset.xlsx'` as a 2D array via `XLSX.utils.sheet_to_json(..., { header: 1, defval: '' })`.
  3. Builds deduplicated column `headers` from row 0 (naming empty headers `Column_<idx>`, mapping duplicate normalized `username` to `'User Name (Login)'`, and suffixing other duplicate headers).
  4. Iterates through data rows (`r >= 1`), skipping blank rows or single-cell sparse rows without columns 1, 2, or 4, and maps each row to an object of trimmed strings in `dataRows`.
  5. Loads all employees via `Employee.find({}).lean()` and determines `nextSn` from `Asset.findOne().sort({ sn: -1 })`.
  6. For each row in `dataRows`:
     - Normalizes the row via `normalizeExcelAssetRecord(dataRows[i], nextSn)`, skipping if falsy.
     - Matches an employee with `findMatchingEmployee(normalized.userName, normalized.department, allEmployees)`. If matched, populates `assignedEmployeeId`, `departmentId`, `locationId`, `userName`, `empCode`, `department`, `plant`, `mailId`, `officialNumber`, and sets `status` to `'Assigned'` when empty or `'Available'`. If unmatched, clears `assignedEmployeeId` and resets `empCode`/`status` to `'Available'` if `userName === 'Unassigned'` and status was assigned/allocated/in use.
     - Looks up existing assets first by `sr` (if valid and not starting with `'SR-'`), then by `{ plant, assetNo }`. Updates existing records with `Asset.findByIdAndUpdate(existing._id, { $set: normalized }, { new: true })` or creates new records via `Asset.create(normalized)` (incrementing `nextSn`).
  7. Aggregates assigned asset counts per `assignedEmployeeId` via `Asset.aggregate(...)` and updates `allocatedAssetsCount` across all employees via `Employee.bulkWrite(bulkOps)`.
  8. Logs `insertedCount`, `updatedCount`, and `Asset.countDocuments()`, then calls `await disconnectDB()`.

---

### `server/seed/demoSeed.js`

[demoSeed.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/seed/demoSeed.js) exports a comprehensive enterprise ITAM demo seeder that clears 11 collections/tables and populates realistic sample users, departments, locations, vendors, employees, software licenses, network devices, 52 hardware assets, maintenance tickets, audit logs, and notifications.

#### `seedComprehensiveITAMData()` — [L15-L322](file:///D:/User%20Data/Desktop/asset-mgmt/server/seed/demoSeed.js#L15-L322)
- **Kind**: Async Exported Seed Function
- **Parameters / Props**: None
- **Returns / Output**: `Promise<{ assetsCount, employeesCount, departmentsCount, locationsCount, vendorsCount, softwareCount, networkDevicesCount }>`
- **Detailed Behavior**:
  1. Clears all records across `User`, `Employee`, `Department`, `Location`, `Vendor`, `Software`, `NetworkDevice`, `Maintenance`, `AuditLog`, `Notification`, and `Asset` concurrently using `Promise.all(...deleteMany({}))`.
  2. Seeds 1 default IT Admin user (`admin@vitromed.com`), 5 `Department` records, 5 `Location` records, 5 `Vendor` records, 20 `Employee` records (`VIT-1001` through `VIT-1020`), 10 `Software` license records, and 10 `NetworkDevice` records.
  3. Generates 52 `Asset` documents across 8 categories (`Laptop`, `Desktop`, `Monitor`, `Server`, `Workstation`, `Printer`, `Network Switch`, `Tablet`) using `makesAndModels` specs, assigning the first 20 assets to the 20 seeded employees, setting specific assets to `'Under Maintenance'`, `'Retired'`, `'Reserved'`, `'In Stock'`, or `'Available'`, computing 3-year warranty dates and 75% depreciated `currentValue`, and building initial `history` arrays. Creates all 52 assets via `Asset.create(assetDocs)`.
  4. Seeds 3 `Maintenance` tickets (`MNT-2024-001` through `MNT-2024-003`), 5 `AuditLog` entries, and 4 `Notification` alerts.
  5. Logs completion summary and returns an object containing the created record counts.

---

### `server/seed/feedUserData.js`

[feedUserData.js](file:///D:/User%20Data/Desktop/asset-mgmt/server/seed/feedUserData.js) contains a hardcoded 124-item company workstation/laptop roster (`rawData`) and exports a seed routine to replace existing assets with those 124 production systems, sync the 25 company departments and Vitromed location, and log an audit entry. It can also be executed directly from the command line.

#### `feedRealUserData()` — [L141-L234](file:///D:/User%20Data/Desktop/asset-mgmt/server/seed/feedUserData.js#L141-L234)
- **Kind**: Async Exported Seed Function
- **Parameters / Props**: None
- **Returns / Output**: `Promise<number>` — resolves to the number of created/upserted asset records (`createdAssets.length`, i.e., `124`).
- **Detailed Behavior**:
  1. Wipes all existing assets via `await Asset.deleteMany({})`.
  2. Iterates over the 124 entries in `rawData`, generating padded `AST-VIT-XXXX` asset tags and `SR-VIT-XXXX` serial numbers.
  3. Derives `custodian` from `item.hostName` unless the hostname starts with `'PC-'`, contains `'-'`, or matches generic system names (`Audit`, `Auditor`, `cash`, `computax`, `reception`, `metalgate`, `storepc`, `trocar`, `design`, `jppl`, `Damper`, `Damperlab`, `Heico2`), in which case it defaults to `'Unassigned'`.
  4. Builds normalized asset objects with `plant: 'Vitromed'`, inferred `make`/`model`/specs based on `deviceType`, `status` (`'Assigned'` or `'Available'`), `vncPassword` remarks if present, and an initial `'Created'` history entry.
  5. Upserts each asset using `Asset.findOneAndUpdate({ assetNo: doc.assetNo }, { $set: doc }, { upsert: true, new: true, setDefaultsOnInsert: true })`.
  6. Syncs all 25 entries in `COMPANY_DEPARTMENTS` via `Department.findOneAndUpdate(..., { upsert: true })` with sequential `DEPT-XX` codes.
  7. Removes any `Location` other than `'Vitromed'` via `Location.deleteMany({ name: { $ne: 'Vitromed' } })` and upserts the `'Vitromed'` location record.
  8. Records a `'Bulk Data Ingestion'` entry in `AuditLog` and returns `createdAssets.length`.
  9. Additionally, when invoked directly via Node (`process.argv[1]?.includes('feedUserData.js')` at [L237-L247](file:///D:/User%20Data/Desktop/asset-mgmt/server/seed/feedUserData.js#L237-L247)), connects via `connectDB()`, runs `await feedRealUserData()`, and exits with `0` (or `1` if connection fails).

---

## Part 2: Frontend (`client/`)

### `client/vite.config.js`

[vite.config.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/vite.config.js) — Configures the Vite build tool and development server for the React frontend, enabling `@vitejs/plugin-react` on `0.0.0.0:5002` and proxying `/api` requests to `http://localhost:5001` with client IP forwarding.

#### `server.proxy['/api'].configure(proxy)` — [L17-L27](file:///D:/User%20Data/Desktop/asset-mgmt/client/vite.config.js#L17-L27)
- **Kind**: Proxy Configuration Callback
- **Parameters / Props**: `proxy` (http-proxy instance provided by Vite's dev server proxy)
- **Returns / Output**: `undefined` (registers an event listener on `proxy`)
- **Detailed Behavior**:
  1. Attaches a `'proxyReq'` event listener to the Vite HTTP proxy instance (`proxy.on('proxyReq', ...)`).

##### Inner Event Handler: `proxy.on('proxyReq', (proxyReq, req) => ...)` — [L18-L26](file:///D:/User%20Data/Desktop/asset-mgmt/client/vite.config.js#L18-L26)
- **Kind**: Event Handler (Proxy Request Listener)
- **Parameters / Props**: `proxyReq` (`http.ClientRequest` outgoing proxied request), `req` (`http.IncomingMessage` original incoming client request)
- **Returns / Output**: `undefined` (mutates `proxyReq` headers in-place)
- **Detailed Behavior**:
  1. Reads the client IP address from `req.socket?.remoteAddress || req.connection?.remoteAddress`.
  2. If an IP exists, strips an IPv6-mapped IPv4 prefix (`'::ffff:'`) via `clientIp.substring(7)`, and normalizes IPv6 loopback `'::1'` to `'127.0.0.1'`.
  3. Reads any existing `x-forwarded-for` header on `req.headers` and sets `x-forwarded-for` on `proxyReq` to either `existing + ', ' + clientIp` or `clientIp`.

---

### `client/src/main.jsx`

[main.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/main.jsx) — Client application bootstrap entry point that mounts `<App />` inside `<React.StrictMode>` on the `#root` DOM node and renders a fallback recovery screen if initialization throws an error.

No executable functions or React components are defined in this file; it executes top-level DOM mounting logic (`ReactDOM.createRoot(rootElement).render(...)`) inside a `try/catch` block ([L6-L29](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/main.jsx#L6-L29)). In the `catch` fallback UI ([L19-L27](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/main.jsx#L19-L27)), an inline DOM `onclick` attribute on the "Clear Cache & Reload" button ([L24](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/main.jsx#L24)) clears `localStorage` and `sessionStorage`, resets `window.location.hash`, and reloads the page.

---

### `client/src/context/AuthContext.jsx`

[AuthContext.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx) — Provides React authentication context, JWT session restoration, login/logout state management, role normalization, and granular module-level permission evaluation across the client application. Also exports `DEFAULT_ADMIN` ([L6-L12](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L6-L12)) and default export `AuthContext` ([L235](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L235)).

#### `AuthProvider({ children })` — [L14-L232](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L14-L232)
- **Kind**: React Functional Component (Context Provider)
- **Parameters / Props**: `{ children }` (`React.ReactNode` child components wrapped by the provider)
- **Returns / Output**: JSX `<AuthContext.Provider>` wrapping either a full-screen `"Verifying session..."` loading spinner overlay (while `initializing` is `true`) or `children`.
- **Detailed Behavior**:
  1. Initializes React state: `user` (`null`), `token` (lazy `useState` reading `localStorage.getItem('itam_token') || null` at [L17](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L17)), `initializing` (lazy `useState` set to `Boolean(localStorage.getItem('itam_token'))` at [L18](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L18)), and `loading` (`false`).
  2. Defines `refreshProfile`, `login`, `logout`, and `hasPermission`.
  3. Runs a `useEffect` ([L53-L60](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L53-L60)) on mount (and if `refreshProfile` changes) to validate any existing `itam_token` in `localStorage` via `refreshProfile()`, or immediately set `initializing` to `false` if no token exists.
  4. Computes derived authentication and role flags: `isAuthenticated` (`Boolean(user && token)`), `normalizedRole` (`'Super Admin'`, `'Admin'` for `'Admin'` or `'IT Admin'`, otherwise `'User'`), `isSuperAdmin`, `isAdmin`, and `isUserOnly`.
  5. Computes high-level capability convenience booleans (`canManageUsers`, `canManageMasterSettings`, `canViewAuditLogs`, `canExportAuditLogs`, `canManageAssets`, `canManageEmployees`, `canManageInward`, `canManageTransfers`, `canManageMaintenance`) using role checks and `hasPermission`.
  6. Exposes all state, actions, role flags, and capability flags through `<AuthContext.Provider value={...}>`.

##### Inner Function: `refreshProfile()` — [L22-L51](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L22-L51)
- **Kind**: Memoized Async Helper (`useCallback`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Object|null>` — resolves to the updated user object if valid, or `null`.
- **Detailed Behavior**:
  1. Reads `itam_token` from `localStorage`. If absent, clears `user` and `token` state, sets `initializing` to `false`, and returns `null`.
  2. Calls `api.getMe()` (`/api/auth/me`).
  3. If `res?.success && res?.user`, updates `user` and `token` state, persists `res.user` to `localStorage` under `'itam_user'`, and returns `res.user`.
  4. If the payload is invalid or `api.getMe()` throws (network failure, 401, 403, or expired token), calls `await logout()` to fail securely.
  5. In `finally`, sets `initializing` to `false` and returns `null` if no user was returned.

##### Inner Hook: `useEffect` (Session Bootstrap) — [L53-L60](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L53-L60)
- **Kind**: React Lifecycle Hook (`useEffect`)
- **Parameters / Props**: Dependencies `[refreshProfile]`
- **Returns / Output**: `undefined`
- **Detailed Behavior**:
  1. Checks `localStorage.getItem('itam_token')`. If present, calls `refreshProfile()`; otherwise sets `initializing` to `false`.

##### Inner Function: `login(email, password)` — [L62-L87](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L62-L87)
- **Kind**: Async Helper Function
- **Parameters / Props**: `email` (`string`), `password` (`string`)
- **Returns / Output**: `Promise<{ success: true, user: Object }>` on success; rethrows `Error` on failure.
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Calls `api.login(email, password)`.
  3. When `res?.success` is truthy, validates that both `res.user` and `res.token` exist (throwing `'Invalid authentication response from server.'` otherwise), stores them in React state and `localStorage` (`itam_user` and `itam_token`), and returns `{ success: true, user: res.user }`.
  4. If `res?.success` is falsy, throws `new Error(res?.message || 'Login failed')`.
  5. On any error in `catch`, clears `user` and `token` state, removes `itam_user` and `itam_token` from `localStorage`, and rethrows `err`.
  6. In `finally`, sets `loading` and `initializing` to `false`.

##### Inner Function: `logout()` — [L89-L99](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L89-L99)
- **Kind**: Async Helper Function
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `await api.logout()` inside an empty `try/catch` so client logout succeeds even if the backend request fails.
  2. Resets `user` and `token` state to `null`.
  3. Removes `itam_user`, `itam_token`, and `itam_active_page` from `localStorage`.
  4. Sets `initializing` to `false`.

##### Inner Function: `hasPermission(moduleName, action = 'VIEW')` — [L117-L145](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L117-L145)
- **Kind**: Memoized Helper Function (`useCallback`)
- **Parameters / Props**: `moduleName` (`string`), `action` (`string`, defaults to `'VIEW'`)
- **Returns / Output**: `boolean` indicating whether the current authenticated user is allowed to perform `action` on `moduleName`.
- **Detailed Behavior**:
  1. Returns `false` if `!isAuthenticated`, and `true` unconditionally if `isSuperAdmin`.
  2. Checks `user?.permissions`. If not defined, falls back to role-based heuristics:
     - For `isAdmin`: allows `'VIEW'` only on `'System Settings'`; allows `'VIEW'`, `'CREATE'`, `'UPDATE'` on `'User Management'`; allows all actions on all other modules.
     - For `isUserOnly`: allows `'VIEW'` on `'Dashboard'`, `'Asset Master'`, `'Inventory'`, and `'Audit Trail'`; allows `'VIEW'`/`'APPROVE'` on `'Asset Allocation'` and `'Asset Transfer'`; allows `'VIEW'`/`'UPDATE'` on `'Employee Profile'`; allows `'VIEW'`/`'CREATE'` on `'Maintenance'`; denies everything else.
  3. When `user?.permissions` exists, looks up `userPerms[moduleName] || []` and returns `true` if it includes `action` or `'MANAGE'`.

#### `useAuth()` — [L234](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/context/AuthContext.jsx#L234)
- **Kind**: Custom Hook
- **Parameters / Props**: None
- **Returns / Output**: The value provided by `AuthContext` via `useContext(AuthContext)`.
- **Detailed Behavior**:
  1. Wraps `useContext(AuthContext)` to give consuming components direct access to authentication state, user profile, permission helpers, and auth actions.

---

### `client/src/services/api.js`

[api.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js) — Enterprise REST API client wrapping `fetch` for all backend `/api/*` endpoints, exporting the unified `api` object (default export) as well as domain-specific wrapper objects (`assetApi`, `employeeApi`, `transferApi`, `maintenanceApi`, `inwardApi`, `orgApi`, `softwareApi`, `procurementApi`, `systemApi`).

#### `request(endpoint, options = {})` — [L8-L58](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L8-L58)
- **Kind**: Async Utility Function
- **Parameters / Props**: `endpoint` (`string`), `options` (`Object`, optional, supports `params`, `body`, `headers`, `method`, and extra `fetch` options)
- **Returns / Output**: `Promise<any>` — parsed JSON response payload from the server; throws an `Error` enriched with `.status` and `.data` on non-2xx HTTP status.
- **Detailed Behavior**:
  1. Builds the request URL: uses `endpoint` verbatim if it starts with `'http'`, otherwise prefixes it with `API_BASE` (`'/api'`).
  2. If `options.params` has keys, constructs a `URLSearchParams` query string skipping `undefined`, `null`, `''`, and `'All'` values, and appends it to `url`.
  3. In browser environments (`typeof window !== 'undefined'`), reads `itam_token` from `localStorage` and sets `Authorization: Bearer <token>`.
  4. Sets `'Content-Type': 'application/json'` automatically when `body` is a non-`FormData` object, merging `authHeaders` and `options.headers`.
  5. Serializes `body` with `JSON.stringify` when `body` is a non-`FormData` object.
  6. Executes `fetch(url, config)` and parses JSON via `response.json().catch(() => ({}))` ([L46](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L46)).
  7. If `!response.ok`, constructs `Error(data.message || data.error || 'HTTP <status>: <statusText>')`, attaches `err.status` and `err.data`, and throws `err`. Otherwise returns `data`.

#### `http.get(url, params, config)` — [L61](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L61)
- **Kind**: HTTP Client Method
- **Parameters / Props**: `url` (`string`), `params` (`Object`), `config` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Calls `request(url, { method: 'GET', params, ...config })`.

#### `http.post(url, body, config)` — [L62](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L62)
- **Kind**: HTTP Client Method
- **Parameters / Props**: `url` (`string`), `body` (`any`), `config` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Calls `request(url, { method: 'POST', body, ...config })`.

#### `http.put(url, body, config)` — [L63](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L63)
- **Kind**: HTTP Client Method
- **Parameters / Props**: `url` (`string`), `body` (`any`), `config` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Calls `request(url, { method: 'PUT', body, ...config })`.

#### `http.delete(url, config)` — [L64](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L64)
- **Kind**: HTTP Client Method
- **Parameters / Props**: `url` (`string`), `config` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Calls `request(url, { method: 'DELETE', ...config })`.

---

#### Unified `api` Object Methods — [L67-L334](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L67-L334)

##### `api.getHealth()` — [L69-L75](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L69-L75)
- **Kind**: Async API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Object>` — health response JSON or fallback `{ status: 'OFFLINE', database: { connected: false }, error: err.message }`.
- **Detailed Behavior**: Calls `http.get('/health')` and catches connection/HTTP errors to return a safe offline status object.

##### `api.clearAllData()` — [L76](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L76)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/assets/system/clear-all`.

##### `api.seedDemoData()` — [L77](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L77)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/seed/demo-data`.

##### `api.feedUserData()` — [L78](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L78)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/system/feed-user-data`.

##### `api.getStats()` — [L81](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L81)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/assets/stats/summary`.

##### `api.getStatsSummary()` — [L82-L84](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L82-L84)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Delegates to `this.getStats()`.

##### `api.getWarrantySummary()` — [L85-L88](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L85-L88)
- **Kind**: Async API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/warranty/summary` and returns `res.data || {}`.

##### `api.getAssets(params)` — [L89](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L89)
- **Kind**: API Method
- **Parameters / Props**: `params` (`Object`, optional query filters)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/assets` with `params`.

##### `api.getAssetById(id)` — [L90-L93](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L90-L93)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/assets/${id}` and returns `res.data || res`.

##### `api.createAsset(data)` — [L94](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L94)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets` with `data`.

##### `api.updateAsset(id, data)` — [L95](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L95)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/assets/${id}` with `data`.

##### `api.deleteAsset(id, actorName = 'IT Admin')` — [L96](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L96)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `actorName` (`string`, defaults to `'IT Admin'`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/assets/${id}` with query parameter `{ actorName }`.

##### `api.getAvailableAssets(params)` — [L97](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L97)
- **Kind**: API Method
- **Parameters / Props**: `params` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/assets/available` with `params`.

##### `api.allocateAssets(data)` — [L98](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L98)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/allocate` with `data`.

##### `api.assignAsset(id, data)` — [L99](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L99)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/${id}/assign` with `data`.

##### `api.returnAsset(id, data)` — [L100](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L100)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/${id}/return` with `data`.

##### `api.transferAsset(id, data)` — [L101](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L101)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/${id}/transfer` with `data`.

##### `api.returnFromMaintenance(id, data)` — [L102](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L102)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/${id}/maintenance-return` with `data`.

##### `api.retireAsset(id, data)` — [L103](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L103)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/${id}/retire` with `data`.

##### `api.acknowledgeAssetReceipt(id, data)` — [L104](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L104)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/${id}/acknowledge` with `data`.

##### `api.bulkImportAssets(items, overwrite = false, actor = 'IT Admin')` — [L105-L106](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L105-L106)
- **Kind**: API Method
- **Parameters / Props**: `items` (`Array`), `overwrite` (`boolean`, default `false`), `actor` (`string`, default `'IT Admin'`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/bulk-import` with body `{ items, overwrite, actor }`.

##### `api.seedSampleMasterRow()` — [L107](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L107)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/seed/sample-master-row`.

##### `api.getExportMasterCSVUrl()` — [L108](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L108)
- **Kind**: Utility Method
- **Parameters / Props**: None
- **Returns / Output**: `string` (`'/api/assets/export-master-csv'`)
- **Detailed Behavior**: Returns the static endpoint path for the master CSV export.

##### `api.exportAssetsCsv()` — [L109-L124](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L109-L124)
- **Kind**: Async API Download Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>` (triggers a browser file download)
- **Detailed Behavior**:
  1. Reads `itam_token` from `localStorage` and calls `fetch('/api/assets/export-master-csv', ...)` with the `Authorization: Bearer` header if present.
  2. Throws `new Error('Export failed: HTTP <status>')` if `!res.ok`.
  3. Converts the response to a `Blob`, creates an object URL, creates and clicks a temporary `<a>` element with filename `Company_Asset_Master_38_Cols_YYYY-MM-DD.csv`, removes the anchor, and revokes the object URL.

##### `api.getEmployees()` — [L127](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L127)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/employees`.

##### `api.getEmployeeById(id)` — [L128-L131](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L128-L131)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/employees/${id}` and returns `res.data || res`.

##### `api.createEmployee(data)` — [L132](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L132)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/employees` with `data`.

##### `api.createEmployeesBulk(employees, options = {})` — [L133](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L133)
- **Kind**: API Method
- **Parameters / Props**: `employees` (`Array`), `options` (`Object`, default `{}`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/employees/bulk` with `{ employees, ...options }`.

##### `api.updateEmployee(id, data)` — [L134](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L134)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/employees/${id}` with `data`.

##### `api.deleteEmployee(id)` — [L135](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L135)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/employees/${id}`.

##### `api.getEmployeeAssets(id)` — [L136-L139](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L136-L139)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Sends `GET /api/employees/${id}/assets` and returns `res.data || []`.

##### `api.getEmployeeHistory(id)` — [L140-L143](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L140-L143)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Sends `GET /api/employees/${id}/history` and returns `res.data || []`.

##### `api.offboardEmployee(id, data)` — [L144](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L144)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/employees/${id}/exit` with `data`.

##### `api.getDepartments()` — [L147](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L147)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/departments`.

##### `api.createDepartment(data)` — [L148](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L148)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/departments` with `data`.

##### `api.updateDepartment(id, data)` — [L149](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L149)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/departments/${id}` with `data`.

##### `api.deleteDepartment(id)` — [L150](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L150)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/departments/${id}`.

##### `api.getLocations()` — [L152](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L152)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/locations`.

##### `api.createLocation(data)` — [L153](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L153)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/locations` with `data`.

##### `api.updateLocation(id, data)` — [L154](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L154)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/locations/${id}` with `data`.

##### `api.deleteLocation(id)` — [L155](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L155)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/locations/${id}`.

##### `api.getVendors()` — [L157](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L157)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/vendors`.

##### `api.createVendor(data)` — [L158](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L158)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/vendors` with `data`.

##### `api.updateVendor(id, data)` — [L159](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L159)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/vendors/${id}` with `data`.

##### `api.deleteVendor(id)` — [L160](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L160)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/vendors/${id}`.

##### `api.getSoftware()` — [L163](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L163)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/software`.

##### `api.getSoftwareById(id)` — [L164-L167](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L164-L167)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/software/${id}` and returns `res.data || res`.

##### `api.createSoftware(data)` — [L168](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L168)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/software` with `data`.

##### `api.updateSoftware(id, data)` — [L169](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L169)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/software/${id}` with `data`.

##### `api.deleteSoftware(id)` — [L170](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L170)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/software/${id}`.

##### `api.getNetworkDevices()` — [L173](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L173)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/network-devices`.

##### `api.getNetworkDeviceById(id)` — [L174-L177](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L174-L177)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/network-devices/${id}` and returns `res.data || res`.

##### `api.createNetworkDevice(data)` — [L178](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L178)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/network-devices` with `data`.

##### `api.updateNetworkDevice(id, data)` — [L179](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L179)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/network-devices/${id}` with `data`.

##### `api.deleteNetworkDevice(id)` — [L180](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L180)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/network-devices/${id}`.

##### `api.getMaintenance(params)` — [L183](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L183)
- **Kind**: API Method
- **Parameters / Props**: `params` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/maintenance` with `params`.

##### `api.getMaintenanceById(id)` — [L184-L187](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L184-L187)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/maintenance/${id}` and returns `res.data || res`.

##### `api.createMaintenance(data)` — [L188](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L188)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/maintenance` with `data`.

##### `api.updateMaintenance(id, data)` — [L189](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L189)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/maintenance/${id}` with `data`.

##### `api.diagnoseMaintenance(id, data)` — [L190](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L190)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/maintenance/${id}/diagnose` with `data`.

##### `api.startRepairMaintenance(id, data)` — [L191](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L191)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/maintenance/${id}/start-repair` with `data`.

##### `api.qcMaintenance(id, data)` — [L192](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L192)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/maintenance/${id}/qc` with `data`.

##### `api.completeMaintenance(id, data)` — [L193](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L193)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/maintenance/${id}/complete` with `data`.

##### `api.cancelMaintenance(id, data)` — [L194](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L194)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/maintenance/${id}/cancel` with `data`.

##### `api.reportAssetIssue(id, data)` — [L195](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L195)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/${id}/report-issue` with `data`.

##### `api.getAssetMaintenanceHistory(id)` — [L196-L199](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L196-L199)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Sends `GET /api/assets/${id}/maintenance` and returns `res.data || []`.

##### `api.getEmployeeMaintenanceHistory(id)` — [L200-L203](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L200-L203)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Sends `GET /api/maintenance/employee/${id}` and returns `res.data || []`.

##### `api.resolveMaintenance(id, data)` — [L204](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L204)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/maintenance/${id}/resolve` with `data`.

##### `api.deleteMaintenance(id)` — [L205](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L205)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/maintenance/${id}`.

##### `api.getInwards(params)` — [L208](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L208)
- **Kind**: API Method
- **Parameters / Props**: `params` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/inward` with `params`.

##### `api.getInwardById(id)` — [L209-L212](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L209-L212)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/inward/${id}` and returns `res.data || res`.

##### `api.createInward(data)` — [L213](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L213)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/inward` with `data`.

##### `api.updateInward(id, data)` — [L214](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L214)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/inward/${id}` with `data`.

##### `api.verifyInwardAssets(id, data)` — [L215](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L215)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/inward/${id}/verify` with `data`.

##### `api.createAssetsFromInward(id, data)` — [L216](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L216)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/inward/${id}/create-assets` with `data`.

##### `api.deleteInward(id)` — [L217](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L217)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/inward/${id}`.

##### `api.getTransfers(params)` — [L220](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L220)
- **Kind**: API Method
- **Parameters / Props**: `params` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/transfers` with `params`.

##### `api.getTransferById(id)` — [L221-L224](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L221-L224)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/transfers/${id}` and returns `res.data || res`.

##### `api.createTransfer(data)` — [L225](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L225)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/transfers` with `data`.

##### `api.approveTransfer(id, data)` — [L226](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L226)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/transfers/${id}/approve` with `data`.

##### `api.handoverTransfer(id, data)` — [L227](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L227)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/transfers/${id}/handover` with `data`.

##### `api.acknowledgeTransfer(id, data)` — [L228](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L228)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/transfers/${id}/acknowledge` with `data`.

##### `api.cancelTransfer(id, data)` — [L229](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L229)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/transfers/${id}/cancel` with `data`.

##### `api.getAssetTransfers(id)` — [L230-L233](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L230-L233)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Sends `GET /api/assets/${id}/transfers` and returns `res.data || []`.

##### `api.getEmployeeTransfers(id)` — [L234-L237](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L234-L237)
- **Kind**: Async API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Sends `GET /api/transfers/employee/${id}` and returns `res.data || []`.

##### `api.getPurchaseOrders()` — [L240](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L240)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/procurement/orders`.

##### `api.createPurchaseOrder(data)` — [L241](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L241)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/procurement/orders` with `data`.

##### `api.updatePurchaseOrder(id, data)` — [L242](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L242)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/procurement/orders/${id}` with `data`.

##### `api.deletePurchaseOrder(id)` — [L243](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L243)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/procurement/orders/${id}`.

##### `api.getInvoices()` — [L245](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L245)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/procurement/invoices`.

##### `api.createInvoice(data)` — [L246](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L246)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/procurement/invoices` with `data`.

##### `api.updateInvoice(id, data)` — [L247](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L247)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/procurement/invoices/${id}` with `data`.

##### `api.deleteInvoice(id)` — [L248](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L248)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/procurement/invoices/${id}`.

##### `api.getAuditLogs()` (Legacy Definition — Overwritten at L306) — [L251-L254](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L251-L254)
- **Kind**: Async API Method (Shadowed)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Defined to call `GET /api/assets/audit-logs` and return `res.data || []`, though it is overwritten on the `api` object literal by the `getAuditLogs(params)` property at [L306](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L306).

##### `api.createAuditLog(data)` — [L255](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L255)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/audit-logs` with `data`.

##### `api.clearAuditLogs()` — [L256](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L256)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/assets/audit-logs/clear`.

##### `api.getNotifications()` — [L259-L262](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L259-L262)
- **Kind**: Async API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Array>`
- **Detailed Behavior**: Sends `GET /api/assets/notifications` and returns `res.data || []`.

##### `api.createNotification(data)` — [L263](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L263)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/assets/notifications` with `data`.

##### `api.markNotificationRead(id)` — [L264](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L264)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/assets/notifications/${id}/read`.

##### `api.markAllNotificationsRead()` — [L265](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L265)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/assets/notifications/read-all`.

##### `api.deleteNotification(id)` — [L266](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L266)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/assets/notifications/${id}`.

##### `api.clearNotifications()` — [L267](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L267)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/assets/notifications/clear-all`.

##### `api.getMasterSettings()` — [L270-L273](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L270-L273)
- **Kind**: Async API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/settings/master-data` and returns `res.data || {}`.

##### `api.updateMasterSettings(data)` — [L274](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L274)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/settings/master-data` with `data`.

##### `api.getSmtpSettings()` — [L275-L278](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L275-L278)
- **Kind**: Async API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `GET /api/settings/smtp` and returns `res.data || {}`.

##### `api.updateSmtpSettings(data)` — [L279](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L279)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/settings/smtp` with `data`.

##### `api.testSmtpSettings(data)` — [L280](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L280)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/settings/smtp/test` with `data`.

##### `api.login(email, password)` — [L283](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L283)
- **Kind**: API Method
- **Parameters / Props**: `email` (`string`), `password` (`string`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/auth/login` with `{ email, password }`.

##### `api.forgotPasswordOtp(identifier)` — [L284](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L284)
- **Kind**: API Method
- **Parameters / Props**: `identifier` (`string`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/auth/forgot-password` with `{ identifier }`.

##### `api.verifyResetOtp(identifier, otp)` — [L285](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L285)
- **Kind**: API Method
- **Parameters / Props**: `identifier` (`string`), `otp` (`string`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/auth/verify-otp` with `{ identifier, otp }`.

##### `api.resetPasswordWithOtp(identifier, otp, newPassword)` — [L286-L287](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L286-L287)
- **Kind**: API Method
- **Parameters / Props**: `identifier` (`string`), `otp` (`string`), `newPassword` (`string`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/auth/reset-password-otp` with `{ identifier, otp, newPassword }`.

##### `api.logout()` — [L288](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L288)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<Object>`
- **Detailed Behavior**: Sends `POST /api/auth/logout` and swallows errors via `.catch(() => ({}))` so client-side logout never rejects.

##### `api.getMe()` — [L289](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L289)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/auth/me`.

##### `api.changePassword(currentPassword, newPassword)` — [L290](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L290)
- **Kind**: API Method
- **Parameters / Props**: `currentPassword` (`string`), `newPassword` (`string`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/auth/change-password` with `{ currentPassword, newPassword }`.

##### `api.resetPassword(id, newPassword)` — [L291](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L291)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `newPassword` (`string`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/auth/reset-password/${id}` with `{ newPassword }`.

##### `api.getUserActivity(id)` — [L292](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L292)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/auth/users/${id}/activity`.

##### `api.getUsers()` — [L293](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L293)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/auth/users`.

##### `api.getUserById(id)` — [L294](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L294)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/auth/users/${id}`.

##### `api.createUser(data)` — [L295](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L295)
- **Kind**: API Method
- **Parameters / Props**: `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `POST /api/auth/users` with `data`.

##### `api.updateUser(id, data)` — [L296](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L296)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `data` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/auth/users/${id}` with `data`.

##### `api.deleteUser(id)` — [L297](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L297)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `DELETE /api/auth/users/${id}`.

##### `api.getPermissionMatrix()` — [L300](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L300)
- **Kind**: API Method
- **Parameters / Props**: None
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/permissions/matrix`.

##### `api.updatePermissionMatrix(role, permissions)` — [L301](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L301)
- **Kind**: API Method
- **Parameters / Props**: `role` (`string`), `permissions` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/permissions/matrix` with `{ role, permissions }`.

##### `api.getUserPermissions(id)` — [L302](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L302)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/auth/users/${id}/permissions`.

##### `api.updateUserPermissions(id, permissions)` — [L303](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L303)
- **Kind**: API Method
- **Parameters / Props**: `id` (`string|number`), `permissions` (`Object`)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `PUT /api/auth/users/${id}/permissions` with `{ permissions }`.

##### `api.getAuditLogs(params)` (Active Definition) — [L306](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L306)
- **Kind**: API Method
- **Parameters / Props**: `params` (`Object`, optional query filters)
- **Returns / Output**: `Promise<any>`
- **Detailed Behavior**: Sends `GET /api/audit-logs` with `params` (overwriting the earlier `getAuditLogs` property at [L251](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L251)).

##### `api.exportAuditLogsCsv(params = {})` — [L307-L325](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L307-L325)
- **Kind**: Async API Download Method
- **Parameters / Props**: `params` (`Object`, default `{}`)
- **Returns / Output**: `Promise<void>` (triggers a browser file download)
- **Detailed Behavior**:
  1. Builds query parameters `{ ...params, export: 'csv' }` via `URLSearchParams`.
  2. Reads `itam_token` from `localStorage` and sends `fetch('/api/audit-logs?' + query, ...)` with `Authorization: Bearer <token>` if present.
  3. Throws `new Error('Export failed: HTTP <status>')` if `!res.ok`.
  4. Reads the response as a `Blob`, creates an object URL, triggers a download of `ITAM_Audit_Trail_YYYY-MM-DD.csv` via a temporary `<a>` element, cleans up the element, and revokes the object URL.

##### Legacy Alias Methods on `api` — [L328-L333](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L328-L333)
- **`api.acknowledgeAsset(id, data)`** — [L328](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L328) (`API Alias Method`): Delegates `(id, data)` to `this.acknowledgeAssetReceipt(id, data)`.
- **`api.bulkImport(items, overwrite, actor)`** — [L329](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L329) (`API Alias Method`): Delegates `(items, overwrite, actor)` to `this.bulkImportAssets(items, overwrite, actor)`.
- **`api.seedSampleMaster()`** — [L330](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L330) (`API Alias Method`): Delegates to `this.seedSampleMasterRow()`.
- **`api.bulkImportEmployees(employees, options)`** — [L331](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L331) (`API Alias Method`): Delegates `(employees, options)` to `this.createEmployeesBulk(employees, options)`.
- **`api.employeeExit(id, exitData)`** — [L332](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L332) (`API Alias Method`): Delegates `(id, exitData)` to `this.offboardEmployee(id, exitData)`.
- **`api.verifyInward(id, data)`** — [L333](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L333) (`API Alias Method`): Delegates `(id, data)` to `this.verifyInwardAssets(id, data)`.

---

#### Domain API Wrapper Modules — [L337-L462](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L337-L462)

##### `assetApi` Wrapper Methods — [L337-L356](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L337-L356)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args` (forwarded to the corresponding `api.*` method)
- **Returns / Output**: Same `Promise` or `string` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `assetApi.getStats(...args)` ([L338](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L338)) -> `api.getStats(...args)`
  - `assetApi.getStatsSummary(...args)` ([L339](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L339)) -> `api.getStatsSummary(...args)`
  - `assetApi.getWarrantySummary(...args)` ([L340](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L340)) -> `api.getWarrantySummary(...args)`
  - `assetApi.getAssets(...args)` ([L341](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L341)) -> `api.getAssets(...args)`
  - `assetApi.getAssetById(...args)` ([L342](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L342)) -> `api.getAssetById(...args)`
  - `assetApi.createAsset(...args)` ([L343](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L343)) -> `api.createAsset(...args)`
  - `assetApi.updateAsset(...args)` ([L344](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L344)) -> `api.updateAsset(...args)`
  - `assetApi.deleteAsset(...args)` ([L345](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L345)) -> `api.deleteAsset(...args)`
  - `assetApi.getAvailableAssets(...args)` ([L346](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L346)) -> `api.getAvailableAssets(...args)`
  - `assetApi.allocateAssets(...args)` ([L347](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L347)) -> `api.allocateAssets(...args)`
  - `assetApi.assignAsset(...args)` ([L348](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L348)) -> `api.assignAsset(...args)`
  - `assetApi.returnAsset(...args)` ([L349](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L349)) -> `api.returnAsset(...args)`
  - `assetApi.retireAsset(...args)` ([L350](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L350)) -> `api.retireAsset(...args)`
  - `assetApi.acknowledgeAsset(...args)` ([L351](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L351)) -> `api.acknowledgeAssetReceipt(...args)`
  - `assetApi.bulkImport(...args)` ([L352](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L352)) -> `api.bulkImportAssets(...args)`
  - `assetApi.seedSampleMaster(...args)` ([L353](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L353)) -> `api.seedSampleMasterRow(...args)`
  - `assetApi.getExportMasterCSVUrl(...args)` ([L354](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L354)) -> `api.getExportMasterCSVUrl(...args)`
  - `assetApi.exportAssetsCsv(...args)` ([L355](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L355)) -> `api.exportAssetsCsv(...args)`

##### `employeeApi` Wrapper Methods — [L358-L368](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L358-L368)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `employeeApi.getEmployees(...args)` ([L359](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L359)) -> `api.getEmployees(...args)`
  - `employeeApi.getEmployeeById(...args)` ([L360](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L360)) -> `api.getEmployeeById(...args)`
  - `employeeApi.createEmployee(...args)` ([L361](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L361)) -> `api.createEmployee(...args)`
  - `employeeApi.bulkImportEmployees(...args)` ([L362](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L362)) -> `api.createEmployeesBulk(...args)`
  - `employeeApi.updateEmployee(...args)` ([L363](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L363)) -> `api.updateEmployee(...args)`
  - `employeeApi.deleteEmployee(...args)` ([L364](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L364)) -> `api.deleteEmployee(...args)`
  - `employeeApi.getEmployeeAssets(...args)` ([L365](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L365)) -> `api.getEmployeeAssets(...args)`
  - `employeeApi.getEmployeeHistory(...args)` ([L366](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L366)) -> `api.getEmployeeHistory(...args)`
  - `employeeApi.employeeExit(...args)` ([L367](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L367)) -> `api.offboardEmployee(...args)`

##### `transferApi` Wrapper Methods — [L370-L380](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L370-L380)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `transferApi.getTransfers(...args)` ([L371](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L371)) -> `api.getTransfers(...args)`
  - `transferApi.getTransferById(...args)` ([L372](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L372)) -> `api.getTransferById(...args)`
  - `transferApi.createTransfer(...args)` ([L373](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L373)) -> `api.createTransfer(...args)`
  - `transferApi.approveTransfer(...args)` ([L374](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L374)) -> `api.approveTransfer(...args)`
  - `transferApi.handoverTransfer(...args)` ([L375](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L375)) -> `api.handoverTransfer(...args)`
  - `transferApi.acknowledgeTransfer(...args)` ([L376](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L376)) -> `api.acknowledgeTransfer(...args)`
  - `transferApi.cancelTransfer(...args)` ([L377](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L377)) -> `api.cancelTransfer(...args)`
  - `transferApi.getAssetTransfers(...args)` ([L378](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L378)) -> `api.getAssetTransfers(...args)`
  - `transferApi.getEmployeeTransfers(...args)` ([L379](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L379)) -> `api.getEmployeeTransfers(...args)`

##### `maintenanceApi` Wrapper Methods — [L382-L397](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L382-L397)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `maintenanceApi.getMaintenance(...args)` ([L383](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L383)) -> `api.getMaintenance(...args)`
  - `maintenanceApi.getMaintenanceById(...args)` ([L384](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L384)) -> `api.getMaintenanceById(...args)`
  - `maintenanceApi.createMaintenance(...args)` ([L385](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L385)) -> `api.createMaintenance(...args)`
  - `maintenanceApi.updateMaintenance(...args)` ([L386](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L386)) -> `api.updateMaintenance(...args)`
  - `maintenanceApi.diagnoseMaintenance(...args)` ([L387](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L387)) -> `api.diagnoseMaintenance(...args)`
  - `maintenanceApi.startRepairMaintenance(...args)` ([L388](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L388)) -> `api.startRepairMaintenance(...args)`
  - `maintenanceApi.qcMaintenance(...args)` ([L389](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L389)) -> `api.qcMaintenance(...args)`
  - `maintenanceApi.completeMaintenance(...args)` ([L390](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L390)) -> `api.completeMaintenance(...args)`
  - `maintenanceApi.cancelMaintenance(...args)` ([L391](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L391)) -> `api.cancelMaintenance(...args)`
  - `maintenanceApi.reportAssetIssue(...args)` ([L392](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L392)) -> `api.reportAssetIssue(...args)`
  - `maintenanceApi.getAssetMaintenanceHistory(...args)` ([L393](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L393)) -> `api.getAssetMaintenanceHistory(...args)`
  - `maintenanceApi.getEmployeeMaintenanceHistory(...args)` ([L394](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L394)) -> `api.getEmployeeMaintenanceHistory(...args)`
  - `maintenanceApi.resolveMaintenance(...args)` ([L395](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L395)) -> `api.resolveMaintenance(...args)`
  - `maintenanceApi.deleteMaintenance(...args)` ([L396](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L396)) -> `api.deleteMaintenance(...args)`

##### `inwardApi` Wrapper Methods — [L399-L407](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L399-L407)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `inwardApi.getInwards(...args)` ([L400](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L400)) -> `api.getInwards(...args)`
  - `inwardApi.getInwardById(...args)` ([L401](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L401)) -> `api.getInwardById(...args)`
  - `inwardApi.createInward(...args)` ([L402](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L402)) -> `api.createInward(...args)`
  - `inwardApi.updateInward(...args)` ([L403](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L403)) -> `api.updateInward(...args)`
  - `inwardApi.verifyInward(...args)` ([L404](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L404)) -> `api.verifyInwardAssets(...args)`
  - `inwardApi.createAssetsFromInward(...args)` ([L405](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L405)) -> `api.createAssetsFromInward(...args)`
  - `inwardApi.deleteInward(...args)` ([L406](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L406)) -> `api.deleteInward(...args)`

##### `orgApi` Wrapper Methods — [L409-L422](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L409-L422)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `orgApi.getDepartments(...args)` ([L410](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L410)) -> `api.getDepartments(...args)`
  - `orgApi.createDepartment(...args)` ([L411](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L411)) -> `api.createDepartment(...args)`
  - `orgApi.updateDepartment(...args)` ([L412](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L412)) -> `api.updateDepartment(...args)`
  - `orgApi.deleteDepartment(...args)` ([L413](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L413)) -> `api.deleteDepartment(...args)`
  - `orgApi.getLocations(...args)` ([L414](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L414)) -> `api.getLocations(...args)`
  - `orgApi.createLocation(...args)` ([L415](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L415)) -> `api.createLocation(...args)`
  - `orgApi.updateLocation(...args)` ([L416](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L416)) -> `api.updateLocation(...args)`
  - `orgApi.deleteLocation(...args)` ([L417](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L417)) -> `api.deleteLocation(...args)`
  - `orgApi.getVendors(...args)` ([L418](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L418)) -> `api.getVendors(...args)`
  - `orgApi.createVendor(...args)` ([L419](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L419)) -> `api.createVendor(...args)`
  - `orgApi.updateVendor(...args)` ([L420](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L420)) -> `api.updateVendor(...args)`
  - `orgApi.deleteVendor(...args)` ([L421](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L421)) -> `api.deleteVendor(...args)`

##### `softwareApi` Wrapper Methods — [L424-L433](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L424-L433)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `softwareApi.getSoftware(...args)` ([L425](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L425)) -> `api.getSoftware(...args)`
  - `softwareApi.createSoftware(...args)` ([L426](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L426)) -> `api.createSoftware(...args)`
  - `softwareApi.updateSoftware(...args)` ([L427](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L427)) -> `api.updateSoftware(...args)`
  - `softwareApi.deleteSoftware(...args)` ([L428](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L428)) -> `api.deleteSoftware(...args)`
  - `softwareApi.getNetworkDevices(...args)` ([L429](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L429)) -> `api.getNetworkDevices(...args)`
  - `softwareApi.createNetworkDevice(...args)` ([L430](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L430)) -> `api.createNetworkDevice(...args)`
  - `softwareApi.updateNetworkDevice(...args)` ([L431](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L431)) -> `api.updateNetworkDevice(...args)`
  - `softwareApi.deleteNetworkDevice(...args)` ([L432](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L432)) -> `api.deleteNetworkDevice(...args)`

##### `procurementApi` Wrapper Methods — [L435-L444](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L435-L444)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `procurementApi.getPurchaseOrders(...args)` ([L436](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L436)) -> `api.getPurchaseOrders(...args)`
  - `procurementApi.createPurchaseOrder(...args)` ([L437](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L437)) -> `api.createPurchaseOrder(...args)`
  - `procurementApi.updatePurchaseOrder(...args)` ([L438](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L438)) -> `api.updatePurchaseOrder(...args)`
  - `procurementApi.deletePurchaseOrder(...args)` ([L439](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L439)) -> `api.deletePurchaseOrder(...args)`
  - `procurementApi.getInvoices(...args)` ([L440](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L440)) -> `api.getInvoices(...args)`
  - `procurementApi.createInvoice(...args)` ([L441](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L441)) -> `api.createInvoice(...args)`
  - `procurementApi.updateInvoice(...args)` ([L442](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L442)) -> `api.updateInvoice(...args)`
  - `procurementApi.deleteInvoice(...args)` ([L443](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L443)) -> `api.deleteInvoice(...args)`

##### `systemApi` Wrapper Methods — [L446-L462](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L446-L462)
- **Kind**: Modular API Wrapper Functions (`(...args) => ...`)
- **Parameters / Props**: `...args`
- **Returns / Output**: Same `Promise` return value as the delegated `api` method.
- **Detailed Behavior**: Forwards calls to `api`:
  - `systemApi.getHealth(...args)` ([L447](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L447)) -> `api.getHealth(...args)`
  - `systemApi.getAuditLogs(...args)` ([L448](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L448)) -> `api.getAuditLogs(...args)`
  - `systemApi.createAuditLog(...args)` ([L449](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L449)) -> `api.createAuditLog(...args)`
  - `systemApi.clearAuditLogs(...args)` ([L450](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L450)) -> `api.clearAuditLogs(...args)`
  - `systemApi.getNotifications(...args)` ([L451](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L451)) -> `api.getNotifications(...args)`
  - `systemApi.createNotification(...args)` ([L452](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L452)) -> `api.createNotification(...args)`
  - `systemApi.markNotificationRead(...args)` ([L453](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L453)) -> `api.markNotificationRead(...args)`
  - `systemApi.markAllNotificationsRead(...args)` ([L454](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L454)) -> `api.markAllNotificationsRead(...args)`
  - `systemApi.deleteNotification(...args)` ([L455](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L455)) -> `api.deleteNotification(...args)`
  - `systemApi.clearNotifications(...args)` ([L456](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L456)) -> `api.clearNotifications(...args)`
  - `systemApi.getMasterSettings(...args)` ([L457](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L457)) -> `api.getMasterSettings(...args)`
  - `systemApi.updateMasterSettings(...args)` ([L458](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L458)) -> `api.updateMasterSettings(...args)`
  - `systemApi.clearAllData(...args)` ([L459](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L459)) -> `api.clearAllData(...args)`
  - `systemApi.seedDemoData(...args)` ([L460](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L460)) -> `api.seedDemoData(...args)`
  - `systemApi.feedUserData(...args)` ([L461](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/services/api.js#L461)) -> `api.feedUserData(...args)`

---

### `client/src/App.jsx`

[App.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx) is the root frontend application module for the IT Asset Management (ITAM) client. It configures top-level providers (error boundary, authentication, and toast notifications), manages authentication gating, centralizes enterprise asset/organization data loading, enforces role-based page navigation, and orchestrates page views and global action modals.

#### `getInitialActivePage()` — [L43-L51](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L43-L51)
- **Kind**: Arrow-Function Helper
- **Parameters / Props**: None
- **Returns / Output**: `string` — The initial active page identifier.
- **Detailed Behavior**:
  1. Checks if `window` is defined (browser environment).
  2. Reads `window.location.hash`, strips the leading `#`, and trims whitespace; if non-empty, returns the hash value.
  3. Otherwise checks `localStorage.getItem('itam_active_page')`; if present, returns the stored page ID.
  4. Falls back to `'dashboard'` if neither source yields a value.

#### `ITAMApp()` — [L53-L1087](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L53-L1087)
- **Kind**: React Functional Component
- **Parameters / Props**: None
- **Returns / Output**: JSX rendering `<AppLayout>` (with `<Sidebar>`, `<Header>`, and the active page view) along with conditional global modals (`EmployeeProfileModal`, `AssetDetailsModal`, `AssetAllocationModal`, `TransferForm`, `ReturnModal`, `EditAssetModal`, `QuickMaintenanceModal`, `MaintenanceReturnModal`, `RetireAssetModal`, inline Delete Asset confirmation modal, `AssetLabelModal`, and `BulkImportExportModal`).
- **Detailed Behavior**:
  1. Reads auth context (`user`, `isSuperAdmin`, `isAdmin`, `isUserOnly`, `canManageUsers`, `canViewAuditLogs`) via `useAuth()` and toast helpers via `useToast()`.
  2. Initializes navigation state (`activePage`, `globalSearch`, `mobileNavOpen`), enterprise dataset states (`assets`, `stats`, `employees`, `departments`, `locations`, `vendors`, `software`, `networkDevices`, `notifications`, `dbConnected`, `loading`), and modal selection states (`selectedAssetForDetails`, `detailsInitialTab`, `selectedEmployeeForProfile`, `selectedAssetForAssign`, `selectedAssetForTransfer`, `selectedAssetForReturn`, `selectedAssetForEdit`, `selectedAssetForMaintenance`, `selectedAssetForMaintenanceReturn`, `selectedAssetForRetire`, `selectedAssetForLabel`, `assetToDelete`, `showBulkImportModal`).
  3. Registers synchronization and RBAC `useEffect` hooks, data-fetching `loadData` callback with a 20-second health-check interval, and category-count `useMemo`.
  4. Computes `isAssetListingPage = activePage.startsWith('assets-')`, builds `sidebar` (`<Sidebar>`) and `header` (`<Header>`) elements, and switches `content` across all supported `activePage` routes:
     - `'dashboard'` or unknown fallback pages -> `<Dashboard>`
     - `'inventory-all'` -> `<InventoryView>`
     - `'inward-register'` / `'procurement-all'` -> `<InwardRegister>`
     - `'assets-*'` -> Asset Inventory page header (with Excel template download button and `+ Inward Asset` button) + `<AssetTable>` filtered by `getAssetCategoryFilter()`
     - `'asset-add'` -> `<Addasset>`
     - `'asset-assign'` -> Allocation header + `<AssetTable>`
     - `'asset-transfer'` -> `<TransferRegister>`
     - `'asset-return'` -> Return handover header + `<AssetTable>`
     - `'asset-maintenance'` -> `<MaintenanceRegister>`
     - `'asset-warranty'` -> `<WarrantyView>`
     - `'org-employees'`, `'org-departments'`, `'org-locations'`, `'org-vendors'` -> `<OrganizationView>`
     - `'employee-self-service'` -> `<EmployeeSelfService>`
     - `'software-inventory'` / `'software-licenses'` -> `<SoftwareManagement>`
     - `'network-devices'` -> `<NetworkManagement>`
     - `'reports'` -> `<ReportsView>`
     - `'audit-logs'` -> `<AuditLogView>`
     - `'user-management'` -> `<UserManagement>` when `canManageUsers` is truthy, otherwise an `Access Denied` card
     - `'settings-master'` -> `<SettingsView>` when `isSuperAdmin` is truthy, otherwise a `Super Admin Restricted` card
  5. Renders all global modals outside `<AppLayout>` based on their respective selection states.

##### Inner Functions, Hooks, and Handlers of `ITAMApp`

- **`setActivePage(page)`** — [L60-L68](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L60-L68)
  - **Kind**: `useCallback` State Setter Helper
  - **Parameters / Props**: `page` (`string`) — Target page identifier.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Updates `activePage` React state via `setActivePageState(page)`, persists `page` to `localStorage` under `'itam_active_page'`, and updates `window.location.hash` if it does not already match `#${page}`.

- **`useEffect` (Hash Change Listener) & `handleHashChange()`** — [L71-L81](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L71-L81) (inner `handleHashChange` at [L72-L78](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L72-L78))
  - **Kind**: `useEffect` Hook / Inner Event Handler
  - **Parameters / Props**: None (`activePage` dependency)
  - **Returns / Output**: Cleanup function removing the `hashchange` listener.
  - **Detailed Behavior**: Subscribes to `window`'s `'hashchange'` event so browser back/forward navigation updates `activePageState` and `'itam_active_page'` in `localStorage` whenever the URL hash changes to a non-empty value different from `activePage`.

- **`useEffect` (URL Hash & Storage Sync)** — [L84-L91](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L84-L91)
  - **Kind**: `useEffect` Hook
  - **Parameters / Props**: None (`activePage` dependency)
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Ensures `window.location.hash` and `localStorage.getItem('itam_active_page')` remain synchronized with `activePage` on initial render and subsequent updates.

- **`useEffect` (Bulk Inward Shortcut)** — [L94-L99](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L94-L99)
  - **Kind**: `useEffect` Hook
  - **Parameters / Props**: None (`activePage`, `setActivePage` dependencies)
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Intercepts navigation to `'assets-bulk'`, opens `BulkImportExportModal` (`setShowBulkImportModal(true)`), and redirects `activePage` to `'assets-all'`.

- **`useEffect` (RBAC Navigation Guard)** — [L102-L114](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L102-L114)
  - **Kind**: `useEffect` Hook
  - **Parameters / Props**: None (`isUserOnly`, `isSuperAdmin`, `activePage`, `setActivePage` dependencies)
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Restricts `isUserOnly` users to `['dashboard', 'employee-self-service', 'audit-logs']` (redirecting any other route to `'dashboard'`), and blocks non-`isSuperAdmin` users from `'settings-master'` by redirecting to `'dashboard'`.

- **`loadData()`** — [L145-L220](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L145-L220)
  - **Kind**: Async `useCallback` Data Loader
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>`
  - **Detailed Behavior**:
    1. Sets `loading` to `true`.
    2. Executes 10 concurrent API calls via `Promise.allSettled`: `api.getHealth()`, `api.getAssets()`, `api.getStatsSummary()`, `api.getEmployees()`, `api.getDepartments()`, `api.getLocations()`, `api.getVendors()`, `api.getSoftware()`, `api.getNetworkDevices()`, and `api.getNotifications()`.
    3. Determines `dbConnected` (`isOnline`) based on health (`database?.connected` or `status === 'OK'`), stats (`data?.dbConnected` or `success`), or a non-empty assets response.
    4. For each fulfilled promise, extracts the array or `.data` payload and updates the corresponding React state (`assets`, `stats`, `employees`, `departments`, `locations`, `vendors`, `software`, `networkDevices`, `notifications`).
    5. Logs any unexpected error via `console.warn` and resets `loading` to `false` in `finally`.

- **`useEffect` (Initial Load & Health Polling)** — [L222-L233](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L222-L233)
  - **Kind**: `useEffect` Hook
  - **Parameters / Props**: None (`loadData` dependency)
  - **Returns / Output**: Cleanup function clearing the polling interval.
  - **Detailed Behavior**: Calls `loadData()` on mount and starts a `setInterval` every 20,000 ms (20 seconds) calling `api.getHealth()`, setting `dbConnected(true)` if `h?.database?.connected` or `h?.status === 'OK'` (silently ignoring errors).

- **`countsByCategory`** — [L236-L288](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L236-L288)
  - **Kind**: `useMemo` Computed Map
  - **Parameters / Props**: None (`assets` dependency)
  - **Returns / Output**: `Record<string, number>` — Map of device types and fleet aggregate keys (`CCTV`, `Network`, `MobileTotal`, `PowerTotal`) to counts.
  - **Detailed Behavior**: Iterates over `assets`, increments `map[a.deviceType || 'Other']`, and evaluates keyword/type predicates against `category`, `pcGroup`, `hostName`, `userName`, and `deviceType` to increment aggregate fleet badges for `CCTV`, `Network`, `MobileTotal`, and `PowerTotal`.

- **`handleAssetUpdated(updatedAsset)`** — [L291-L304](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L291-L304)
  - **Kind**: Event / Mutation Handler
  - **Parameters / Props**: `updatedAsset` (`object | object[]`) — Single updated asset document or an array of updated asset documents.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Optimistically updates `assets` state by mapping over `_id` (supporting both array batch updates and single-object merge). If `selectedAssetForDetails` matches the updated `_id`, merges the new fields into `selectedAssetForDetails` as well. Finally calls `loadData()` to refresh all datasets from the server.

- **`handleDeleteAsset(asset)`** — [L307-L309](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L307-L309)
  - **Kind**: Event Handler
  - **Parameters / Props**: `asset` (`object`) — Asset record selected for deletion.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Stores the target asset in `assetToDelete` state (`setAssetToDelete(asset)`), triggering the delete confirmation modal.

- **`getAssetCategoryFilter()`** — [L312-L333](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L312-L333)
  - **Kind**: Helper Function
  - **Parameters / Props**: None
  - **Returns / Output**: `string` — Filter key passed to `<AssetTable categoryFilter={...} />`.
  - **Detailed Behavior**: Maps `activePage` values (`'assets-laptops'`, `'assets-desktops'`, `'assets-servers'`, `'assets-monitors'`, `'assets-network'`, `'assets-cctv'`, `'assets-printers'`, `'assets-tablets'`) to themselves, returning `'All'` for `'assets-all'` or any other page.

- **`getAssetCategoryLabel()`** — [L335-L356](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L335-L356)
  - **Kind**: Helper Function
  - **Parameters / Props**: None
  - **Returns / Output**: `string` — Human-readable device category title prefix.
  - **Detailed Behavior**: Maps `activePage` values to display labels (`'Laptop'`, `'Desktop'`, `'Server'`, `'Monitor'`, `'Network Infrastructure'`, `'CCTV & Surveillance'`, `'Printer & Scanner'`, `'Mobile & Tablet'`), defaulting to `'Hardware'`.

- **Notable Inline Handlers inside `ITAMApp` JSX**:
  - **Excel Template Download `onClick`** — [L478-L481](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L478-L481): Calls `downloadInwardExcelTemplate({ filename: 'Inward_Assets_Upload_Template.xlsx', includeSamples: true })` and displays a success toast.
  - **`Addasset` `onAssetCreated(newAsset)`** — [L551-L555](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L551-L555): Prepends `newAsset` to `assets` if provided, calls `loadData()`, and navigates to `'assets-all'`.
  - **`EmployeeProfileModal` `onViewAsset(asset)`** — [L930-L934](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L930-L934): Closes the employee profile modal and opens `AssetDetailsModal` on the `'overview'` tab for `asset`.
  - **`AssetAllocationModal` `onSuccess(allocated)`** — [L967-L970](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L967-L970): Closes `AssetAllocationModal` and forwards `allocated` to `handleAssetUpdated(allocated)`.
  - **Delete Asset Confirmation `onClick`** — [L1055-L1064](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L1055-L1064): Async handler that calls `await api.deleteAsset(assetToDelete._id)`, shows a success toast, clears `assetToDelete`, and refreshes data via `loadData()`, or displays an error toast with `err.message` on failure.

#### `AppContent()` — [L1089-L1095](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L1089-L1095)
- **Kind**: React Functional Component
- **Parameters / Props**: None
- **Returns / Output**: JSX — `<LoginPage />` if unauthenticated, otherwise `<ITAMApp />`.
- **Detailed Behavior**: Reads `user` from `useAuth()`. When `user` is falsy, renders `<LoginPage />`; once authenticated, renders `<ITAMApp />`.

#### `App()` — [L1097-L1107](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/App.jsx#L1097-L1107)
- **Kind**: Default-Exported React Functional Component
- **Parameters / Props**: None
- **Returns / Output**: JSX — Root provider tree wrapping `<AppContent />`.
- **Detailed Behavior**: Wraps `<AppContent />` in `<ErrorBoundary>`, `<AuthProvider>`, and `<ToastProvider>` to provide application-wide error handling, authentication context, and toast notifications.

---

### `client/src/utils/assetTag.js`

[assetTag.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js)

Provides device-type and department code mapping tables and utilities for formatting and sequentially generating collision-free asset tags (`AST-<TYPE>-<DEPT>-<NNN>`).

#### `normalizeLabel(value)` — [L95-L102](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js#L95-L102)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `value` (any)
- **Returns / Output**: `string` — normalized lowercase label string.
- **Detailed Behavior**:
  1. Converts `value` (defaulting falsy inputs to `''`) via `String(value || '')`, trims leading/trailing whitespace, and converts to lowercase.
  2. Normalizes spacing around parentheses by replacing `\s*\(\s*` with `' ('` and `\s+\)` with `')'`.
  3. Collapses consecutive whitespace characters (`\s+`) into a single space.

#### `buildFallbackCode(label, fallback)` — [L104-L116](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js#L104-L116)
- **Kind**: Internal Helper Function
- **Parameters / Props**: `label` (any), `fallback` (`string`)
- **Returns / Output**: `string` — derived uppercase short code or `fallback`.
- **Detailed Behavior**:
  1. Converts `label` to uppercase, replaces non-alphanumeric/non-space characters (`[^A-Z0-9\s]`) with spaces, trims, splits on whitespace, and filters out empty tokens.
  2. If no words remain (`words.length === 0`), returns `fallback`.
  3. If there is a single word, returns its first 3 characters (`words[0].slice(0, 3)`).
  4. For multiple words, builds `initials` from the first character of each word. If `initials.length >= 2`, uses `initials`; otherwise joins all words (`words.join('')`). Truncates the result to at most 4 characters.

#### `getAssetTypeCode(deviceType, category = '')` — [L121-L129](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js#L121-L129)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `deviceType` (`string`), `category = ''` (`string`)
- **Returns / Output**: `string` — uppercase short asset-type code (e.g., `'LAP'`, `'SRV'`, `'AST'`).
- **Detailed Behavior**:
  1. Normalizes `deviceType` with `normalizeLabel` and returns `ASSET_TYPE_CODE_MAP[norm]` if present.
  2. Otherwise normalizes `category` with `normalizeLabel` and returns `ASSET_TYPE_CODE_MAP[catNorm]` if present.
  3. Falls back to `buildFallbackCode(deviceType || category, 'AST')`.

#### `getDepartmentCode(department)` — [L134-L139](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js#L134-L139)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `department` (`string`)
- **Returns / Output**: `string` — uppercase short department code (e.g., `'ADM'`, `'IT'`, `'GEN'`).
- **Detailed Behavior**:
  1. Normalizes `department` using `normalizeLabel`.
  2. Returns `'GEN'` immediately if the normalized value is empty.
  3. Returns `DEPARTMENT_CODE_MAP[norm]` if mapped; otherwise returns `buildFallbackCode(department, 'GEN')`.

#### `formatDepartmentAssetTag(deviceType, department, serialNumber, category = '')` — [L144-L149](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js#L144-L149)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `deviceType` (`string`), `department` (`string`), `serialNumber` (`number | string`), `category = ''` (`string`)
- **Returns / Output**: `string` — formatted tag in the form `AST-<TYPE>-<DEPT>-<NNN>`.
- **Detailed Behavior**:
  1. Resolves `typeCode` via `getAssetTypeCode(deviceType, category)` and `deptCode` via `getDepartmentCode(department)`.
  2. Converts `serialNumber` to a number, clamps it to a minimum of `1` (`Math.max(1, Number(serialNumber) || 1)`), and zero-pads it to at least 3 digits with `padStart(3, '0')`.
  3. Returns `` `AST-${typeCode}-${deptCode}-${padded}` ``.

#### `generateNextDepartmentAssetTag({ deviceType = 'Laptop', category = '', department = 'General', existingAssets = [], offset = 0 })` — [L154-L189](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/assetTag.js#L154-L189)
- **Kind**: Exported Utility Function
- **Parameters / Props**: Destructured options object: `deviceType = 'Laptop'`, `category = ''`, `department = 'General'`, `existingAssets = []`, `offset = 0`
- **Returns / Output**: `string` — next sequential, non-colliding asset tag.
- **Detailed Behavior**:
  1. Resolves `deptCode = getDepartmentCode(department)` and constructs a case-insensitive regex `^AST-[A-Z0-9]+-${deptCode}-(\d+)$`.
  2. Iterates through `existingAssets`:
     - Records every non-empty `asset.assetNo` (trimmed and uppercased) into a `taken` `Set`.
     - If `getDepartmentCode(asset?.department) === deptCode`, increments `deptCount` and tests `asset.assetNo` against `tagPattern` to track the highest numeric suffix in `maxSerial`.
  3. Computes `candidateNum = Math.max(maxSerial, deptCount) + 1 + offset` and formats an initial candidate tag via `formatDepartmentAssetTag`.
  4. Loops while `taken.has(tag.toUpperCase())`, incrementing `candidateNum` and regenerating `tag` until an unused tag is found, then returns `tag`.

---

### `client/src/utils/date.js`

[date.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/date.js)

Contains date/time formatting helpers (including `Asia/Kolkata` IST formatting and HTML input formatting) and date expiration/remaining-days calculation utilities.

#### `formatDate(dateVal, options = {})` — [L5-L26](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/date.js#L5-L26)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `dateVal` (`Date | string | number`), `options = {}` (`{ month?: string }`)
- **Returns / Output**: `string` — formatted date string (`DD/MM/YYYY` or `DD MMM YYYY`), `'-'` if falsy, or `String(dateVal)` on invalid date/error.
- **Detailed Behavior**:
  1. Returns `'-'` if `dateVal` is falsy.
  2. Parses `new Date(dateVal)`; if `isNaN(d.getTime())`, returns `String(dateVal)`.
  3. If `options.month === 'short'`, formats using `d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })`.
  4. Otherwise manually pads day (`getDate()`), month (`getMonth() + 1`), and `getFullYear()` and returns `` `${day}/${month}/${year}` ``.
  5. Catches any exception and returns `String(dateVal)`.

#### `formatDateTimeIST(dateVal, includeSeconds = true)` — [L28-L66](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/date.js#L28-L66)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `dateVal` (`Date | string | number`), `includeSeconds = true` (`boolean`)
- **Returns / Output**: `string` — formatted IST date-time string (`DD-MMM-YYYY hh:mm(:ss) AM/PM IST`), `'-'` if falsy, or `String(dateVal)` if invalid.
- **Detailed Behavior**:
  1. Returns `'-'` if `dateVal` is falsy; parses `new Date(dateVal)` and returns `String(dateVal)` if invalid.
  2. Creates an `Intl.DateTimeFormat('en-GB', ...)` configured for `timeZone: 'Asia/Kolkata'`, 2-digit day/hour/minute (and optional `second`), `month: 'short'`, `year: 'numeric'`, and `hour12: true`.
  3. Extracts `day`, `month`, `year`, `hour`, `minute`, `second`, and uppercased `dayPeriod` via `formatter.formatToParts(d)`.
  4. Assembles the time portion with or without seconds based on `includeSeconds` and returns `` `${day}-${month}-${year} ${timeStr} IST` ``.
  5. Catches errors and falls back to `String(dateVal)`.

#### `formatDateTime(dateVal)` — [L68-L70](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/date.js#L68-L70)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `dateVal` (`Date | string | number`)
- **Returns / Output**: `string` — IST date-time string without seconds.
- **Detailed Behavior**:
  1. Delegates directly to `formatDateTimeIST(dateVal, false)`.

#### `formatDateInput(dateVal)` — [L72-L84](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/date.js#L72-L84)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `dateVal` (`Date | string | number`)
- **Returns / Output**: `string` — `YYYY-MM-DD` string suitable for `<input type="date">`, or `''` if empty/invalid.
- **Detailed Behavior**:
  1. Returns `''` if `dateVal` is falsy or produces an invalid `Date`.
  2. Extracts local `year`, zero-padded `month` (`getMonth() + 1`), and zero-padded `day` (`getDate()`) and returns `` `${year}-${month}-${day}` ``.
  3. Returns `''` on exception.

#### `isDateExpired(dateVal)` — [L86-L95](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/date.js#L86-L95)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `dateVal` (`Date | string | number`)
- **Returns / Output**: `boolean` — `true` if `dateVal` timestamp is strictly earlier than current time; otherwise `false`.
- **Detailed Behavior**:
  1. Returns `false` if `dateVal` is falsy.
  2. Compares `new Date(dateVal).getTime() < new Date().getTime()` inside a `try/catch`, returning `false` on error.

#### `getDaysRemaining(dateVal)` — [L97-L107](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/date.js#L97-L107)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `dateVal` (`Date | string | number`)
- **Returns / Output**: `number | null` — whole days remaining (via `Math.ceil`), or `null` if `dateVal` is falsy or an error occurs.
- **Detailed Behavior**:
  1. Returns `null` if `dateVal` is falsy.
  2. Computes `target.getTime() - now.getTime()` and divides by `1000 * 60 * 60 * 24`, rounding up with `Math.ceil`.
  3. Returns `null` if an exception is thrown.

---

### `client/src/utils/employeeAssets.js`

[employeeAssets.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/employeeAssets.js)

Determines which hardware assets are currently assigned to a given employee using relational ID matching with legacy employee-code and name fallbacks.

#### `getEmployeeAssets(emp, allAssets = [])` — [L2-L51](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/employeeAssets.js#L2-L51)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `emp` (`object`), `allAssets = []` (`Array<object>`)
- **Returns / Output**: `Array<object>` — filtered list of assets currently assigned to `emp`.
- **Detailed Behavior**:
  1. Returns `[]` immediately if `!emp`, `!allAssets`, or `allAssets.length === 0`.
  2. Extracts `empDbId` (`String(emp._id)`), lowercased/trimmed `empCode` (`emp.employeeId || emp.empCode`), and lowercased/trimmed `empName` (`emp.name`).
  3. Strips non-alphanumeric characters (`[^a-z0-9]`) from `empCode` and `empName` into `normEmpCode` and `normEmpName` (unless considered N/A by `isNA`).
  4. Filters `allAssets` with the following rules per asset `a`:
     - Excludes assets whose trimmed lowercase `status` is `'available'`, `'retired'`, or `'disposed'`.
     - **Primary relational match**: If `a.assignedEmployeeId` exists, extracts its string ID (handling both populated objects with `_id` and plain IDs). If `empDbId` is present, returns `aEmpId === empDbId`. If `a.assignedEmployeeId` is set (meaning linked to someone else or `empDbId` missing), returns `false`.
     - **Legacy fallback 1 (Employee Code)**: For unlinked assets, normalizes `a.empCode` (if not `isNA`) by removing non-alphanumeric characters and returns `true` if it equals `normEmpCode`.
     - **Legacy fallback 2 (User Name)**: For unlinked assets, normalizes `a.userName` (if not `isNA`) by removing non-alphanumeric characters and returns `true` if it equals `normEmpName`.
     - Otherwise returns `false`.

  - ##### `isNA(val)` — [L8-L8](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/employeeAssets.js#L8-L8)
    - **Kind**: Inner Arrow Helper Function (inside `getEmployeeAssets`)
    - **Parameters / Props**: `val` (`string`)
    - **Returns / Output**: `boolean`
    - **Detailed Behavior**: Returns `true` if `val` is falsy or matches one of `['unassigned', 'n/a', 'na', 'none', '-', 'null']`.

---

### `client/src/utils/excelTemplate.js`

[excelTemplate.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/excelTemplate.js)

Defines column schemas, realistic sample rows, and field instructions for bulk inward asset and employee roster imports, and exports functions to generate and download `.xlsx` and `.csv` templates using SheetJS (`xlsx`).

#### `downloadInwardExcelTemplate({ filename = 'Inward_Assets_Upload_Template.xlsx', includeSamples = true } = {})` — [L266-L290](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/excelTemplate.js#L266-L290)
- **Kind**: Exported Utility Function
- **Parameters / Props**: Destructured options object (default `{}`): `filename = 'Inward_Assets_Upload_Template.xlsx'`, `includeSamples = true`
- **Returns / Output**: `void` (triggers browser file download via `XLSX.writeFile`).
- **Detailed Behavior**:
  1. Creates a new workbook `wb` via `XLSX.utils.book_new()`.
  2. Sheet 1 (`'Inward_Upload_Template'`): Creates an empty sheet with `MASTER_38_COLUMNS` headers, sets column widths to `Math.max(col.length + 4, 18)`, and appends it to `wb`.
  3. Sheet 2 (`'Sample_Data_Examples'`, when `includeSamples` is truthy): Converts `SAMPLE_MASTER_ROWS` using `MASTER_38_COLUMNS` headers, sets column widths to `Math.max(col.length + 4, 20)`, and appends it to `wb`.
  4. Sheet 3 (`'Instructions_and_Guide'`): Converts `INWARD_INSTRUCTIONS` to a sheet with fixed column widths `[30, 80, 20]` and appends it to `wb`.
  5. Writes and downloads the workbook to `filename` via `XLSX.writeFile(wb, filename)`.

#### `downloadInwardCSVTemplate({ filename = 'Inward_Assets_Upload_Template.csv', includeSample = false } = {})` — [L295-L309](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/excelTemplate.js#L295-L309)
- **Kind**: Exported Utility Function
- **Parameters / Props**: Destructured options object (default `{}`): `filename = 'Inward_Assets_Upload_Template.csv'`, `includeSample = false`
- **Returns / Output**: `void` (triggers browser CSV file download).
- **Detailed Behavior**:
  1. Selects `[SAMPLE_MASTER_ROWS[0]]` if `includeSample` is truthy, otherwise `[]`.
  2. Converts `rows` with `MASTER_38_COLUMNS` headers to a worksheet and serializes it to CSV with `XLSX.utils.sheet_to_csv(ws)`.
  3. Creates a `Blob` (`text/csv;charset=utf-8;`), generates an object URL with `URL.createObjectURL`, creates a temporary `<a>` element with `download = filename`, invokes `.click()`, and revokes the object URL.

#### `downloadEmployeeExcelTemplate({ filename = 'Vitromed_Bulk_Employees_Template.xlsx', includeSamples = true } = {})` — [L401-L425](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/excelTemplate.js#L401-L425)
- **Kind**: Exported Utility Function
- **Parameters / Props**: Destructured options object (default `{}`): `filename = 'Vitromed_Bulk_Employees_Template.xlsx'`, `includeSamples = true`
- **Returns / Output**: `void` (triggers browser `.xlsx` download).
- **Detailed Behavior**:
  1. Creates a new workbook `wb`.
  2. Sheet 1 (`'Employee_Upload_Template'`): Blank sheet with `EMPLOYEE_COLUMNS` headers and column widths `Math.max(col.length + 5, 20)`.
  3. Sheet 2 (`'Sample_Data_Examples'`, when `includeSamples` is truthy): Sheet populated from `SAMPLE_EMPLOYEE_ROWS` with `EMPLOYEE_COLUMNS` headers and widths `Math.max(col.length + 5, 22)`.
  4. Sheet 3 (`'Instructions_and_Guide'`): Sheet populated from `EMPLOYEE_INSTRUCTIONS` with column widths `[22, 75, 18]`.
  5. Writes and downloads the workbook via `XLSX.writeFile(wb, filename)`.

#### `downloadEmployeeCSVTemplate({ filename = 'Vitromed_Bulk_Employees_Template.csv', includeSample = true } = {})` — [L430-L444](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/excelTemplate.js#L430-L444)
- **Kind**: Exported Utility Function
- **Parameters / Props**: Destructured options object (default `{}`): `filename = 'Vitromed_Bulk_Employees_Template.csv'`, `includeSample = true`
- **Returns / Output**: `void` (triggers browser `.csv` download).
- **Detailed Behavior**:
  1. Uses `SAMPLE_EMPLOYEE_ROWS` if `includeSample` is truthy, otherwise `[]`.
  2. Builds a worksheet with `EMPLOYEE_COLUMNS` headers and converts it to CSV via `XLSX.utils.sheet_to_csv`.
  3. Wraps the CSV string in a UTF-8 `Blob`, creates an object URL, triggers download through a synthetic `<a>` click, and revokes the object URL.

---

### `client/src/utils/format.js`

[format.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/format.js)

Provides general text/currency formatting helpers and a browser document/attachment opener for data URLs and external file URLs.

#### `formatMakeModel(make, model)` — [L5-L8](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/format.js#L5-L8)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `make` (`string`), `model` (`string`)
- **Returns / Output**: `string` — combined make and model, single available value, or `'-'`.
- **Detailed Behavior**:
  1. If both `make` and `model` are truthy, returns `` `${make} ${model}` ``.
  2. Otherwise returns `make || model || '-'`.

#### `formatCurrency(amount, currencySymbol = '₹')` — [L10-L15](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/format.js#L10-L15)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `amount` (`number | string`), `currencySymbol = '₹'` (`string`)
- **Returns / Output**: `string` — Indian locale formatted currency string, `'-'` if empty, or `String(amount)` if non-numeric.
- **Detailed Behavior**:
  1. Returns `'-'` when `amount` is `undefined`, `null`, or `''`.
  2. Coerces `amount` with `Number(amount)`; if `isNaN(num)`, returns `String(amount)`.
  3. Formats `num.toLocaleString('en-IN')` prefixed with `currencySymbol` and a space.

#### `truncateText(str, maxLength = 30)` — [L17-L21](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/format.js#L17-L21)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `str` (`string`), `maxLength = 30` (`number`)
- **Returns / Output**: `string` — truncated string ending in `'...'`, original string, or `''`.
- **Detailed Behavior**:
  1. Returns `''` if `str` is falsy.
  2. Returns `str` unchanged if `str.length <= maxLength`.
  3. Otherwise returns `str.substring(0, maxLength - 3) + '...'`.

#### `capitalize(str)` — [L23-L26](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/format.js#L23-L26)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `str` (`string`)
- **Returns / Output**: `string` — string with first character uppercased, or `''`.
- **Detailed Behavior**:
  1. Returns `''` if `str` is falsy.
  2. Uppercases `str.charAt(0)` and concatenates `str.slice(1)`.

#### `openAttachmentDocument(doc)` — [L28-L67](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/format.js#L28-L67)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `doc` (`string | { fileUrl?: string, fileName?: string }`)
- **Returns / Output**: `void` (opens a new tab/window or triggers file download).
- **Detailed Behavior**:
  1. Exits early if `!doc`.
  2. Resolves `fileUrl` (either `doc` directly if string, or `doc.fileUrl`) and `fileName` (`doc.fileName` if object, else `'document'`); exits if `!fileUrl`.
  3. If `fileUrl.startsWith('data:')`:
     - Parses MIME type from the data URL header (defaulting to `'application/octet-stream'`), decodes the Base64 payload via `atob` into a `Uint8Array`, constructs a `Blob`, and creates a `blobUrl` with `URL.createObjectURL`.
     - Attempts `window.open(blobUrl, '_blank')`. If blocked/null, creates a temporary `<a>` element with `href = blobUrl` and `download = fileName`, appends it to `document.body`, clicks it, and removes it.
  4. Otherwise (non-data URL), calls `window.open(fileUrl, '_blank')`.
  5. On any error, logs to `console.error` and falls back to creating, clicking, and removing a download `<a>` element pointing to `fileUrl`.

---

### `client/src/utils/pdfRender.js`

[pdfRender.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/pdfRender.js)

Configures `pdfjs-dist` worker initialization and provides utilities to convert Base64 data URLs to `Blob`s, render the first page of a PDF data URL onto a `<canvas>` as a PNG data URL, and print PDF or image invoices/bills.

#### `dataUrlToBlob(dataUrl)` — [L15-L25](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/pdfRender.js#L15-L25)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `dataUrl` (`string`)
- **Returns / Output**: `Blob` — binary Blob reconstructed from a Base64 data URL.
- **Detailed Behavior**:
  1. Splits `dataUrl` on `';base64,'` and extracts the MIME content type from `parts[0].split(':')[1]` (defaulting to `'application/octet-stream'`).
  2. Decodes `parts[1]` with `window.atob`, copies character codes into a `Uint8Array`, and returns `new Blob([uInt8Array], { type: contentType })`.

#### `renderPdfToImageDataUrl(pdfDataUrl, scale = 2)` — [L31-L67](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/pdfRender.js#L31-L67)
- **Kind**: Exported Async Utility Function
- **Parameters / Props**: `pdfDataUrl` (`string`), `scale = 2` (`number`)
- **Returns / Output**: `Promise<string | null>` — PNG data URL (`image/png`) of the first PDF page, or `null` if invalid/empty/error.
- **Detailed Behavior**:
  1. Returns `null` if `!pdfDataUrl` or it does not start with `'data:application/pdf'`.
  2. Extracts the Base64 segment after `','`; returns `null` if missing.
  3. Decodes the Base64 string via `window.atob` into a `Uint8Array`.
  4. Loads the PDF using `pdfjsLib.getDocument({ data: bytes }).promise`. If `pdfDoc.numPages < 1`, returns `null`.
  5. Retrieves page 1 (`pdfDoc.getPage(1)`), computes `page.getViewport({ scale })`, creates an offscreen `<canvas>` sized to `viewport.width` × `viewport.height`, and awaits `page.render({ canvasContext: ctx, viewport }).promise`.
  6. Returns `canvas.toDataURL('image/png')`.
  7. Logs any errors via `console.error` and returns `null`.

#### `printBillDirectly(invoiceUrl, asset = {})` — [L73-L245](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/pdfRender.js#L73-L245)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `invoiceUrl` (`string`), `asset = {}` (`object`)
- **Returns / Output**: `void` (opens print/preview window or hidden print iframe).
- **Detailed Behavior**:
  1. Returns immediately if `!invoiceUrl`.
  2. Builds a descriptive `title` from `asset.make`, `asset.model`, and `asset.assetNo || asset.sr || 'Asset'`.
  3. **PDF branch** (`invoiceUrl.startsWith('data:application/pdf') || invoiceUrl.endsWith('.pdf')`):
     - Converts `invoiceUrl` to a `Blob` via `dataUrlToBlob` and creates a `blobUrl` with `URL.createObjectURL`.
     - Opens `blobUrl` in a new tab (`window.open(blobUrl, '_blank')`) and focuses it if allowed.
     - If popup-blocked (`!printWin`), injects a hidden `0×0` fixed `<iframe>` pointing to `blobUrl`, attaches an `iframe.onload` handler (`L97-L102`) that waits 600ms via `setTimeout` and invokes `iframe.contentWindow?.focus()` and `iframe.contentWindow?.print()`.
     - On error, logs to `console.error` and falls back to `window.open(invoiceUrl, '_blank')`.
  4. **Image branch**:
     - Opens a blank popup window (`window.open('', '_blank')`); if blocked, falls back to `window.open(invoiceUrl, '_blank')`.
     - Writes a complete A4 portrait styled HTML document ("VITROMED HEALTHCARE — Official IT Hardware Invoice Scan • Annexure Copy") containing asset metadata (`make`, `model`, `assetNo`, `sr`, `billCopyDate`/`billNo`, `userName`, `department`, `plant`, `vendorName`/`vendor`) and an `<img>` whose `onload` attribute calls `window.print()`.
     - Calls `printWindow.document.close()`.

---

### `client/src/utils/warrantyUtils.js`

[warrantyUtils.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/warrantyUtils.js)

Computes standardized warranty/AMC expiration statuses, UI badge styling metadata, and aggregate expiry counts across asset lists.

#### `getWarrantyStatus(warrantyEndDate)` — [L6-L88](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/warrantyUtils.js#L6-L88)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `warrantyEndDate` (`Date | string | number`)
- **Returns / Output**: `object` — `{ status, badgeClass, color, bg, border, daysLeft, label, isCritical }`.
- **Detailed Behavior**:
  1. If `!warrantyEndDate`, returns neutral status `'none'` (`label: 'No Expiry Set'`, `daysLeft: null`, `isCritical: false`).
  2. Parses `new Date(warrantyEndDate)`; if invalid (`isNaN(end.getTime())`), returns neutral status `'invalid'` (`label: 'Invalid Date'`, `daysLeft: null`, `isCritical: false`).
  3. Computes `diffDays = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))`.
  4. Classifies `diffDays` into one of four states:
     - `diffDays < 0`: `status: 'expired'`, `badgeClass: 'badge-expired'`, red palette (`#ef4444`), `label: 'Expired (<N>d ago)'`, `isCritical: true`.
     - `diffDays <= 30`: `status: 'urgent'`, `badgeClass: 'badge-urgent'`, orange palette (`#f97316`), `label: '<N>d left (Urgent)'`, `isCritical: true`.
     - `diffDays <= 60`: `status: 'warning'`, `badgeClass: 'badge-warning'`, yellow palette (`#eab308`), `label: '<N>d left'`, `isCritical: false`.
     - `diffDays > 60`: `status: 'active'`, `badgeClass: 'badge-active'`, green palette (`#10b981`), `label: '<N>d (Active)'`, `isCritical: false`.

#### `countExpiringWarranties(assets = [])` — [L90-L111](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/utils/warrantyUtils.js#L90-L111)
- **Kind**: Exported Arrow Utility Function
- **Parameters / Props**: `assets = []` (`Array<object>`)
- **Returns / Output**: `object` — `{ expired, urgent, warning, active, criticalTotal }`.
- **Detailed Behavior**:
  1. Initializes counters `expired`, `urgent`, `warning`, and `active` to `0`.
  2. Iterates over `assets`, calls `getWarrantyStatus(asset.warrantyEndDate)` for each, and increments the counter matching `info.status` (`'expired'`, `'urgent'`, `'warning'`, or `'active'`).
  3. Returns the four counts along with `criticalTotal: expired + urgent`.

---

### `client/src/config/assetSpecificationConfig.js`

[assetSpecificationConfig.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/config/assetSpecificationConfig.js) defines the IT asset inward categories, category-to-device-type mappings (`INWARD_CATEGORIES`, `DEVICE_TYPES_BY_CATEGORY`), and dynamic form field schemas (`SPECIFICATION_CONFIG`) for 10 hardware categories, along with a helper function to resolve specification fields for a given category and device type.

#### `getSpecificationsForDevice(category, deviceType)` — [L407-L434](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/config/assetSpecificationConfig.js#L407-L434)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `category` (`string`): The asset inward category name (e.g., `'Cables & Connectivity'`, `'Other Hardware'`).
  - `deviceType` (`string`): The specific device type name (e.g., `'Laptop'`, `'Rack Server'`, `'IP Camera'`).
- **Returns / Output**: `Array<{ key: string, label: string, type: string, placeholder: string, options?: string[] }>` — an array of specification field definition objects.
- **Detailed Behavior**:
  1. Checks if `deviceType` is truthy and exists as a key in `SPECIFICATION_CONFIG`; if found, immediately returns `SPECIFICATION_CONFIG[deviceType]`.
  2. If no exact `deviceType` configuration exists, falls back based on `category`:
     - For `'Cables & Connectivity'`, returns 3 text fields: `cableType`, `length`, and `connectorType`.
     - For `'Other Hardware'`, returns 3 text fields: `technicalSpecs`, `powerRequirement`, and `dimensions`.
  3. For all other unmatched categories/device types, returns a default 2-field schema containing `specificationDetails` and `interfacePorts`.

---

### `client/src/constants/accessories.js`

[accessories.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/accessories.js) maintains the master checklist mapping device types to their standard expected accessories (`ACCESSORY_MASTER`) and exports a lookup helper to retrieve the checklist for a device type.

#### `getAccessoriesForDevice(deviceType)` — [L79-L93](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/accessories.js#L79-L93)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `deviceType` (`string`): The device type name to look up in `ACCESSORY_MASTER`.
- **Returns / Output**: `string[]` — an array of standard accessory names for the device type.
- **Detailed Behavior**:
  1. If `deviceType` is falsy, immediately returns the default array `['Power Cable', 'Power Adapter']`.
  2. Trims whitespace from `deviceType` and checks for an exact property match in `ACCESSORY_MASTER[trimmed]`; if present, returns that array.
  3. Converts the trimmed string to lowercase and iterates over `Object.entries(ACCESSORY_MASTER)`, returning the first entry whose key matches case-insensitively (`key.toLowerCase() === lower`) or is contained as a substring within the input (`lower.includes(key.toLowerCase())`).
  4. If no match is found, returns the fallback array `['Power Cable', 'Power Adapter']`.

---

### `client/src/constants/organization.js`

[organization.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/organization.js) provides standardized organizational location constants for departments and plants across the company.

No executable functions; exports constants/configuration/re-exports:
- `COMPANY_DEPARTMENTS`: Array of 25 standardized department/floor/store names (e.g., `"Vitromed Baisgodam 3rd Floor"`, `"Accounts"`, `"Production"`, `"IT"`, `"Store (Main Store)"`).
- `COMPANY_PLANTS`: Array of 3 standardized plant names (`["Vitromed", "Biotech", "DTA Plant"]`).

---

### `client/src/constants/specifications.js`

[specifications.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/specifications.js) defines dynamic device specification field definitions (`SPEC_FIELDS`) and exports classification helpers to determine specification schemas, network capability, computing status, software licensing applicability, and machine credential applicability for hardware assets.

#### `getSpecFields(deviceType)` — [L209-L221](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/specifications.js#L209-L221)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `deviceType` (`string`): The device type name to resolve specification fields for.
- **Returns / Output**: `Array<{ key: string, label: string, type: string, placeholder?: string, options?: string[] }>` — an array of specification field definitions, or `[]` if no match is found.
- **Detailed Behavior**:
  1. Returns `[]` if `deviceType` is falsy.
  2. Trims `deviceType` and checks for an exact match in `SPEC_FIELDS[trimmed]`; returns it if found.
  3. Lowercases the trimmed string and iterates over `Object.entries(SPEC_FIELDS)`, returning the first entry where `key.toLowerCase() === lower` or `lower.includes(key.toLowerCase())`.
  4. Returns `[]` if no matching key is found.

#### `isNetworkDevice(deviceType, details = {})` — [L243-L332](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/specifications.js#L243-L332)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `deviceType` (`string`): The asset's device type.
  - `details` (`object`, default `{}`): Additional asset metadata (inspects `details.category`, `details.connectivity`, and `details.connectivityPorts`).
- **Returns / Output**: `boolean` — `true` if the asset logically supports/requires an IP address, hostname, and LAN configuration; otherwise `false`.
- **Detailed Behavior**:
  1. Returns `false` if both `deviceType` and `details.category` are falsy; normalizes `deviceType` (`dt`) and `details.category` (`cat`) to trimmed lowercase strings.
  2. Rejects explicit non-network categories (`'displays'`, `'mobile'`, `'power'`) by returning `false`, unless `dt` includes `'biometric'`.
  3. Rejects explicit non-network devices and peripherals by checking if `dt` includes any of: `'phone'`, `'smartphone'`, `'mobile'`, `'scanner'`, `'barcode'`, `'label'`, `'thermal'`, `'monitor'`, `'display'`, `'lcd'`, `'ups'`, `'inverter'`, `'pdu'`, `'keyboard'`, `'mouse'`, `'headset'`, `'headphone'`, `'webcam'`, `'projector'`, `'drive'`, `'dock'`, `'dongle'`, `'cable'`, or `'adapter'`.
  4. Handles printers (`cat === 'printers'` or `dt` includes `'printer'`/`'copier'`):
     - Returns `false` for `'usb'`, `'label'`, `'barcode'`, or `'thermal'` printers.
     - Inspects `details.connectivity` / `details.connectivityPorts` (`conn`); returns `false` if `'usb only'` or if `'usb'` is present without `'lan'`, `'ethernet'`, `'network'`, `'wi-fi'`, or `'wifi'`.
     - Returns `true` only if `dt` includes `'network'`, `'copier'`, or `'lan'`, or `conn` includes `'lan'`, `'ethernet'`, or `'network'`.
  5. Returns `true` for computing, server, and network infrastructure categories (`'computing'`, `'servers'`, `'network'`) or if `dt` includes `'desktop'`, `'laptop'`, `'all-in-one'`, `'all in one'`, `'workstation'`, `'server'`, `'nas'`, `'switch'`, `'router'`, `'gateway'`, `'firewall'`, `'access point'`, `'nvr'`, `'ip camera'`, or `'biometric'`.
  6. Otherwise returns `false`.

#### `isComputingDevice(deviceType, details = {})` — [L338-L424](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/specifications.js#L338-L424)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `deviceType` (`string`): The asset's device type.
  - `details` (`object`, default `{}`): Additional asset metadata (inspects `details.category`).
- **Returns / Output**: `boolean` — `true` if the asset is a computing device (runs an OS, has CPU/RAM/Storage, software licenses, and machine credentials); otherwise `false`.
- **Detailed Behavior**:
  1. Returns `false` if both `deviceType` and `details.category` are falsy; normalizes `deviceType` (`dt`) and `details.category` (`cat`) to trimmed lowercase strings.
  2. Returns `false` for explicit non-computing categories: `'power'`, `'power & infrastructure'`, `'displays'`, `'monitors & displays'`, `'printers'`, `'printers & imaging'`, `'cables & connectivity'`, `'cctv & surveillance'`, `'peripherals'`, `'accessories'`, and `'other hardware'`.
  3. Returns `false` if `dt` includes any non-computing device/peripheral keywords (`'ups'`, `'inverter'`, `'pdu'`, `'battery'`, `'power'`, `'monitor'`, `'display'`, `'tv'`, `'screen'`, `'projector'`, `'printer'`, `'scanner'`, `'copier'`, `'switch'`, `'router'`, `'firewall'`, `'access point'`, `'camera'`, `'cctv'`, `'dvr'`, `'nvr'`, `'cable'`, `'adapter'`, `'charger'`, `'bag'`, `'backpack'`, `'mouse'`, `'keyboard'`, `'headset'`, `'headphone'`, `'webcam'`, `'biometric'`, `'dock'`, `'dongle'`, `'phone'`, `'smartphone'`, `'tablet'`).
  4. Returns `true` if `cat` is `'computing'`, `'computers & laptops'`, `'enterprise servers'`, or `'servers'`, or if `dt` includes `'laptop'`, `'desktop'`, `'workstation'`, `'mini pc'`, `'thin client'`, `'all-in-one'`, `'all in one'`, `'server'`, `'pc'`, or `'computer'`.
  5. Otherwise returns `false`.

#### `hasSoftwareLicensing(deviceType, details = {})` — [L429-L436](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/specifications.js#L429-L436)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `deviceType` (`string`): The asset's device type.
  - `details` (`object`, default `{}`): Asset metadata object (inspects `category`, `osVersion`, `windowsKey`, `officeSoftware`, `officeKey`).
- **Returns / Output**: `boolean` — `true` if the asset supports or already holds OS/software licensing records; otherwise `false`.
- **Detailed Behavior**:
  1. Calls `isComputingDevice(deviceType, details)` and returns `true` if it evaluates to `true`.
  2. Checks if any licensing fields are populated with meaningful values (truthy and not `'N/A'`, and for `details.osVersion` also not `'None / DOS'`): `details.osVersion`, `details.windowsKey`, `details.officeSoftware`, or `details.officeKey`. Returns `true` if any match.
  3. Otherwise returns `false`.

#### `hasMachineCredentials(deviceType, details = {})` — [L441-L447](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/specifications.js#L441-L447)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `deviceType` (`string`): The asset's device type.
  - `details` (`object`, default `{}`): Asset metadata object (inspects `category`, `loginUserName`, `loginPassword`, `vncPassword`).
- **Returns / Output**: `boolean` — `true` if the asset supports or already holds local login/access credentials; otherwise `false`.
- **Detailed Behavior**:
  1. Calls `isComputingDevice(deviceType, details)` and returns `true` if it evaluates to `true`.
  2. Checks if `details.loginUserName`, `details.loginPassword`, or `details.vncPassword` is truthy and not equal to `'N/A'`, returning `true` if any match.
  3. Otherwise returns `false`.

---

### `client/src/constants/statusConstants.js`

[statusConstants.js](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/statusConstants.js) centralizes status enumerations (`ASSET_STATUS`, `MAINTENANCE_STATUS`, `TRANSFER_STATUS`, `INWARD_STATUS`, `EMPLOYEE_STATUS`) and badge color themes (`STATUS_COLORS`), along with a lookup helper for status badge styling.

#### `getStatusStyle(status)` — [L86-L93](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/constants/statusConstants.js#L86-L93)
- **Kind**: Utility Function
- **Parameters / Props**:
  - `status` (`string`): The status label (e.g., `'Available'`, `'Assigned'`, `'Pending'`, `'QC Fail'`).
- **Returns / Output**: `{ text: string, bg: string, border: string, accent: string }` — hex color theme object for UI status badges.
- **Detailed Behavior**:
  1. Looks up `status` in `STATUS_COLORS`.
  2. If found, returns the corresponding `{ text, bg, border, accent }` style object.
  3. If `status` is not present in `STATUS_COLORS`, returns the neutral slate fallback style `{ text: '#475569', bg: '#f1f5f9', border: '#cbd5e1', accent: '#64748b' }`.

---

### `client/src/components/common/ErrorBoundary.jsx`
[ErrorBoundary.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx) implements a React class-based error boundary component that catches uncaught JavaScript runtime errors in its descendant component tree and renders a fallback recovery UI with reload and reset actions.

#### `ErrorBoundary` — [L4-L159](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx#L4-L159)
- **Kind**: React Class Component (`React.Component` subclass, named and default export)
- **Parameters / Props**:
  - `children` (`React.ReactNode`): Child component tree wrapped by the boundary.
  - `onReset` (`Function`, optional): Callback invoked when the user clicks "Try Again" to reset the boundary state.
- **Returns / Output**: Renders `this.props.children` when `this.state.hasError` is `false`; otherwise renders a full-viewport centered fallback error card displaying an alert icon, heading, explanation text, optional `this.state.error.toString()` monospace box, and "Reload Page" / "Try Again" buttons.
- **Detailed Behavior**: Initializes error state in `constructor`, captures thrown rendering/lifecycle errors via `getDerivedStateFromError` and `componentDidCatch`, logs error details to `console.error`, and exposes `handleReload` and `handleReset` recovery handlers.

  - **Inner Class Methods**:
    - #### `constructor(props)` — [L5-L8](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx#L5-L8)
      - **Kind**: Class Constructor
      - **Parameters / Props**: `props` (`Object`)
      - **Returns / Output**: Initializes `ErrorBoundary` instance.
      - **Detailed Behavior**: Calls `super(props)` and initializes `this.state` to `{ hasError: false, error: null, errorInfo: null }`.

    - #### `getDerivedStateFromError(error)` — [L10-L12](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx#L10-L12)
      - **Kind**: Static React Lifecycle Method
      - **Parameters / Props**: `error` (`Error`)
      - **Returns / Output**: `{ hasError: true, error }`
      - **Detailed Behavior**: Invoked during the render phase after a descendant throws an error; returns a state update enabling the fallback UI on the next render.

    - #### `componentDidCatch(error, errorInfo)` — [L14-L17](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx#L14-L17)
      - **Kind**: React Lifecycle Method
      - **Parameters / Props**: `error` (`Error`), `errorInfo` (`{ componentStack: string }`)
      - **Returns / Output**: `undefined` (updates component state)
      - **Detailed Behavior**: Logs `'ErrorBoundary caught an error:'`, `error`, and `errorInfo` via `console.error`, then calls `this.setState({ errorInfo })` to store component stack metadata.

    - #### `handleReload()` — [L19-L21](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx#L19-L21)
      - **Kind**: Class Arrow Method / Event Handler
      - **Parameters / Props**: None
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Triggers a full browser reload by calling `window.location.reload()`.

    - #### `handleReset()` — [L23-L28](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx#L23-L28)
      - **Kind**: Class Arrow Method / Event Handler
      - **Parameters / Props**: None
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Clears error state back to `{ hasError: false, error: null, errorInfo: null }` via `this.setState`, and if `this.props.onReset` is provided, invokes `this.props.onReset()`.

    - #### `render()` — [L30-L158](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/ErrorBoundary.jsx#L30-L158)
      - **Kind**: React Class Render Method
      - **Parameters / Props**: None
      - **Returns / Output**: JSX fallback error view when `this.state.hasError` is truthy, or `this.props.children` when false.
      - **Detailed Behavior**: Checks `this.state.hasError`; if `true`, renders a styled card containing an `AlertTriangle` icon, `"Something went wrong"` heading, guidance copy, a conditional pre-wrapped error box rendering `this.state.error.toString()` when `this.state.error` is truthy, a `"Reload Page"` button bound to `this.handleReload`, and a `"Try Again"` button bound to `this.handleReset`. Otherwise returns `this.props.children`.

---

### `client/src/components/common/Toast.jsx`
[Toast.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx) provides a React context-based toast notification system (`ToastProvider` and `useToast`) supporting `success`, `error`, `warning`, and `info` auto-dismissing notifications rendered in a fixed bottom-right overlay.

#### `ToastProvider({ children })` — [L6-L139](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L6-L139)
- **Kind**: React Functional Component (Context Provider, named export)
- **Parameters / Props**:
  - `children` (`React.ReactNode`): Descendant components that can consume `ToastContext`.
- **Returns / Output**: `<ToastContext.Provider value={toast}>` wrapping `{children}` and a fixed bottom-right (`zIndex: 9999`) toast stack container rendering active toast items.
- **Detailed Behavior**: Maintains an array of active toast objects in `toasts` state (`useState([])`). Constructs a `toast` API object (`success`, `error`, `warning`, `info`) backed by `addToast` and provides it via `ToastContext.Provider`. Renders each toast with severity-specific colors and icon from `getToastStyles`, optional title, message text, and a dismiss button (`onClick={() => removeToast(t.id)}` at [L116](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L116)).

  - **Inner Functions & Hooks**:
    - #### `addToast({ type = 'info', title, message, duration = 4000 })` — [L9-L18](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L9-L18)
      - **Kind**: `useCallback` Helper Function
      - **Parameters / Props**: Destructured options object `{ type = 'info', title, message, duration = 4000 }`.
      - **Returns / Output**: `undefined` (updates `toasts` state and optionally schedules removal).
      - **Detailed Behavior**: Generates a unique `id` combining `Date.now()` and a random base-36 substring, appends `{ id, type, title, message }` to `toasts`, and if `duration > 0`, schedules a `setTimeout` callback ([L14-L16](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L14-L16)) that filters out the toast matching `id` after `duration` milliseconds.

    - #### `removeToast(id)` — [L20-L22](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L20-L22)
      - **Kind**: `useCallback` Helper / Event Handler
      - **Parameters / Props**: `id` (`string | number`): Unique identifier of the toast to dismiss.
      - **Returns / Output**: `undefined` (updates `toasts` state).
      - **Detailed Behavior**: Calls `setToasts` to remove the toast item whose `t.id` equals `id`.

    - #### `toast.success(message, title = 'Success')` — [L25](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L25)
      - **Kind**: Context API Method
      - **Parameters / Props**: `message` (`string`), `title` (`string`, default `'Success'`)
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Calls `addToast({ type: 'success', title, message })` using the default `4000`ms duration.

    - #### `toast.error(message, title = 'Error')` — [L26](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L26)
      - **Kind**: Context API Method
      - **Parameters / Props**: `message` (`string`), `title` (`string`, default `'Error'`)
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Calls `addToast({ type: 'error', title, message, duration: 6000 })` with an extended 6-second auto-dismiss duration.

    - #### `toast.warning(message, title = 'Warning')` — [L27](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L27)
      - **Kind**: Context API Method
      - **Parameters / Props**: `message` (`string`), `title` (`string`, default `'Warning'`)
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Calls `addToast({ type: 'warning', title, message })` using the default `4000`ms duration.

    - #### `toast.info(message, title = 'Info')` — [L28](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L28)
      - **Kind**: Context API Method
      - **Parameters / Props**: `message` (`string`), `title` (`string`, default `'Info'`)
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Calls `addToast({ type: 'info', title, message })` using the default `4000`ms duration.

    - #### `getToastStyles(type)` — [L31-L62](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L31-L62)
      - **Kind**: Inner Helper Function
      - **Parameters / Props**: `type` (`'success' | 'error' | 'warning' | 'info' | string`)
      - **Returns / Output**: `{ border: string, bg: string, color: string, icon: React.ComponentType }`
      - **Detailed Behavior**: Switches on `type` to return border color, translucent background color, accent foreground color, and Lucide icon (`CheckCircle2` for `'success'`, `AlertCircle` for `'error'`, `AlertTriangle` for `'warning'`, and `Info` as the default fallback).

#### `useToast()` — [L141-L153](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L141-L153)
- **Kind**: Custom React Hook (named export)
- **Parameters / Props**: None
- **Returns / Output**: Context object `{ success, error, warning, info }` from `ToastContext`, or a console-logging fallback object if used outside `ToastProvider`.
- **Detailed Behavior**: Reads `ToastContext` via `useContext(ToastContext)`. If `context` is null/falsy, returns fallback `success`, `error`, `warning`, and `info` functions ([L145-L150](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/common/Toast.jsx#L145-L150)) that log messages to `console.log`, `console.error`, `console.warn`, and `console.info` respectively. Otherwise returns `context`.

---

### `client/src/components/auth/LoginPage.jsx`
[LoginPage.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx) renders the authentication portal for the IT Asset Management system, supporting credential sign-in as well as a three-step OTP-based password reset workflow.

#### `LoginPage()` — [L8-L554](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L8-L554)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**: None
- **Returns / Output**: Full-page login viewport containing Vitromed branding, a multi-view authentication card (`authView`: `'login' | 'request' | 'verify' | 'reset'`), info/error status banners, and a security footer.
- **Detailed Behavior**: Consumes `useAuth()` (`login`, `loading`) and `useToast()`. Manages form inputs (`username` initialized to `'admin'`, `password` initialized to `'Admin@123'`, `showPassword`, `rememberMe`, `errorMessage`, `infoMessage`) and OTP reset flow states (`authView`, `resetIdentifier`, `resetOtp`, `newPassword`, `confirmPassword`, `showNewPassword`, `otpSubmitting`, `resendCooldown`). Conditionally renders the Sign-In form, Request OTP form, Verify 6-Digit OTP form, or Create New Password form, along with inline `onChange` handlers that clear `errorMessage` on edit, numeric sanitization (`replace(/\D/g, '').slice(0, 6)`) on the OTP input ([L404-L407](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L404-L407)), password visibility toggle buttons ([L288](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L288), [L476](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L476)), and a `rememberMe` checkbox toggle ([L304](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L304)).

  - **Hooks & Inner Functions / Handlers**:
    - #### `useEffect` (Resend Cooldown Timer) — [L29-L33](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L29-L33)
      - **Kind**: React `useEffect` Hook
      - **Parameters / Props**: Dependency array `[resendCooldown]`
      - **Returns / Output**: Cleanup function clearing the timeout (`() => clearTimeout(timer)`).
      - **Detailed Behavior**: When `resendCooldown > 0`, schedules a 1-second `setTimeout` that decrements `resendCooldown` by 1 until it reaches 0, returning a cleanup function to cancel pending timers on unmount or update.

    - #### `openForgotPassword()` — [L35-L43](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L35-L43)
      - **Kind**: Inner Handler Function
      - **Parameters / Props**: None
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Switches `authView` to `'request'`, pre-fills `resetIdentifier` with `username.trim()`, and resets `resetOtp`, `newPassword`, `confirmPassword`, `errorMessage`, and `infoMessage` to empty strings.

    - #### `backToLogin()` — [L45-L49](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L45-L49)
      - **Kind**: Inner Handler Function
      - **Parameters / Props**: None
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Switches `authView` back to `'login'` and clears `errorMessage` and `infoMessage`.

    - #### `handleRequestOtp(e)` — [L51-L78](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L51-L78)
      - **Kind**: Async Event Handler
      - **Parameters / Props**: `e` (`React.FormEvent | undefined`, optional)
      - **Returns / Output**: `Promise<void>`
      - **Detailed Behavior**: Calls `e.preventDefault()` if `e` is provided, clears `errorMessage` and `infoMessage`, and validates that `resetIdentifier.trim()` is non-empty (setting an error banner otherwise). Sets `otpSubmitting` to `true`, calls `api.forgotPasswordOtp(id)`, formats an informational message (showing `res.maskedEmail` and `res.expiresMinutes || 10` if available, or `res.message` / default text), transitions `authView` to `'verify'`, starts a 60-second `resendCooldown`, and shows a success toast. On error, sets `errorMessage` and shows an error toast. Resets `otpSubmitting` to `false` in `finally`.

    - #### `handleVerifyOtp(e)` — [L80-L100](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L80-L100)
      - **Kind**: Async Event Handler
      - **Parameters / Props**: `e` (`React.FormEvent`)
      - **Returns / Output**: `Promise<void>`
      - **Detailed Behavior**: Calls `e.preventDefault()`, clears `errorMessage`, and validates that `resetOtp.trim()` matches `/^\d{6}$/`. Sets `otpSubmitting` to `true`, calls `api.verifyResetOtp(resetIdentifier.trim(), cleanOtp)`, sets `infoMessage` to `'OTP verified. Enter your new password below.'`, and advances `authView` to `'reset'`. Catches errors to display `err.message || 'Invalid or expired OTP.'`, and resets `otpSubmitting` in `finally`.

    - #### `handleResetWithOtp(e)` — [L102-L128](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L102-L128)
      - **Kind**: Async Event Handler
      - **Parameters / Props**: `e` (`React.FormEvent`)
      - **Returns / Output**: `Promise<void>`
      - **Detailed Behavior**: Calls `e.preventDefault()`, clears `errorMessage`, validates `newPassword.length >= 6` and `newPassword === confirmPassword`. Sets `otpSubmitting` to `true`, invokes `api.resetPasswordWithOtp(resetIdentifier.trim(), resetOtp.trim(), newPassword)`, displays a success toast, updates `username` to `resetIdentifier.trim()`, clears `password`, returns `authView` to `'login'`, and sets `infoMessage` confirming the password reset. Catches errors to set `errorMessage`, and resets `otpSubmitting` in `finally`.

    - #### `handleSubmit(e)` — [L130-L153](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L130-L153)
      - **Kind**: Async Form Submit Handler
      - **Parameters / Props**: `e` (`React.FormEvent | undefined`, optional)
      - **Returns / Output**: `Promise<void>`
      - **Detailed Behavior**: Calls `e.preventDefault()` if provided, clears `errorMessage`, and validates non-empty `username.trim()` and `password.trim()`. Calls `login(username.trim(), password.trim())` from `useAuth()`. If `res?.success` is truthy, triggers a welcome success toast (`res.user?.name || 'Administrator'`). On thrown error, sets `errorMessage` and triggers an error toast (`'Sign In Error'`).

    - #### `handleFillAdmin()` — [L155-L160](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/auth/LoginPage.jsx#L155-L160)
      - **Kind**: Inner Click Handler
      - **Parameters / Props**: None
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: Sets `username` to `'admin'`, `password` to `'Admin@123'`, clears `errorMessage`, and displays an informational toast (`'Admin credentials auto-filled'`).

---

### `client/src/components/layout/AppLayout.jsx`
[AppLayout.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/AppLayout.jsx) defines the top-level responsive shell layout arranging the collapsible sidebar, mobile drawer backdrop, header bar, and scrollable main content pane.

#### `AppLayout({ sidebar, header, children, mobileNavOpen, setMobileNavOpen })` — [L3-L52](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/AppLayout.jsx#L3-L52)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `sidebar` (`React.ReactNode`): Sidebar navigation element rendered inside `.sidebar-wrapper`.
  - `header` (`React.ReactNode`): Top header element rendered above `<main>`.
  - `children` (`React.ReactNode`): Main page content rendered inside `<main>`.
  - `mobileNavOpen` (`boolean`): Controls whether the sidebar has the `mobile-open` class and whether the mobile backdrop is rendered.
  - `setMobileNavOpen` (`Function`, optional): Setter called with `false` when the mobile backdrop is clicked.
- **Returns / Output**: Full-height flex container (`.app-main-layout`) housing the sidebar wrapper, conditional `.mobile-backdrop` overlay, and a flex-column content pane containing `{header}` and `<main>{children}</main>`.
- **Detailed Behavior**: Applies `mobile-open` CSS class to `.sidebar-wrapper` when `mobileNavOpen` is truthy. Conditionally renders a `<div className="mobile-backdrop" aria-hidden="true">` with an inline `onClick` handler (`() => setMobileNavOpen && setMobileNavOpen(false)` at [L22](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/AppLayout.jsx#L22)) to dismiss the mobile navigation drawer. Places `{header}` above a vertically scrollable `<main>` container holding `{children}`.

---

### `client/src/components/layout/Sidebar.jsx`
[Sidebar.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx) renders the persistent left navigation sidebar with role-based section/item filtering, asset/employee count badges, mobile close control, and an authenticated user profile footer card.

#### `Sidebar({ activePage, setActivePage, stats, countsByCategory, employeesCount, onCloseMobile, onOpenBulkInward })` — [L38-L383](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx#L38-L383)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `activePage` (`string`): ID of the currently active route/view used to highlight the active navigation item.
  - `setActivePage` (`Function`): Callback invoked with a page `id` to change the active view.
  - `stats` (`Object`, optional): Summary counts (`totalEmployees`, `total`, `maintenance`, `warrantyExpiringSoon`) displayed as numeric badges on navigation items.
  - `countsByCategory` (`Object`, optional): Asset category counts (`Laptop`, `Desktop`, `'All in One Desktop'`, `Server`, `Monitor`, `'Network'`, `'Network Switch'`, `'CCTV'`, `Printer`, `MobileTotal`, `Tablet`, `PowerTotal`) used for hardware category badges.
  - `employeesCount` (`number`, optional): Employee count override for the `'org-employees'` badge (falls back to `stats?.totalEmployees`).
  - `onCloseMobile` (`Function`, optional): Callback to close the mobile sidebar drawer on close-button click or item selection.
  - `onOpenBulkInward` (`Function`, optional): Callback triggered instead of `setActivePage` when `id === 'assets-bulk'`.
- **Returns / Output**: Fixed-width (`260px`) sticky `<aside>` containing the Vitromed brand logo header (and optional mobile close button), scrollable grouped navigation menu (`navSections`), and bottom user profile card showing avatar initial, name, email, and role badge.
- **Detailed Behavior**: Reads `{ user, isSuperAdmin, isAdmin, isUserOnly, canManageUsers, canViewAuditLogs }` from `useAuth()`. Builds `navSections`: if `isUserOnly` is true, renders a single `'My Workspace'` section (`dashboard`, `employee-self-service`, `audit-logs`); otherwise renders five sections (`'User & Employee Workspaces'`, `'Hardware Depot & Stock'`, `'Procurement & Vendors'`, `'Software & Digital Licenses'`, `'Compliance & Administration'`), conditionally including `'audit-logs'` (`canViewAuditLogs`), `'user-management'` (`canManageUsers`), and `'settings-master'` (`isSuperAdmin`). Renders each item as a `<button>` with `onClick={() => handleSelect(item.id)}` ([L224](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx#L224)), inline `onMouseEnter` ([L248-L253](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx#L248-L253)) and `onMouseLeave` ([L254-L259](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx#L254-L259)) hover styling when inactive, and conditional numeric count badges when `typeof item.count === 'number' && item.count > 0`. Also binds `onCloseMobile` directly to the mobile header close button ([L183](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx#L183)) and styles the user role pill based on `'Super Admin'`, `'Admin'`/`'IT Admin'`, or default `'User'`.

  - **Inner Functions**:
    - #### `handleSelect(id)` — [L49-L59](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Sidebar.jsx#L49-L59)
      - **Kind**: Inner Event Handler
      - **Parameters / Props**: `id` (`string`): Navigation item identifier clicked by the user.
      - **Returns / Output**: `undefined`
      - **Detailed Behavior**: If `id === 'assets-bulk'` and `onOpenBulkInward` is provided, invokes `onOpenBulkInward()`, calls `onCloseMobile()` if provided, and returns early without calling `setActivePage`. Otherwise calls `setActivePage(id)` and invokes `onCloseMobile()` if provided.

---

### `client/src/components/layout/Header.jsx`

[Header.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx) renders the sticky top application bar featuring dynamic page breadcrumbs, a live instant global search dropdown across employees and hardware assets, database status indicator, quick-action buttons, a theme switcher, notifications/warranty alerts popover, user profile badge, and sign-out controls.

#### `Header({ activePage = 'dashboard', globalSearch = '', setGlobalSearch, onRefresh, onOpenAddAsset, onOpenBulkInward, notifications = [], dbConnected = false, onToggleMobile, assets = [], employees = [], onSelectAsset, onSelectEmployee, onNavigate })` — [L26-L1151](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L26-L1151)

- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `activePage` (`string`, default `'dashboard'`): Current route/page key used to compute breadcrumb labels.
  - `globalSearch` (`string`, default `''`): Current global search input text.
  - `setGlobalSearch` (`Function`): State setter updating `globalSearch`.
  - `onRefresh` (`Function`): Async callback triggered when the user clicks the refresh button.
  - `onOpenAddAsset` (`Function`): Callback triggered by the "Inward Asset" button.
  - `onOpenBulkInward` (`Function`): Optional callback for the "Bulk Inward" button; button only renders when provided.
  - `notifications` (`Array`, default `[]`): Notification objects (checked for `!n.read`, `n._id`, `n.title`, `n.subject`, `n.message`).
  - `dbConnected` (`boolean`, default `false`): Controls the Online/Offline system health badge.
  - `onToggleMobile` (`Function`): Optional callback for toggling the mobile navigation menu; button renders when provided.
  - `assets` (`Array`, default `[]`): Asset records searched in the quick-search dropdown and inspected for warranty expiry alerts and employee asset counts.
  - `employees` (`Array`, default `[]`): Employee records searched in the quick-search dropdown.
  - `onSelectAsset` (`Function`): Callback invoked with an asset item when clicked in the search dropdown.
  - `onSelectEmployee` (`Function`): Callback invoked with an employee item when clicked in the search dropdown.
  - `onNavigate` (`Function`): Callback invoked with a page key (e.g., `'org-employees'`, `'assets-all'`, `'asset-warranty'`, `'audit-logs'`).
- **Returns / Output**: JSX `<header className="header-content">` containing the mobile menu toggle, breadcrumbs, global instant search bar with dropdown, database connectivity badge, Bulk Inward and Inward Asset buttons, Refresh button, Theme switcher popover, Notifications & Alerts popover, user profile badge, Audit Trail shortcut button, and Sign Out button.
- **Detailed Behavior**:
  1. Consumes `useAuth()` for `{ user, logout }` and `useToast()` for toast feedback.
  2. Initializes local UI states: `notifMenuOpen`, `refreshing`, `searchFocused`, `searchCategory` (`'all' | 'users' | 'assets'`), `theme`, and `themeMenuOpen`, plus refs (`searchInputRef`, `searchContainerRef`, `notifMenuRef`, `themeMenuRef`).
  3. Computes `unreadCount` from unread `notifications`, `warrantyAlerts` via `countExpiringWarranties(assets)`, and `totalAlerts = unreadCount + warrantyAlerts.criticalTotal`.
  4. Filters `employees` and `assets` via memoized multi-term case-insensitive search helpers (`matchedEmployees`, `matchedAssets`).
  5. Registers a `document` `mousedown` listener to close popovers and search results on outside clicks, and syncs `theme` to `document.documentElement` (`data-theme`) and `localStorage`.
  6. Renders interactive search results (up to 8 items when filtered to a single category, or 4 per section when `'all'`), theme options (`light`, `bw-sky`, `midnight`), warranty alerts + notification items, and action buttons.

---

##### Key Hooks Inside `Header`

- **Theme `useState` Initializer `() => localStorage.getItem('it_asset_theme') || 'light'`** — [L50-L52](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L50-L52)
  - **Kind**: Lazy State Initializer
  - **Parameters / Props**: None
  - **Returns / Output**: `string` — stored theme ID or `'light'`.
  - **Detailed Behavior**: Reads `'it_asset_theme'` from `localStorage` on initial mount and falls back to `'light'`.

- **Theme Sync `useEffect`** — [L60-L63](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L60-L63)
  - **Kind**: React Effect Hook (`[theme]`)
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Sets `document.documentElement.setAttribute('data-theme', theme)` and persists `theme` to `localStorage` under `'it_asset_theme'` whenever `theme` changes.

- **`warrantyAlerts` `useMemo`** — [L90](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L90)
  - **Kind**: React Memoized Value (`[assets]`)
  - **Parameters / Props**: None
  - **Returns / Output**: Object returned by `countExpiringWarranties(assets)` (including `criticalTotal`, `expired`, `urgent`).
  - **Detailed Behavior**: Recomputes expiring/expired warranty and AMC counts whenever `assets` changes.

- **`matchedEmployees` `useMemo`** — [L94-L114](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L94-L114)
  - **Kind**: React Memoized Value (`[employees, globalSearch]`)
  - **Parameters / Props**: None
  - **Returns / Output**: `Array` of matching employee objects.
  - **Detailed Behavior**: Trims and lowercases `globalSearch`, returns `[]` if empty, splits query on whitespace into `terms`, and filters `employees` where every term appears in the joined searchable fields (`name`, `employeeId`, `department`, `designation`, `email`, `phone`, `location`, `status`).

- **`matchedAssets` `useMemo`** — [L116-L148](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L116-L148)
  - **Kind**: React Memoized Value (`[assets, globalSearch]`)
  - **Parameters / Props**: None
  - **Returns / Output**: `Array` of matching asset objects.
  - **Detailed Behavior**: Trims and lowercases `globalSearch`, returns `[]` if empty, splits query on whitespace into `terms`, and filters `assets` where every term appears in the joined searchable fields (`assetNo`, `sr`, `serialNo`, `serialNumber`, `deviceType`, `make`, `model`, `userName`, `empCode`, `department`, `plant`, `location`, `floorCabin`, `ipAddress`, `hostName`, `status`, `processor`, `ramSize`, `storage`, `billNo`).

- **Outside-Click `useEffect`** — [L166-L180](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L166-L180)
  - **Kind**: React Effect Hook (`[]`)
  - **Parameters / Props**: None
  - **Returns / Output**: Cleanup function removing the `mousedown` event listener from `document`.
  - **Detailed Behavior**: Attaches `handleOutsideClick` on `document` for `'mousedown'` events on mount and removes it on unmount.

---

##### Inner Helper Functions & Named Event Handlers Inside `Header`

- **`getEmpAssetCount(emp)`** — [L150-L162](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L150-L162)
  - **Kind**: Inner Helper Arrow Function (within `Header`)
  - **Parameters / Props**: `emp` (`Object`) — employee record containing `name` and/or `employeeId`.
  - **Returns / Output**: `number` — count of assets assigned to `emp`.
  - **Detailed Behavior**: Returns `0` if `!emp || !assets`. Normalizes `emp.name` and `emp.employeeId` (trimmed, lowercased), then counts items in `assets` whose `userName` is non-empty and not `'unassigned'`, and either `empCode` exactly matches `empId` or `userName` includes `empName`.

- **`handleOutsideClick(e)`** — [L167-L177](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L167-L177)
  - **Kind**: Inner DOM Event Handler (inside outside-click `useEffect` within `Header`)
  - **Parameters / Props**: `e` (`MouseEvent`) — document `mousedown` event.
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Checks `notifMenuRef`, `themeMenuRef`, and `searchContainerRef`; if the clicked `e.target` is outside a ref's DOM element, sets `notifMenuOpen(false)`, `themeMenuOpen(false)`, or `searchFocused(false)` respectively.

- **`handleRefreshClick()`** — [L182-L192](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L182-L192)
  - **Kind**: Inner Async Event Handler (within `Header`)
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>`
  - **Detailed Behavior**: Sets `refreshing` to `true`, awaits `onRefresh()` if provided, displays `toast.info('System data refreshed')` on success or `toast.error('Failed to refresh data')` if an error is thrown, and schedules `setRefreshing(false)` after a `400ms` timeout in `finally`.

- **`getBreadcrumbs()`** — [L195-L223](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L195-L223)
  - **Kind**: Inner Helper Arrow Function (within `Header`)
  - **Parameters / Props**: None (reads `activePage` from component scope).
  - **Returns / Output**: `[string, string]` — a two-element `[section, pageTitle]` tuple.
  - **Detailed Behavior**: Looks up `activePage` in a static map covering dashboard, hardware categories (`assets-*`), operations (`asset-*`), organization (`org-*`), software (`software-*`), infrastructure (`network-devices`), and auditing (`reports`, `audit-logs`), defaulting to `['System', 'Overview']` when no key matches.

---

##### Inline JSX Event Handlers Inside `Header`

- **Search Input `onFocus` / `onChange` / `onKeyDown`** — [L284-L302](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L284-L302)
  - **Kind**: Inline Event Handlers
  - **Parameters / Props**: `e` (`React.ChangeEvent` / `React.KeyboardEvent`)
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: `onFocus` opens the dropdown (`setSearchFocused(true)`); `onChange` updates `setGlobalSearch(e.target.value)` and sets `searchFocused(true)`; `onKeyDown` intercepts `Enter` (prevents default, navigates via `onNavigate` to `'org-employees'` when `searchCategory === 'users'` or only employees matched, otherwise `'assets-all'`, and closes the dropdown) and `Escape` (closes the dropdown and blurs `searchInputRef`).

- **Clear Search Button `onClick`** — [L314-L317](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L314-L317)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Clears `globalSearch` (`setGlobalSearch('')`) and hides the search dropdown (`setSearchFocused(false)`).

- **Search Category Tab `onClick` Handlers (`'all'`, `'users'`, `'assets'`)** — [L370-L406](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L370-L406)
  - **Kind**: Inline Event Handlers
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Calls `setSearchCategory('all')`, `setSearchCategory('users')`, or `setSearchCategory('assets')` to filter the quick-search dropdown sections.

- **Employee Result Row `onClick` / Hover Handlers** — [L465-L480](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L465-L480)
  - **Kind**: Inline Event Handlers
  - **Parameters / Props**: `e` (`React.MouseEvent`) on hover handlers
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: `onClick` invokes `onSelectEmployee(emp)` if provided and sets `searchFocused(false)`; `onMouseEnter` / `onMouseLeave` toggle the row background highlight.

- **Asset Result Row `onClick` / Hover Handlers** — [L594-L609](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L594-L609)
  - **Kind**: Inline Event Handlers
  - **Parameters / Props**: `e` (`React.MouseEvent`) on hover handlers
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: `onClick` invokes `onSelectAsset(item)` if provided and sets `searchFocused(false)`; `onMouseEnter` / `onMouseLeave` toggle the row background highlight.

- **Search Footer Navigation `onClick` Handlers** — [L667-L670](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L667-L670), [L693-L696](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L693-L696)
  - **Kind**: Inline Event Handlers
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Navigates via `onNavigate('org-employees')` or `onNavigate('assets-all')` and closes the search dropdown (`setSearchFocused(false)`).

- **Theme Popover Toggle & Option `onClick` / Hover Handlers** — [L804](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L804), [L874-L897](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L874-L897)
  - **Kind**: Inline Event Handlers
  - **Parameters / Props**: `e` (`React.MouseEvent`) on hover handlers
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Toggle button flips `themeMenuOpen`; option `onClick` sets `setTheme(opt.id)` and shows `toast.success(...)`; hover handlers adjust unselected option background color.

- **Notifications Toggle & Warranty Register `onClick` Handlers** — [L940](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L940), [L1018-L1021](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L1018-L1021)
  - **Kind**: Inline Event Handlers
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Bell button toggles `notifMenuOpen`; "Open Warranty Register" button closes the popover (`setNotifMenuOpen(false)`) and navigates to `'asset-warranty'` via `onNavigate`.

- **Audit Trail Shortcut `onClick`** — [L1112-L1114](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L1112-L1114)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Calls `onNavigate('audit-logs')` if `onNavigate` is provided.

- **Sign Out Button `onClick`** — [L1125-L1128](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/layout/Header.jsx#L1125-L1128)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Calls `logout()` from `useAuth()` and displays `toast.info('You have been signed out', 'Session Ended')`.

---

### `client/src/components/allocation/AllocationDetailsForm.jsx`

[AllocationDetailsForm.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationDetailsForm.jsx) renders the custody parameters form section used in Step 1 of the asset allocation workflow. It captures allocation date, issuing facility/plant, allocation purpose, optional expected return date, and issuance remarks.

#### `AllocationDetailsForm({ allocationDate, setAllocationDate, location, setLocation, purpose, setPurpose, expectedReturnDate, setExpectedReturnDate, remarks, setRemarks })` — [L14-L119](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationDetailsForm.jsx#L14-L119)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `allocationDate` (`string`): Controlled value for the allocation date input (`YYYY-MM-DD`).
  - `setAllocationDate` (`Function`): State setter invoked when the allocation date changes.
  - `location` (`string`): Controlled value for the issuing facility/plant select input.
  - `setLocation` (`Function`): State setter invoked when the issuing facility changes.
  - `purpose` (`string`): Controlled value for the allocation purpose select input.
  - `setPurpose` (`Function`): State setter invoked when the purpose changes.
  - `expectedReturnDate` (`string`): Controlled value for the optional expected return date input.
  - `setExpectedReturnDate` (`Function`): State setter invoked when the expected return date changes.
  - `remarks` (`string`): Controlled value for the issuance remarks textarea.
  - `setRemarks` (`Function`): State setter invoked when remarks text changes.
- **Returns / Output**: JSX `<div>` containing a responsive grid of four controlled form fields (`Allocation Date`, `Issuing Facility / Plant`, `Allocation Purpose`, `Expected Return Date (Optional)`) and a full-width `Issuance Remarks & Special Instructions` `<textarea>`.
- **Detailed Behavior**:
  1. Renders a section header (`Allocation & Custody Parameters`) and a CSS grid container.
  2. Renders a required `<input type="date">` for `allocationDate`, calling `setAllocationDate(e.target.value)` on change ([L41](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationDetailsForm.jsx#L41)).
  3. Renders a required `<select>` for `location` populated from `COMPANY_PLANTS`, calling `setLocation(e.target.value)` on change ([L55](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationDetailsForm.jsx#L55)).
  4. Renders a required `<select>` for `purpose` populated from the local `PURPOSE_OPTIONS` array (`'Regular Work'`, `'New Joining'`, `'Replacement'`, `'Temporary Allocation'`, `'Project'`, `'Other'`), calling `setPurpose(e.target.value)` on change ([L75](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationDetailsForm.jsx#L75)).
  5. Renders an optional `<input type="date">` for `expectedReturnDate`, calling `setExpectedReturnDate(e.target.value)` on change ([L96](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationDetailsForm.jsx#L96)).
  6. Renders a `<textarea>` for `remarks`, calling `setRemarks(e.target.value)` on change ([L110](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationDetailsForm.jsx#L110)).

---

### `client/src/components/allocation/AllocationReview.jsx`

[AllocationReview.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationReview.jsx) displays the Step 2 confirmation summary of an asset allocation before the transaction is committed. It presents the selected recipient employee, hardware bundle, custody parameters, and navigation/confirmation action buttons.

#### `AllocationReview({ employee, selectedAssets = [], allocationDate, location, purpose, expectedReturnDate, remarks, onBack, onConfirm, loading = false })` — [L4-L154](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AllocationReview.jsx#L4-L154)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `employee` (`Object`): Selected recipient employee object (`name`, `employeeId`, `department`, `designation`).
  - `selectedAssets` (`Array<Object>`, default `[]`): List of assets queued for allocation.
  - `allocationDate` (`string`): Scheduled allocation date string.
  - `location` (`string`): Issuing facility/plant name.
  - `purpose` (`string`): Selected purpose for the allocation.
  - `expectedReturnDate` (`string`): Optional expected return date string.
  - `remarks` (`string`): Optional remarks text.
  - `onBack` (`Function`): Callback invoked when the user clicks `Back to Edit`.
  - `onConfirm` (`Function`): Callback invoked when the user clicks `Confirm & Issue Hardware`.
  - `loading` (`boolean`, default `false`): Submission state that disables action buttons and updates the confirm button label.
- **Returns / Output**: JSX `<div>` containing an informational banner, three review cards (`Custodian Information`, `Hardware Issued in this Transaction`, `Issuance Parameters`), and a footer row with Back and Confirm buttons.
- **Detailed Behavior**:
  1. Renders a header banner prompting verification of recipient custodian, hardware tags, and issuance parameters.
  2. Displays `employee.name`, `employee.employeeId` (fallback `'NO-ID'`), `employee.department` (fallback `'General'`), and `employee.designation` (fallback `'Staff'`).
  3. Maps over `selectedAssets` to render each item's `assetNo` (or `sr`), `make`, `model`, `deviceType` (fallback `'Hardware'`), `sr` (fallback `'N/A'`), optional `accessories`, and a badge indicating `'Will change to: Assigned'`.
  4. Displays `allocationDate` formatted with `toLocaleDateString('en-GB')` (fallback `'Today'`), `location`, `purpose`, `expectedReturnDate` formatted with `toLocaleDateString('en-GB')` (fallback `'Permanent / Ongoing'`), and conditionally renders `remarks` when non-empty.
  5. Renders a `Back to Edit` button wired to `onBack` and a `Confirm & Issue Hardware` (or `'Committing Allocation...'` when `loading` is `true`) button wired to `onConfirm`; both buttons are disabled while `loading` is `true`.

---

### `client/src/components/allocation/AssetAllocationModal.jsx`

[AssetAllocationModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx) orchestrates the multi-step asset allocation wizard modal (Step 1: form selection, Step 2: review, Step 3: printable handover sheet). It manages form state, fetches available stock from the API, validates selections, and commits the allocation transaction.

#### `AssetAllocationModal({ initialEmployee = null, initialAsset = null, initialAssets = [], employees = [], assets = [], departments = [], locations = [], onClose, onSuccess })` — [L12-L323](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L12-L323)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `initialEmployee` (`Object|null`, default `null`): Pre-selected employee; if provided, locks `EmployeeSelector`.
  - `initialAsset` (`Object|null`, default `null`): Single pre-selected asset to include if `initialAssets` is empty.
  - `initialAssets` (`Array<Object>`, default `[]`): Array of pre-selected assets.
  - `employees` (`Array<Object>`, default `[]`): Employee directory passed to `EmployeeSelector`.
  - `assets` (`Array<Object>`, default `[]`): Full asset inventory used for employee current-custody lookup and API fallback.
  - `departments` (`Array`, default `[]`): Accepted prop (unused in render).
  - `locations` (`Array`, default `[]`): Accepted prop (unused in render).
  - `onClose` (`Function`): Callback to close the modal.
  - `onSuccess` (`Function`): Optional callback invoked with allocated assets after successful submission.
- **Returns / Output**: In Step 3 (when `allocationResult` is set), returns `<HandoverDocument />`. In Steps 1 and 2, returns a modal overlay JSX tree wrapping `EmployeeSelector`, `AvailableAssetSelector`, and `AllocationDetailsForm` (Step 1) or `AllocationReview` (Step 2).
- **Detailed Behavior**:
  1. Initializes wizard `step` to `1`, `selectedEmployee` to `initialEmployee`, and `selectedAssets` via lazy `useState` initializer ([L31-L35](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L31-L35)) preferring `initialAssets` if non-empty, otherwise `[initialAsset]` if provided, otherwise `[]`.
  2. Initializes `allocationDate` to today's ISO date (`YYYY-MM-DD`), `location` from `initialEmployee?.location || initialAsset?.plant || 'Vitromed'`, `purpose` to `'Regular Work'`, `expectedReturnDate` to `''`, `remarks` to `''`, and stock/submission states.
  3. Runs a `useEffect` ([L55-L86](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L55-L86)) with a `mounted` cleanup flag to fetch `api.getAvailableAssets()`. Ensures `initialAsset` and `initialAssets` are prepended to `availableStock` if missing; on failure, logs a warning and falls back to `assets.filter((a) => a.status === 'Available')`.
  4. Provides inline handlers on JSX elements: stops overlay click propagation on modal content ([L186](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L186)), updates `selectedEmployee` and `location` on employee selection ([L243-L246](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L243-L246)), clears `selectedEmployee` ([L247](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L247)), and navigates back to Step 1 from `AllocationReview` ([L284](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L284)).
  5. Renders Step 3 `<HandoverDocument />` when `step === 3 && allocationResult`, otherwise renders the Step 1 form or Step 2 review inside the modal shell.

##### `handleToggleAsset(asset)` (inner function of `AssetAllocationModal`) — [L89-L98](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L89-L98)
- **Kind**: Event Handler
- **Parameters / Props**: `asset` (`Object`) — Asset object to add or remove from selection.
- **Returns / Output**: `void` (updates `selectedAssets` state).
- **Detailed Behavior**: Checks whether `asset._id` already exists in `selectedAssets`; removes it if present, or appends `asset` to the array if absent.

##### `handleRemoveAsset(assetId)` (inner function of `AssetAllocationModal`) — [L100-L102](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L100-L102)
- **Kind**: Event Handler
- **Parameters / Props**: `assetId` (`string`) — `_id` of the asset to remove from `selectedAssets`.
- **Returns / Output**: `void` (updates `selectedAssets` state).
- **Detailed Behavior**: Filters out the asset whose `_id` matches `assetId` from `selectedAssets`.

##### `handleProceedToReview(e)` (inner function of `AssetAllocationModal`) — [L105-L114](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L105-L114)
- **Kind**: Event Handler (Form Submit Handler)
- **Parameters / Props**: `e` (`Event`) — Form submission event.
- **Returns / Output**: `void` (may return toast error call result early, or advances `step` to `2`).
- **Detailed Behavior**: Calls `e.preventDefault()`. Validates that `selectedEmployee` is selected and `selectedAssets.length > 0`, displaying `toast.error` messages if either check fails; otherwise sets `step` to `2`.

##### `handleConfirmAllocation()` (inner function of `AssetAllocationModal`) — [L117-L165](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AssetAllocationModal.jsx#L117-L165)
- **Kind**: Async Event Handler
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Guards against missing `selectedEmployee` or empty `selectedAssets`.
  2. Sets `submitting` to `true`, constructs the allocation payload (`employeeId`, `employeeName`, `employeeCode`, `email`, `department`, `location`, `assetIds`, `allocationDate`, `purpose`, `expectedReturnDate`, `remarks`, `actorName` from `useAuth().user`), and calls `await api.allocateAssets(payload)`.
  3. On success, shows a success toast, populates `allocationResult` (using `res.allocationId` or a generated `'ALC-VIT-xxxxxx'` fallback and `res.assets || selectedAssets`), invokes `onSuccess(res.assets || selectedAssets)` if provided, and advances `step` to `3` to show `HandoverDocument`.
  4. On error, displays `toast.error(err.message || 'Failed to complete allocation', 'Allocation Error')`.
  5. Always resets `submitting` to `false` in `finally`.

---

### `client/src/components/allocation/AvailableAssetSelector.jsx`

[AvailableAssetSelector.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AvailableAssetSelector.jsx) provides a searchable, category-tabbed multi-select list of available inventory assets along with a tray displaying specifications of currently selected hardware.

#### `AvailableAssetSelector({ availableAssets = [], selectedAssets = [], onToggleAsset, onRemoveAsset })` — [L17-L316](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AvailableAssetSelector.jsx#L17-L316)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `availableAssets` (`Array<Object>`, default `[]`): Pool of candidate assets to filter and display.
  - `selectedAssets` (`Array<Object>`, default `[]`): Currently selected asset objects.
  - `onToggleAsset` (`Function`): Callback invoked with an `asset` object when its list row is clicked.
  - `onRemoveAsset` (`Function`): Callback invoked with `asset._id` when the remove button in the selected tray is clicked.
- **Returns / Output**: JSX `<div>` containing the selection counter header, search input with clear button, horizontal `CATEGORY_TABS` filter pills, scrollable list of matching `'Available'` assets, and a conditional `Selected Hardware Tray & Specifications` section.
- **Detailed Behavior**:
  1. Maintains `activeTab` (default `'All'`) and `searchTerm` (default `''`) state.
  2. Computes `filteredAssets` via `useMemo` ([L27-L71](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AvailableAssetSelector.jsx#L27-L71)), filtering `availableAssets` to items with `status === 'Available'`, matching `category`/`deviceType` keywords against `activeTab` across 9 specific device categories (or `'All'`), and matching `searchTerm` against `assetNo`, `sr`, `make`, `model`, `deviceType`, or `plant`.
  3. Renders search input (`onChange` updates `searchTerm`, clear button resets `searchTerm` to `''`) and category pill buttons (`onClick` sets `activeTab`).
  4. Renders each matching asset row with a checkbox, hover background handlers (`onMouseEnter`/`onMouseLeave`), tag/make/model/serial/location details, and row click handler calling `onToggleAsset(asset)`.
  5. When `selectedAssets.length > 0`, renders a preview card per selected asset extracting CPU, RAM, storage, OS, and accessories from top-level fields or `asset.specifications`, with an `X` button calling `onRemoveAsset(asset._id)`.

##### `isSelected(assetId)` (inner function of `AvailableAssetSelector`) — [L73](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/AvailableAssetSelector.jsx#L73)
- **Kind**: Helper Function
- **Parameters / Props**: `assetId` (`string`) — Asset `_id` to check.
- **Returns / Output**: `boolean` — `true` if an asset with `_id === assetId` exists in `selectedAssets`.
- **Detailed Behavior**: Calls `selectedAssets.some((a) => a._id === assetId)`.

---

### `client/src/components/allocation/EmployeeSelector.jsx`

[EmployeeSelector.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/EmployeeSelector.jsx) handles searching and selecting an active employee custodian, and displays the selected employee's profile along with any IT assets currently assigned to them.

#### `EmployeeSelector({ employees = [], assets = [], selectedEmployee, onSelectEmployee, onClearEmployee, disabled = false })` — [L4-L456](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/EmployeeSelector.jsx#L4-L456)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `employees` (`Array<Object>`, default `[]`): Full list of employees to search.
  - `assets` (`Array<Object>`, default `[]`): Full asset list used to determine assets currently assigned to `selectedEmployee`.
  - `selectedEmployee` (`Object|null`): Currently chosen employee object, or `null` to render search mode.
  - `onSelectEmployee` (`Function`): Callback invoked with the chosen employee object.
  - `onClearEmployee` (`Function`): Callback invoked when clicking `Change Employee`.
  - `disabled` (`boolean`, default `false`): When `true`, hides the `Change Employee` button.
- **Returns / Output**: When `selectedEmployee` is truthy, returns a profile summary card with avatar initial, employee metadata, optional `Change Employee` button, and a `Currently Assigned Equipment` summary box. Otherwise, returns a searchable dropdown input and floating staff directory list.
- **Detailed Behavior**:
  1. Tracks `searchTerm`, `isDropdownOpen`, and `containerRef`.
  2. Attaches a `document` `mousedown` listener via `useEffect` ([L17-L25](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/EmployeeSelector.jsx#L17-L25)) to close the dropdown on outside clicks.
  3. Computes `filteredEmployees` via `useMemo` ([L28-L39](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/EmployeeSelector.jsx#L28-L39)), excluding employees with `status === 'Resigned'` or `'Inactive'`. Returns the first 8 active employees when `searchTerm` is empty, or up to 12 matches across `name`, `employeeId`, `department`, and `email`.
  4. Computes `currentAssignedAssets` via `useMemo` ([L42-L62](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/EmployeeSelector.jsx#L42-L62)) by filtering `assets` where `status === 'Assigned'` and matching non-placeholder `employeeId`/`empCode`, `email`/`mailId`, or `name`/`userName` (case-insensitive).
  5. In search mode, wires input `onChange` (sets `searchTerm` and opens dropdown), `onFocus` (opens dropdown), `onKeyDown` (closes on `'Escape'`), clear button, toggle chevron button, header/top close buttons, and option buttons that invoke `onSelectEmployee(emp)`, close the dropdown, and reset `searchTerm`.

##### `handleClickOutside(event)` (inner function inside `useEffect` of `EmployeeSelector`) — [L18-L22](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/EmployeeSelector.jsx#L18-L22)
- **Kind**: Event Handler
- **Parameters / Props**: `event` (`MouseEvent`) — Document `mousedown` event.
- **Returns / Output**: `void`
- **Detailed Behavior**: Checks if `containerRef.current` exists and does not contain `event.target`; if so, calls `setIsDropdownOpen(false)`.

##### `isNA(val)` (inner helper inside `currentAssignedAssets` `useMemo` of `EmployeeSelector`) — [L48](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/EmployeeSelector.jsx#L48)
- **Kind**: Helper Function
- **Parameters / Props**: `val` (`string`) — Normalized lowercase string field to check.
- **Returns / Output**: `boolean`
- **Detailed Behavior**: Returns `true` if `val` is falsy or matches one of the placeholder strings `'n/a'`, `'na'`, `'none'`, `'-'`, `'unassigned'`, or `'null'`.

---

### `client/src/components/allocation/HandoverDocument.jsx`

[HandoverDocument.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/HandoverDocument.jsx) renders the Step 3 official, A4 print-ready IT Asset Handover & Undertaking modal sheet after an allocation succeeds. It displays custodian details, an inventory table with category-aware specifications, security undertaking terms, signature blocks, and print controls.

#### `HandoverDocument({ allocationRef, employee, issuedAssets = [], allocationDate, location, purpose, remarks, onClose })` — [L5-L279](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/HandoverDocument.jsx#L5-L279)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `allocationRef` (`string`): Allocation reference identifier (falls back to `'ALC-VIT-OFFICIAL'`).
  - `employee` (`Object`): Recipient employee object (`name`, `employeeId`, `department`, `designation`, `email`).
  - `issuedAssets` (`Array<Object>`, default `[]`): List of issued hardware asset records to tabulate.
  - `allocationDate` (`string`): Allocation date string formatted to `en-GB` (`DD Mon YYYY`), defaulting to today if omitted.
  - `location` (`string`): Issuing facility name (falls back to `'Vitromed'`).
  - `purpose` (`string`): Purpose of issuance (falls back to `'Regular Work'`).
  - `remarks` (`string`): Accepted prop (not rendered in the document body).
  - `onClose` (`Function`): Callback invoked when clicking the overlay or close icon button.
- **Returns / Output**: JSX modal overlay with embedded `@media print` CSS rules, a `.no-print` action bar (`Print Handover Sheet` and close buttons), and the printable handover document body containing header branding, `1. Custodian Details`, `2. Issued IT Assets & Serial Inventory`, `3. Custodian Undertaking & Security Terms`, and signature lines.
- **Detailed Behavior**:
  1. Formats `allocationDate` (or the current date) using `toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })`.
  2. Injects an inline `<style>` tag configuring A4 portrait print layout and hiding `.app-main-layout`, `.no-print`, `.sidebar`, `.app-header`, and `.toast-container` during printing.
  3. Stops click propagation on the printable card (`onClick={(e) => e.stopPropagation()}` at [L77](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/HandoverDocument.jsx#L77)).
  4. Maps over `issuedAssets` to render each item's index, asset tag, category/type, make/model, serial number, and an inline IIFE ([L195-L238](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/HandoverDocument.jsx#L195-L238)) that formats category-specific specs (`power`, `network`, `printer`, `display`, or standard compute processor/RAM/storage/accessories).
  5. Renders the 4-point custodian undertaking list and two signature blocks (`employee?.name` and `IT Department Representative`).

##### `handlePrint()` (inner function of `HandoverDocument`) — [L15-L17](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/allocation/HandoverDocument.jsx#L15-L17)
- **Kind**: Event Handler
- **Parameters / Props**: None
- **Returns / Output**: `void`
- **Detailed Behavior**: Invokes `window.print()` to open the browser print dialog for the formatted handover sheet.

---

### `client/src/components/inward/AccessoryChecklist.jsx`
[AccessoryChecklist.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/AccessoryChecklist.jsx)

Renders a responsive checklist grid of standard hardware accessories (`monitor`, `keyboard`, `mouse`, `powerAdapter`, `cables`, `other`) for an inward shipment form. Allows toggling whether each accessory was received (`Yes`/`No`) and entering an optional description when marked as received.

#### `AccessoryChecklist({ accessories = {}, onChange })` — [L13-L136](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/AccessoryChecklist.jsx#L13-L136)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `accessories` (`Object`, optional, defaults to `{}`): Map of accessory keys to `{ received: boolean, description: string }` objects.
  - `onChange` (`Function`, required when interactive): Callback invoked with the updated `accessories` object whenever a toggle or description changes.
- **Returns / Output**: JSX `<div>` containing a responsive CSS grid (`repeat(auto-fit, minmax(280px, 1fr))`) of accessory cards, each with an icon, label, `Yes`/`No` toggle buttons, and a conditional text input for the accessory description.
- **Detailed Behavior**:
  1. Iterates over the module-level `STANDARD_ACCESSORIES` array (`monitor`, `keyboard`, `mouse`, `powerAdapter`, `cables`, `other`).
  2. For each item, reads `accessories[item.key]` (defaulting to `{ received: false, description: '' }`) and derives `isReceived = Boolean(accState.received)`.
  3. Styles each card dynamically: blue highlight (`rgba(2, 132, 199, 0.05)` background and `rgba(2, 132, 199, 0.3)` border) when `isReceived` is `true`, or raised neutral surface styling when `false`.
  4. Renders a `Yes` button (`onClick={() => handleToggle(item.key, true)}`) and a `No` button (`onClick={() => handleToggle(item.key, false)}`) in a segmented control.
  5. When `isReceived` is `true`, conditionally renders a text `<input>` with placeholder `'e.g. ' + item.defaultDesc`, bound to `accState.description || ''` and calling `handleDescChange(item.key, e.target.value)` on change.

##### Inner Function: `handleToggle(key, received)` — [L14-L23](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/AccessoryChecklist.jsx#L14-L23)
- **Kind**: Inner Event Handler (of `AccessoryChecklist`)
- **Parameters / Props**:
  - `key` (`string`): Accessory identifier from `STANDARD_ACCESSORIES`.
  - `received` (`boolean`): Whether the accessory was received (`true` for Yes, `false` for No).
- **Returns / Output**: `void` (invokes `onChange`).
- **Detailed Behavior**:
  1. Reads the existing entry `accessories[key]` or defaults to `{ received: false, description: '' }`.
  2. Calls `onChange` with a shallow-cloned `accessories` object where `[key]` is set to `{ received, description: received ? (current.description || '') : '' }`, preserving any existing description when toggled to `true` and clearing `description` to `''` when toggled to `false`.

##### Inner Function: `handleDescChange(key, description)` — [L25-L35](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/AccessoryChecklist.jsx#L25-L35)
- **Kind**: Inner Event Handler (of `AccessoryChecklist`)
- **Parameters / Props**:
  - `key` (`string`): Accessory identifier from `STANDARD_ACCESSORIES`.
  - `description` (`string`): Updated text value from the description input.
- **Returns / Output**: `void` (invokes `onChange`).
- **Detailed Behavior**:
  1. Reads the existing entry `accessories[key]` or defaults to `{ received: true, description: '' }`.
  2. Calls `onChange` with a shallow-cloned `accessories` object where `[key]` spreads `current`, forces `received: true`, and updates `description`.

---

### `client/src/components/inward/DynamicSpecifications.jsx`
[DynamicSpecifications.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/DynamicSpecifications.jsx)

Dynamically renders device-specific technical specification form fields based on the selected asset `category` and `deviceType`. Uses `getSpecificationsForDevice` from `assetSpecificationConfig` to determine the schema of `<select>` and `<input>` controls.

#### `DynamicSpecifications({ category = 'Computers & Laptops', deviceType = 'Laptop', specifications = {}, onChange })` — [L5-L74](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/DynamicSpecifications.jsx#L5-L74)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `category` (`string`, optional, defaults to `'Computers & Laptops'`): Asset category used to look up specification fields.
  - `deviceType` (`string`, optional, defaults to `'Laptop'`): Specific device type used to look up specification fields.
  - `specifications` (`Object`, optional, defaults to `{}`): Current key-value map of technical specification values.
  - `onChange` (`Function`, required when interactive): Callback invoked with the updated `specifications` object when any field value changes.
- **Returns / Output**: JSX `<div>` containing either an empty-state message when no fields apply, or a responsive CSS grid (`repeat(auto-fit, minmax(240px, 1fr))`) of labeled `<select>` and `<input type="text">` form controls.
- **Detailed Behavior**:
  1. Calls `getSpecificationsForDevice(category, deviceType)` to retrieve the array of specification field definitions (`fields`).
  2. If `!fields || fields.length === 0`, renders an italic muted message: `"No special technical parameters required for this item type."`.
  3. Otherwise, maps over `fields` and reads `val = specifications[f.key] || ''`.
  4. For fields with `f.type === 'select'`, renders a `<select className="form-select">` with a default blank option (`-- ${f.placeholder || 'Select ' + f.label} --`), maps `(f.options || [])` into `<option>` elements, and calls `handleFieldChange(f.key, e.target.value)` on change.
  5. For all other field types, renders an `<input type="text" className="form-control">` with `placeholder={f.placeholder || ''}`, bound to `val`, calling `handleFieldChange(f.key, e.target.value)` on change.

##### Inner Function: `handleFieldChange(key, value)` — [L13-L18](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/DynamicSpecifications.jsx#L13-L18)
- **Kind**: Inner Event Handler (of `DynamicSpecifications`)
- **Parameters / Props**:
  - `key` (`string`): Specification field key (`f.key`).
  - `value` (`string`): New input or select value.
- **Returns / Output**: `void` (invokes `onChange`).
- **Detailed Behavior**:
  1. Invokes `onChange` with a shallow copy of `specifications` with `[key]` updated to `value`.

---

### `client/src/components/inward/InwardDetailModal.jsx`
[InwardDetailModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardDetailModal.jsx)

Displays a detailed modal view for a single inward shipment record, including receipt/invoice details, technical specifications, bundled accessories, attachments, and generated Asset Master records. Also provides workflows to verify received items, report physical discrepancies, and convert verified inward quantities into Asset Master inventory records.

#### `InwardDetailModal({ inward, onClose, onViewAsset, onRefresh })` — [L23-L676](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardDetailModal.jsx#L23-L676)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `inward` (`Object`): The inward shipment record (containing `_id`, `inwardNumber`, `status`, `vendor`, `receivedDate`/`inwardDate`/`createdAt`, `invoiceNumber`, `purchaseOrderNumber`/`poNumber`, `quantity`, `manufacturer`, `model`, `deviceType`, `category`, `specifications`, `accessories`, `createdAssets`, `notes`, `attachments`, `createdBy`).
  - `onClose` (`Function`): Callback to close the modal.
  - `onViewAsset` (`Function`, optional): Callback receiving an asset object when the user clicks "View Asset" on a generated asset tile.
  - `onRefresh` (`Function`, optional): Callback invoked after verification or asset creation succeeds to refresh parent data.
- **Returns / Output**: JSX modal overlay (`div.modal-overlay`) containing the header, scrollable body with action bars/forms and 4 detail sections plus attachments/notes, and footer.
- **Detailed Behavior**:
  1. Reads the current user via `useAuth()` and toast helpers via `useToast()`.
  2. Initializes component state: `verifyLoading` (`false`), `createLoading` (`false`), `showVerifyPrompt` (`false`), `verificationNotes` (`''`), `hasDiscrepancy` (`false`), `discrepancyReason` (`''`), `customSerials` (an array of length `inward.quantity || 1` filled with `''`), `assetCondition` (`'Good'`), and `showCreateAssetsForm` (`false`).
  3. Computes `statusColor` and `statusBg` based on `inward.status`: green (`#10b981`) for `'Verified'`, `'Asset Created'`, or `'Verified & Created'`; red (`#f87171`) for `'Discrepancy'`; amber (`#fbbf24`) otherwise.
  4. Renders `.modal-overlay` with `onClick={onClose}` and stops click propagation on `.modal-content` (`onClick={(e) => e.stopPropagation()}`).
  5. In the header, renders the inward number, status badge (`inward.status || 'Received'`), vendor name, formatted date (`en-GB`), and a close icon button (`onClick={onClose}`).
  6. When `inward.status` is neither `'Asset Created'` nor `'Verified & Created'`, renders the Receipt Verification & Inventory Conversion action bar:
     - If `inward.status === 'Verified'`, renders a button (`onClick={() => setShowCreateAssetsForm(true)}`) to open the asset creation form.
     - Otherwise, renders `"Verify Received Items"` (`onClick` sets `hasDiscrepancy` to `false` and `showVerifyPrompt` to `true`) and `"Report Discrepancy"` (`onClick` sets `hasDiscrepancy` to `true` and `showVerifyPrompt` to `true`).
  7. When `showVerifyPrompt` is `true`, renders either a Discrepancy Reason input (`onChange={(e) => setDiscrepancyReason(e.target.value)}`) or a Verification Remarks input (`onChange={(e) => setVerificationNotes(e.target.value)}`), along with a `"Cancel"` button (`onClick={() => setShowVerifyPrompt(false)}`) and a submit button calling `handleConfirmVerification(!hasDiscrepancy)`.
  8. When `showCreateAssetsForm` is `true`, renders a `<form onSubmit={handleCreateAssets}>` with `inward.quantity || 1` serial number inputs (`Array.from({ length: inward.quantity || 1 }).map(...)`), where each input's `onChange` updates `customSerials[idx]` via functional state update, plus a `"Cancel"` button (`onClick={() => setShowCreateAssetsForm(false)}`) and a submit button.
  9. Renders Section 1 (Receipt & Invoice Information), Section 2 (Received Item & Specifications, formatting camelCase keys via `k.replace(/([A-Z])/g, ' $1')`), Section 3 (Accessories Received, filtering `inward.accessories` entries where `acc && acc.received`), and Section 4 (Generated Inventory Asset Master Records when `inward.createdAssets?.length > 0`, where clicking `"View Asset"` invokes `onClose()` followed by `onViewAsset(asset)`).
  10. Renders notes and attachment links (`target="_blank"`), and a footer displaying `inward.createdBy || 'IT Admin'` and a `"Close"` button (`onClick={onClose}`).

##### Inner Function: `handleConfirmVerification(isVerified)` — [L62-L84](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardDetailModal.jsx#L62-L84)
- **Kind**: Inner Async Event Handler (of `InwardDetailModal`)
- **Parameters / Props**:
  - `isVerified` (`boolean`): `true` to mark the shipment as `'Verified'`, `false` to mark it as `'Discrepancy'`.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `verifyLoading` to `true`.
  2. Calls `api.verifyInwardAssets(inward._id, { status: isVerified ? 'Verified' : 'Discrepancy', verificationNotes, hasDiscrepancy: !isVerified, discrepancyReason: isVerified ? '' : discrepancyReason, actorName: user?.name || 'IT Admin' })`.
  3. On success, displays a success toast (`'Inward shipment verified successfully!'` or `'Discrepancy reported for inward shipment'`), closes the verification prompt (`setShowVerifyPrompt(false)`), and invokes `onRefresh()` if provided.
  4. On error, displays an error toast with `err.message || 'Failed to update verification status'`.
  5. In the `finally` block, resets `verifyLoading` to `false`.

##### Inner Function: `handleCreateAssets(e)` — [L87-L108](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardDetailModal.jsx#L87-L108)
- **Kind**: Inner Async Form Submit Handler (of `InwardDetailModal`)
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and sets `createLoading` to `true`.
  2. Calls `api.createAssetsFromInward(inward._id, { customSerials, condition: assetCondition, actorName: user?.name || 'IT Admin' })`.
  3. On success, displays a success toast showing the count of created assets (`res.data?.createdAssets?.length || inward.quantity`), hides the form (`setShowCreateAssetsForm(false)`), and invokes `onRefresh()` if provided.
  4. On error, displays an error toast with `err.message || 'Failed to create inventory assets'`.
  5. In the `finally` block, resets `createLoading` to `false`.

---

### `client/src/components/inward/InwardForm.jsx`

[InwardForm.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx)

Provides a modal form component for creating or editing hardware inward receipt records across four structured sections: receipt/vendor details, received item and dynamic technical specifications, accessories checklist, and notes/supporting attachments. It handles base64 file uploads via `FileReader` and submits payloads to the inward API service.

#### `InwardForm({ inward = null, vendors = [], onClose, onSuccess })` — [L23-L685](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx#L23-L685)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `inward` (`object | null`, default `null`): Existing inward record when editing; if truthy with `_id`, switches form to edit mode.
  - `vendors` (`Array<object>`, default `[]`): Vendor records used to populate `<datalist id="vendor-options">` autocomplete suggestions (`v._id || v.name`, `v.name`).
  - `onClose` (`Function`): Callback invoked to close the modal (via overlay click, header close `X` button, footer `Cancel` button, or after successful save).
  - `onSuccess` (`Function`): Optional callback invoked after a successful create or update API request.
- **Returns / Output**: Renders a modal dialog (`div.modal-overlay` > `div.modal-content`) containing a header, a 4-section scrollable `<form>` (`Receipt & Vendor Details`, `Received Item & Technical Specifications` with `<DynamicSpecifications />`, `Accessories Received Checklist` with `<AccessoryChecklist />`, and `Notes & Supporting Attachments`), and a footer with `Cancel` and submit (`Record Inward Shipment` / `Update Inward Record` / `Saving...`) buttons.
- **Detailed Behavior**:
  1. Reads `user` from `useAuth()` and `toast` from `useToast()`, and initializes `loading` (`false`) and `isEdit` (`Boolean(inward && inward._id)`).
  2. Initializes controlled form states from `inward` (or defaults):
     - Section 1: `receivedDate` (formatted as `YYYY-MM-DD`, defaulting to today), `vendor` (`''`), `invoiceNumber` (`''`), `purchaseOrderNumber` (`inward?.purchaseOrderNumber || inward?.poNumber || ''`), and `invoiceAttachment` (first attachment with `fileType === 'Invoice'`, or `null`).
     - Section 2: `category` (`'Computers & Laptops'`), `deviceType` (`'Laptop'`), `quantity` (`1`), `manufacturer` (`''`), `model` (`''`), and `specifications` (`{}`).
     - Section 3: `accessories` (defaults to `{ monitor, keyboard, mouse, powerAdapter, cables, other }` each with `{ received: false, description: '' }`).
     - Section 4: `notes` (`inward?.notes || inward?.remarks || ''`) and `attachments` (`inward?.attachments || []`).
  3. Computes `availableDeviceTypes` from `DEVICE_TYPES_BY_CATEGORY[category] || ['Other']`.
  4. Renders inline event handlers for modal interaction (`onClick={(e) => e.stopPropagation()}` on `.modal-content`), controlled inputs, removing `invoiceAttachment` (`setInvoiceAttachment(null)`), and removing items from `attachments` by index (`setAttachments((prev) => prev.filter((_, i) => i !== idx))`).

##### Inner Hook: `useEffect` (Device Type Sync) — [L77-L81](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx#L77-L81)
- **Kind**: React Hook (`useEffect`)
- **Parameters / Props**: Dependency array `[category]`
- **Returns / Output**: `undefined` (side effect only)
- **Detailed Behavior**: Whenever `category` changes, checks if the current `deviceType` exists in `availableDeviceTypes`; if not, resets `deviceType` to `availableDeviceTypes[0] || 'Other'`.

##### Inner Function: `handleInvoiceUpload(e)` — [L84-L99](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx#L84-L99)
- **Kind**: Event Handler (Inner Function of `InwardForm`)
- **Parameters / Props**:
  - `e` (`React.ChangeEvent<HTMLInputElement>`): File input change event (`accept="image/*,application/pdf"`).
- **Returns / Output**: `undefined` (updates `invoiceAttachment` state asynchronously).
- **Detailed Behavior**:
  1. Extracts `const file = e.target.files[0]`; returns early if no file is selected.
  2. Instantiates a `FileReader`, attaches an `onload` handler ([L89-L97](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx#L89-L97)) that builds `{ fileName: file.name, fileUrl: uploadEvent.target.result, fileType: 'Invoice', uploadedAt: new Date() }` and stores it via `setInvoiceAttachment(doc)`.
  3. Calls `reader.readAsDataURL(file)` to encode the file as a base64 Data URL.

##### Inner Function: `handleSupportingDocUpload(e)` — [L102-L117](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx#L102-L117)
- **Kind**: Event Handler (Inner Function of `InwardForm`)
- **Parameters / Props**:
  - `e` (`React.ChangeEvent<HTMLInputElement>`): File input change event (`accept="image/*,application/pdf"`).
- **Returns / Output**: `undefined` (appends document object to `attachments` state asynchronously).
- **Detailed Behavior**:
  1. Extracts `const file = e.target.files[0]`; returns early if no file is selected.
  2. Instantiates a `FileReader`, attaches an `onload` handler ([L107-L115](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx#L107-L115)) that builds `{ fileName: file.name, fileUrl: uploadEvent.target.result, fileType: 'Delivery Challan', uploadedAt: new Date() }` and appends it via `setAttachments((prev) => [...prev, doc])`.
  3. Calls `reader.readAsDataURL(file)`.

##### Inner Function: `handleSubmit(e)` — [L119-L174](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardForm.jsx#L119-L174)
- **Kind**: Async Event Handler (Inner Function of `InwardForm`)
- **Parameters / Props**:
  - `e` (`React.FormEvent<HTMLFormElement>`): Form submission event.
- **Returns / Output**: `Promise<void>` (or returns early with the result of `toast.error(...)` if validation fails).
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Validates that `vendor.trim()` is non-empty; otherwise shows `toast.error('Please specify a vendor name')` and aborts.
  3. Parses `quantity` with `parseInt(quantity, 10)`; if `isNaN(qty) || qty < 1`, shows `toast.error('Quantity must be at least 1 unit')` and aborts.
  4. Sets `loading` to `true`.
  5. Combines `attachments` with `invoiceAttachment` (prepended via `unshift` if `invoiceAttachment` exists and no item in `allAttachments` already shares its `fileName`).
  6. Builds `payload` containing trimmed text fields (`vendor`, `invoiceNumber`, `purchaseOrderNumber`, `notes`, `manufacturer`, `model`), `receivedDate`, `category`, `deviceType`, `quantity: qty`, `specifications`, `accessories`, `attachments: allAttachments`, and `actorName: user?.name || 'IT Admin'`.
  7. In a `try/catch/finally` block:
     - If `isEdit` is true, calls `await api.updateInward(inward._id, payload)` and shows `toast.success('Inward receipt record updated successfully', 'Inward Updated')`.
     - Otherwise, calls `await api.createInward(payload)` and shows `toast.success(\`Inward \${res.data?.inwardNumber || ''} recorded successfully!\`, 'Shipment Received')`.
     - Invokes `onSuccess()` (if provided) and `onClose()`.
     - On error, displays `toast.error(err.message || 'Failed to save Inward record', 'Save Error')`.
     - In `finally`, resets `setLoading(false)`.

---

### `client/src/components/inward/InwardRegister.jsx`

[InwardRegister.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx)

Implements the main Inward & Material Receiving Register page, displaying summary KPI cards, search and category/status filtering controls, and a tabular register of incoming hardware shipments. It orchestrates inward creation/editing (`InwardForm`), detailed inspection/verification (`InwardDetailModal`), Excel template download, and bulk Excel import (`BulkImportExportModal`).

#### `InwardRegister({ vendors = [], onViewAsset, onInwardCreated, onAssetCreated, onRefresh })` — [L30-L576](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L30-L576)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `vendors` (`Array<object>`, default `[]`): Vendor list passed down to `InwardForm`.
  - `onViewAsset` (`Function`): Callback passed to `InwardDetailModal` to navigate to or view a created asset.
  - `onInwardCreated` (`Function`): Optional callback invoked after creating/updating an inward record or completing a bulk import.
  - `onAssetCreated` (`Function`): Optional callback invoked when bulk import succeeds (`onImportSuccess`).
  - `onRefresh` (`Function`): Optional parent refresh callback invoked on bulk import success.
- **Returns / Output**: Renders `div.page-container` containing:
  - Page header with total shipment/unit badge and action buttons (`Download Excel Format`, `Bulk Inward (Excel)`, `+ Record Inward Entry`).
  - Four KPI stat cards (`Total Inward Shipments`, `Pending Verification`, `Verified & Created`, `Total Units Received`).
  - Filter toolbar with debounced/controlled text search (plus clear `X` button), category dropdown (`INWARD_CATEGORIES`), status dropdown, and `Refresh` button.
  - Data table of `filteredInwards` with clickable inward numbers, formatted dates (`en-GB`), status badges, and row actions (`Details`, conditional `Edit` when status is neither `'Asset Created'` nor `'Verified & Created'`, and `Delete`).
  - Conditional `<InwardForm />`, conditional `<InwardDetailModal />`, and `<BulkImportExportModal />`.
- **Detailed Behavior**:
  1. Initializes state: `inwards` (`[]`), `loading` (`false`), `searchQuery` (`''`), `categoryFilter` (`'All'`), `statusFilter` (`'All'`), `vendorFilter` (`'All'`), `showInwardForm` (`false`), `editingInward` (`null`), `selectedInwardForDetail` (`null`), and `showBulkModal` (`false`).
  2. Derives KPI metrics from `inwards`:
     - `totalShipments`: `inwards.length`
     - `totalReceivedQty`: sum of `parseInt(inw.quantity, 10) || 1`
     - `verifiedCount`: count of records with `status` in `['Verified', 'Asset Created', 'Verified & Created']`
     - `pendingVerificationCount`: count of records with `status` in `['Received', 'Verification Pending']`
  3. Wires inline UI/modal handlers:
     - **Download Excel Format button `onClick`** ([L155-L158](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L155-L158)): calls `downloadInwardExcelTemplate({ filename: 'Inward_Assets_Upload_Template.xlsx', includeSamples: true })` and displays a success toast.
     - **Bulk Inward button `onClick`** ([L177](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L177)): opens `BulkImportExportModal` via `setShowBulkModal(true)`.
     - **Record Inward Entry button `onClick`** ([L193-L196](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L193-L196)): clears `editingInward` and sets `showInwardForm` to `true`.
     - **InwardForm `onClose` / `onSuccess`** ([L538-L545](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L538-L545)): closes form and resets `editingInward`; on success, reloads inwards via `loadInwards()` and invokes `onInwardCreated?.()`.
     - **InwardDetailModal `onClose` / `onRefresh`** ([L553-L560](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L553-L560)): clears `selectedInwardForDetail` on close; on refresh, reloads inwards and re-fetches `api.getInwardById(selectedInwardForDetail._id)` to update `selectedInwardForDetail` if `res?.data` is returned (swallowing fetch errors).
     - **BulkImportExportModal `onClose` / `onImportSuccess`** ([L566-L572](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L566-L572)): closes bulk modal; on import success, reloads inwards and invokes `onInwardCreated?.()`, `onAssetCreated?.()`, and `onRefresh?.()`.

##### Inner Function: `loadInwards()` — [L52-L66](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L52-L66)
- **Kind**: Async Helper Function (Inner Function of `InwardRegister`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>` (updates `inwards` and `loading` state).
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Calls `await api.getInwards()`.
  3. If `res && res.success && Array.isArray(res.data)`, updates `inwards` with `res.data`; else if `Array.isArray(res)`, updates `inwards` with `res`.
  4. Logs a warning (`console.warn('Error loading inwards:', err)`) if an exception occurs, and always resets `loading` to `false` in `finally`.

##### Inner Hook: `useEffect` (Initial Fetch) — [L68-L70](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L68-L70)
- **Kind**: React Hook (`useEffect`)
- **Parameters / Props**: Dependency array `[]`
- **Returns / Output**: `undefined` (side effect only)
- **Detailed Behavior**: Calls `loadInwards()` once on component mount to populate the register table.

##### Inner Hook: `filteredInwards` (`useMemo`) — [L73-L92](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L73-L92)
- **Kind**: Memoized Computation (`useMemo`)
- **Parameters / Props**: Dependencies `[inwards, searchQuery, categoryFilter, statusFilter, vendorFilter]`
- **Returns / Output**: `Array<object>` — filtered subset of `inwards`.
- **Detailed Behavior**:
  1. Trims and lowercases `searchQuery` into `q`.
  2. Filters `inwards` by checking `matchesSearch` (case-insensitive substring match against `inwardNumber`, `vendor`, `invoiceNumber`, `purchaseOrderNumber || poNumber`, `manufacturer`, `model`, or `deviceType`), `matchesCat` (`categoryFilter === 'All' || inw.category === categoryFilter`), `matchesStatus` (`statusFilter === 'All' || inw.status === statusFilter`), and `matchesVendor` (`vendorFilter === 'All' || inw.vendor === vendorFilter`).

##### Inner Function: `handleDelete(inw)` — [L104-L113](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inward/InwardRegister.jsx#L104-L113)
- **Kind**: Async Event Handler (Inner Function of `InwardRegister`)
- **Parameters / Props**:
  - `inw` (`object`): Inward record object containing `_id` and `inwardNumber`.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Prompts the user via `window.confirm(\`Are you sure you want to delete inward receipt \${inw.inwardNumber}?\`)`; returns early if canceled.
  2. Calls `await api.deleteInward(inw._id)`.
  3. On success, shows `toast.success(\`Inward \${inw.inwardNumber} deleted successfully\`)` and calls `loadInwards()` to refresh the list.
  4. On error, displays `toast.error(err.message || 'Failed to delete inward')`.

---

### `client/src/components/addasset.jsx`

[addasset.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx) implements the multi-category hardware asset inwarding workflow (`Addasset`) along with a serial/tag placeholder validation helper (`isNAOrDummy`). It manages dynamic category-specific technical specification forms, sequential department-based asset tag generation, batch/multi-unit serial assignment, duplicate serial/tag checks, custodian allocation, invoice document attachment, live preview, review modal, and bulk spreadsheet import integration.

#### `isNAOrDummy(val)` — [L173-L181](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L173-L181)
- **Kind**: Exported Utility Function
- **Parameters / Props**: `val` (`any`) — value to check (typically a serial number or asset tag string).
- **Returns / Output**: `boolean` — `true` if `val` is empty, non-string, or represents a placeholder/dummy token; `false` otherwise.
- **Detailed Behavior**:
  1. Returns `true` if `val` is falsy or `typeof val !== 'string'`.
  2. Trims and lowercases `val` into `s`; returns `true` if `s` is empty.
  3. Checks exact membership in `['-', '--', '---', 'nil', 'null', 'none', 'unknown', 'not applicable', 'not available']`; returns `true` on match.
  4. Strips all non-alphanumeric characters (`s.replace(/[^a-z0-9]/g, '')`) into `clean` and returns `true` if `clean` matches `['na', 'none', 'nil', 'null', 'notapplicable', 'notavailable', 'unknown']`.
  5. Otherwise returns `false`.

#### `Addasset({ onAssetCreated, dbConnected = true, employees = [], departments = [], locations = [], vendors = [], assets = [] })` — [L183-L3968](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L183-L3968)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**:
  - `onAssetCreated` (`Function`, optional): Callback invoked after single or bulk asset creation or when clicking "View in Master Asset List".
  - `dbConnected` (`boolean`, default `true`): Database connectivity flag (accepted in props).
  - `employees` (`Array<Object>`, default `[]`): Employee directory records used for custodian search and selection.
  - `departments` (`Array<Object|string>`, default `[]`): Department records merged with `COMPANY_DEPARTMENTS`.
  - `locations` (`Array<Object|string>`, default `[]`): Plant/location records merged with `COMPANY_PLANTS`.
  - `vendors` (`Array<Object>`, default `[]`): Vendor records rendered in `<datalist id="vendor-list-options">`.
  - `assets` (`Array<Object>`, default `[]`): Existing inventory assets used for sequential tag calculation and duplicate detection.
- **Returns / Output**: JSX rendering the asset inwarding page: header with Excel template download and bulk upload actions, bulk callout banner, conditional success confirmation receipt card, 9-card category selector (`ASSET_CATEGORIES`), two-column layout with the multi-section inward form and sticky live preview card, review confirmation modal (`showReviewModal`), and `BulkImportExportModal` (`showBulkModal`).
- **Detailed Behavior**:
  - Consumes `useAuth()` (`user`) and `useToast()` (`toast`).
  - Manages component state for `activeCategory` (`'computing'`), `isAssetNoManual` (`false`), `formData` (initialized via lazy `useState` calling `generateNextDepartmentAssetTag`), `imagePreview`, `submitting`, `showReviewModal`, `createdSuccessAsset`, `showBulkModal`, `empSearchQuery`, `showPassword`, and `fileInputRef`.
  - **Key `useMemo` Computed Values**:
    - `currentCategory` ([L215-L217](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L215-L217)): Resolves the matching entry from `ASSET_CATEGORIES` for `activeCategory`, falling back to `ASSET_CATEGORIES[0]`.
    - `plantOptions` ([L220-L227](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L220-L227)): Merges `COMPANY_PLANTS` with trimmed `name` or `plantName` (or string) values from `locations` into a deduplicated array.
    - `departmentOptions` ([L229-L236](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L229-L236)): Merges `COMPANY_DEPARTMENTS` with trimmed `name`, `departmentName`, or `deptName` (or string) values from `departments` into a deduplicated array.
    - `duplicateAsset` ([L410-L417](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L410-L417)): Searches `assets` for a matching case-insensitive trimmed `sr` when `formData.sr` and candidate `a.sr` are not `isNAOrDummy`.
    - `duplicateTag` ([L420-L427](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L420-L427)): Searches `assets` for a matching case-insensitive trimmed `assetNo` when `formData.assetNo` and candidate `a.assetNo` are not `isNAOrDummy`.
    - `parsedSerials` ([L430-L436](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L430-L436)): Splits `formData.serialList` on `[\n,;\t]+`, trims tokens, and removes empty entries.
    - `warrantyDateError` ([L455-L458](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L455-L458)): Returns `true` if both `warrantyStartDate` and `warrantyEndDate` are set and `warrantyEndDate < warrantyStartDate`.
    - `filteredEmployees` ([L461-L471](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L461-L471)): Filters `employees` case-insensitively by `name`, `employeeId`, `department`, or `email` against `empSearchQuery`.
  - **Inner Functions & Handlers**:

##### `calculateNextAssetTag(offset = 0, deviceTypeOverride = formData?.deviceType || 'Laptop', departmentOverride = formData?.department || COMPANY_DEPARTMENTS[0] || 'IT', categoryOverride = activeCategory)` — [L201-L213](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L201-L213)
- **Kind**: Inner Helper Function (of `Addasset`)
- **Parameters / Props**:
  - `offset` (`number`, default `0`): Index offset for multi-unit batch tag generation.
  - `deviceTypeOverride` (`string`, defaults to `formData?.deviceType || 'Laptop'`): Device sub-type used in tag prefixing.
  - `departmentOverride` (`string`, defaults to `formData?.department || COMPANY_DEPARTMENTS[0] || 'IT'`): Department code used in tag generation.
  - `categoryOverride` (`string`, defaults to `activeCategory`): Category identifier.
- **Returns / Output**: `string` — Next sequential department-based asset tag (`AST-<TYPE>-<DEPT>-<NNN>`).
- **Detailed Behavior**: Delegates to `generateNextDepartmentAssetTag({ deviceType: deviceTypeOverride, category: categoryOverride, department: departmentOverride, existingAssets: assets, offset })`.

##### `handleAutoFillSerials()` — [L439-L452](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L439-L452)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: None
- **Returns / Output**: `void` (updates `formData.serialList` and triggers toast notification).
- **Detailed Behavior**:
  1. Computes `qty = Math.max(1, parseInt(formData.quantity, 10) || 1)`.
  2. Checks if `formData.sr` is present and not `isNAOrDummy`; if so, uses trimmed `formData.sr` as `baseSr`, generating `${baseSr}-${i + 1}` for each unit `0..qty-1`. Otherwise generates `SR-${calculateNextAssetTag(i)}`.
  3. Joins generated serials with `\n` into `formData.serialList` and calls `toast.success(...)`.

##### `handleCategorySelect(category)` — [L474-L485](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L474-L485)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: `category` (`Object`) — Category configuration object from `ASSET_CATEGORIES`.
- **Returns / Output**: `void` (updates `activeCategory` and `formData`).
- **Detailed Behavior**:
  1. Sets `activeCategory` to `category.id`.
  2. Updates `formData`: sets `deviceType` to `category.defaultType`, resets `make` and `customMake` to `''`, and recalculates `assetNo` via `calculateNextAssetTag(0, category.defaultType, prev.department, category.id)` unless `isAssetNoManual` is `true`.

##### `handleChange(e)` — [L487-L520](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L487-L520)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: `e` (`React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>`) — Input/select change event.
- **Returns / Output**: `void` (updates `formData` and optionally `isAssetNoManual`).
- **Detailed Behavior**:
  1. Destructures `name` and `value` from `e.target`.
  2. If `name === 'assetNo'`, sets `isAssetNoManual(Boolean(value.trim()))` and updates `formData.assetNo`.
  3. If `name === 'deviceType'`, updates `deviceType`, clears `make` and `customMake`, and regenerates `assetNo` using `calculateNextAssetTag(0, value, prev.department, activeCategory)` if `!isAssetNoManual`.
  4. If `name === 'department'`, updates `department` and regenerates `assetNo` using `calculateNextAssetTag(0, prev.deviceType, value, activeCategory)` if `!isAssetNoManual`.
  5. For all other fields, sets `[name]: value` in `formData`.

##### `handleEmployeeSelect(empId)` — [L523-L551](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L523-L551)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: `empId` (`string`) — Employee ID or Mongo `_id` selected from the custodian dropdown (or `''` to clear).
- **Returns / Output**: `void` (updates `formData`).
- **Detailed Behavior**:
  1. Searches `employees` for `e.employeeId === empId || e._id === empId`.
  2. When found, populates `selectedEmpId`, `userName`, `empCode`, `sapId`, `mailId`, `department` (falling back to `prev.department`), `plant` (from `emp.location` or `prev.plant`), and recalculates `assetNo` if `!isAssetNoManual`.
  3. When not found (e.g., cleared), resets `selectedEmpId`, `empCode`, `mailId` to `''` and `userName` to `'Unassigned'`.

##### `handleImageChange(e)` — [L554-L580](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L554-L580)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: `e` (`React.ChangeEvent<HTMLInputElement>`) — File input change event.
- **Returns / Output**: `void` (reads file as Base64 data URL, updates `imagePreview` and `formData.invoiceImage`).
- **Detailed Behavior**:
  1. Reads `e.target.files[0]`; returns early if absent.
  2. Validates MIME type is `image/*` or `application/pdf`, showing `toast.error` if invalid.
  3. Validates file size (`10MB` max for PDF, `5MB` max for images), showing `toast.error` if exceeded.
  4. Uses `FileReader.readAsDataURL(file)` with an `onloadend` callback ([L570-L578](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L570-L578)) that sets `imagePreview` and `formData.invoiceImage` to the Base64 result and displays `toast.info('Invoice document attached')`.

##### `handleRemoveImage()` — [L582-L590](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L582-L590)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: None
- **Returns / Output**: `void` (clears attached invoice preview, form field, and file input).
- **Detailed Behavior**: Sets `imagePreview` to `null`, resets `formData.invoiceImage` to `''`, clears `fileInputRef.current.value` if mounted, and calls `toast.info('Invoice document detached')`.

##### `handleRegenerateTag()` — [L593-L597](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L593-L597)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: None
- **Returns / Output**: `void` (resets manual tag override and regenerates `formData.assetNo`).
- **Detailed Behavior**: Sets `isAssetNoManual(false)`, updates `formData.assetNo` with `calculateNextAssetTag(0, prev.deviceType, prev.department, activeCategory)`, and displays `toast.success('Generated sequential asset tag', 'Tag Created')`.

##### `handleSubmit(e)` — [L600-L871](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L600-L871)
- **Kind**: Inner Async Event Handler (of `Addasset`)
- **Parameters / Props**: `e` (`React.FormEvent`, optional) — Form submit event (also invoked directly by button `onClick` in the review modal).
- **Returns / Output**: `Promise<void | string>` — Returns early with toast ID if client-side validation fails; otherwise submits to `api.createAsset`.
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` if present.
  2. Validates required fields: `formData.sr.trim()`, `formData.model.trim()`, and `!warrantyDateError`, triggering `toast.error(...)` on failure.
  3. Sets `submitting` to `true`, resolves `finalMake` (`customMake` when `make === 'Other'`), and resolves `finalSr` (generates `SR-${formData.assetNo}` or `SR-AST-...` if `isNAOrDummy(formData.sr)`).
  4. Constructs `payload` from `formData`, converting `purchasePrice`/`currentValue` to `Number` and setting `category: activeCategory` and `actorName: user?.name || 'IT Admin'`.
  5. Normalizes category-specific fields into core fields (`processor`, `ramSize`, `storage`, `osVersion`, `remarks`, `pcGroup`, etc.) for `'servers'`, `'network'`, `'cctv'` (branching on NVR/DVR, HDD/Storage, PoE/Switch, or Camera), `'printers'`, `'displays'`, `'mobile'` (branching on Keypad Phone vs. other mobile devices and formatting IMEI/battery into `remarks`), `'power'` (branching on Battery, Bank/Rack, PDU, Stabilizer/Servo, Biometric, Adapter/SMPS, or UPS/Inverter), and `'other'`.
  6. Attaches a structured `payload.specifications` object containing all category-specific technical fields.
  7. Computes `qty = Math.max(1, parseInt(formData.quantity, 10) || 1)`:
     - If `qty > 1`: loops `i` from `0` to `qty - 1`, generating sequential `assetNo` via `calculateNextAssetTag(i)` and resolving each unit's serial from `parsedSerials[i]` (falling back to `${formData.sr.trim()}-${i + 1}` or `SR-${itemTag}`), calling `await api.createAsset(itemPayload)` sequentially for each unit, showing a bulk success toast, setting `createdSuccessAsset` summary, closing `showReviewModal`, and invoking `onAssetCreated?.()`.
     - If `qty === 1`: calls `await api.createAsset(payload)`, and on `result.success` shows success toast, sets `createdSuccessAsset` to `result.data || payload`, closes `showReviewModal`, and invokes `onAssetCreated?.()`.
  8. Catches errors with `toast.error(err.message, 'Inwarding Failed')` and resets `submitting` to `false` in `finally`.

##### `handleInwardNext()` — [L873-L930](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L873-L930)
- **Kind**: Inner Event Handler (of `Addasset`)
- **Parameters / Props**: None
- **Returns / Output**: `void` (resets form state for inwarding another asset while preserving context like category, plant, department, and `deviceType`).
- **Detailed Behavior**: Clears `createdSuccessAsset`, closes `showReviewModal`, resets `isAssetNoManual` to `false`, resets `quantity` to `1` and clears hardware/serial/custodian/spec/billing fields in `formData` while recalculating the next `assetNo` via `calculateNextAssetTag(0, prev.deviceType, prev.department, activeCategory)`, clears `imagePreview`, and clears `fileInputRef.current.value`.

##### Inline UI Callbacks & Render Helpers (inside `Addasset`)
- **Excel Template & Bulk Modal Triggers** ([L973-L976](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L973-L976), [L995](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L995), [L1072-L1075](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L1072-L1075), [L1084](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L1084)): Download the 38-column Excel template via `downloadInwardExcelTemplate({ filename: 'Inward_Assets_Upload_Template.xlsx', includeSamples: true })` with `toast.success(...)` or open `BulkImportExportModal` via `setShowBulkModal(true)`.
- **Category Card Click & Quantity Preset Buttons** ([L1219](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L1219), [L1356](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L1356)): Invoke `handleCategorySelect(cat)` or set `formData.quantity` to preset values (`1, 5, 10, 16, 24`).
- **Password Visibility Toggles** ([L3131](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3131), [L3153](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3153)): Toggle `showPassword.loginPassword` and `showPassword.vncPassword` to switch input types between `'password'` and `'text'`.
- **Custodian Mode & Manual Entry Handlers** ([L3234](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3234), [L3241](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3241), [L3272](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3272), [L3302](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3302), [L3309](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3309), [L3335](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3335), [L3355](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3355), [L3365](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3365), [L3375](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3375)): Switch `custodianMode` (`'select'` vs. `'manual'`), update/clear `empSearchQuery`, call `handleEmployeeSelect`, and update `userName`, `empCode`, or `mailId` directly in manual mode.
- **Invoice Dropzone Interactions** ([L3496](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3496), [L3506-L3513](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3506-L3513), [L3557](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3557)): Trigger `fileInputRef.current?.click()` and apply hover border/background styling via `onMouseEnter`/`onMouseLeave`.
- **Review Modal & Power Specs Summary IIFE** ([L3610](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3610), [L3852](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3852), [L3887-L3905](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3887-L3905), [L3940](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3940)): Open/close `showReviewModal`, and execute an inline IIFE inside the review modal to format `activeCategory === 'power'` specifications based on `formData.deviceType` (battery, bank/rack, PDU, stabilizer/servo, biometric, or UPS).
- **`BulkImportExportModal` Callbacks** ([L3961-L3964](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/addasset.jsx#L3961-L3964)): `onClose` sets `showBulkModal(false)` and `onImportSuccess` invokes `onAssetCreated?.()`.

---

### `client/src/components/assets/AssetActionModals.jsx`

[AssetActionModals.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx) defines the shared modal dialog wrapper and all seven asset lifecycle action modals (Assign, Transfer, Return, Comprehensive Edit, Quick Maintenance Ticket, Maintenance Return, and Retire). Each modal manages local form state, validates user input, dispatches requests through `api`, displays toast feedback via `useToast`, and triggers optional refresh callbacks on completion.

---

#### `ModalContainer({ title, icon: Icon, iconColor = "#38bdf8", onClose, children, maxWidth = "540px" })` — [L34-L51](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L34-L51)

- **Kind:** React Functional Component (Internal Wrapper)
- **Parameters / Props:**
  - `title` (`string`): Header title displayed in the modal top bar.
  - `icon` (aliased as `Icon`, optional React icon component): Icon rendered beside the title when provided.
  - `iconColor` (`string`, default `"#38bdf8"`): Color applied to `Icon`.
  - `onClose` (`function`): Callback invoked when clicking the backdrop overlay or the header close button.
  - `children` (`ReactNode`): Inner modal body/footer/form content.
  - `maxWidth` (`string`, default `"540px"`): Inline `maxWidth` CSS style on `.modal-content`.
- **Returns / Output:** JSX rendering a `.modal-overlay` backdrop containing a `.modal-content` card with a `.modal-header` (optional icon, `<h3>` title, and ghost close button with `<X />`) followed by `children`.
- **Detailed Behavior:**
  1. Attaches `onClick={onClose}` to `.modal-overlay` so clicking outside closes the dialog.
  2. Stops click propagation on `.modal-content` (`onClick={(e) => e.stopPropagation()}`) so clicks inside the modal body do not bubble to the backdrop.
  3. Renders the header icon if `Icon` is truthy, renders the title, provides a `type="button"` close button invoking `onClose`, and mounts `children` below the header.

---

#### `AssignModal({ asset, employees = [], departments = [], locations = [], onClose, onSuccess })` — [L54-L161](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L54-L161)

- **Kind:** React Functional Component (Exported)
- **Parameters / Props:**
  - `asset` (`object`): Target asset object (`_id`, `make`, `model`, `assetNo`, `sr`, `department`).
  - `employees` (`array`, default `[]`): List of employee objects (`_id`, `employeeId`, `name`, `email`, `department`, `location`).
  - `departments` (`array`, default `[]`): Accepted prop (unused in component body).
  - `locations` (`array`, default `[]`): Accepted prop (unused in component body).
  - `onClose` (`function`): Callback to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked with `res.data` after successful assignment.
- **Returns / Output:** JSX wrapped in `ModalContainer` ("Assign Hardware Custodian") with a mode toggle ("Select Staff Member" vs. "Enter Manually"), employee selector or manual name/code inputs, assignment date input, remarks textarea, and Cancel/Assign Custodian footer buttons.
- **Detailed Behavior:**
  1. Reads the current user from `useAuth()` and toast helpers from `useToast()`.
  2. Initializes state: `mode` (`"select"`), `selectedEmpId` (`""`), `manual` (`{ name: "", empCode: "", email: "", dept: asset.department || COMPANY_DEPARTMENTS[0], plant: "Vitromed" }`), `assignedDate` (today's `YYYY-MM-DD`), `remarks` (`""`), and `loading` (`false`).
  3. Renders a summary banner showing `asset.make`, `asset.model`, and `#${asset.assetNo || asset.sr}`.
  4. Switches between an employee `<select>` dropdown (`mode === "select"`) and a two-column grid for manual Full Name (required) and Employee Code (`mode === "manual"`), plus Assignment Date and Remarks inputs.

##### Inner Function: `handleSubmit(e)` (inside `AssignModal`) — [L70-L99](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L70-L99)

- **Kind:** Async Event Handler
- **Parameters / Props:** `e` (`React.FormEvent`)
- **Returns / Output:** `Promise<void>` (may return early with a toast error if no employee is selected in `"select"` mode).
- **Detailed Behavior:**
  1. Calls `e.preventDefault()`.
  2. Starts with `target = { ...manual }`. If `mode === "select"`, finds the employee in `employees` matching `e.employeeId === selectedEmpId || e._id === selectedEmpId`. If none is found, calls `toast.error("Please select an employee")` and returns early; otherwise maps `{ name, empCode: emp.employeeId, email: emp.email, dept: emp.department, plant: emp.location || "Vitromed" }`.
  3. Sets `loading` to `true` and calls `api.assignAsset(asset._id, { userName: target.name, empCode: target.empCode, mailId: target.email, department: target.dept, plant: target.plant, assignedDate, remarks, actorName: user?.name || "IT Admin" })`.
  4. On success, displays `toast.success(\`Allocated to ${target.name}!\`, "Asset Assigned")`, calls `onSuccess(res.data)` if provided, and calls `onClose()`.
  5. On failure, displays `toast.error(err.message, "Assignment Failed")`.
  6. Resets `loading` to `false` in `finally`.

---

#### `TransferModal({ asset, employees = [], departments = [], locations = [], onClose, onSuccess })` — [L164-L239](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L164-L239)

- **Kind:** React Functional Component (Exported)
- **Parameters / Props:**
  - `asset` (`object`): Target asset (`_id`, `userName`, `department`, `plant`).
  - `employees` (`array`, default `[]`): List of candidate employee records.
  - `departments` (`array`, default `[]`): Accepted prop (unused in component body).
  - `locations` (`array`, default `[]`): Accepted prop (unused in component body).
  - `onClose` (`function`): Callback to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked with `res.data` after transfer succeeds.
- **Returns / Output:** JSX wrapped in `ModalContainer` ("Transfer Hardware Custody") showing current custodian banner, target employee dropdown (excluding `e.name === asset.userName`), transfer date input, transfer reason input, and Cancel/Complete Handover buttons.
- **Detailed Behavior:**
  1. Initializes `useAuth()`, `useToast()`, and state for `selectedEmpId` (`""`), `transferDate` (today's `YYYY-MM-DD`), `transferReason` (`"Employee Transfer"`), `remarks` (`""`), and `loading` (`false`).
  2. Filters `employees` with `e.name !== asset.userName` when populating the "Transfer To *" dropdown.

##### Inner Function: `handleTransfer(e)` (inside `TransferModal`) — [L173-L199](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L173-L199)

- **Kind:** Async Event Handler
- **Parameters / Props:** `e` (`React.FormEvent`)
- **Returns / Output:** `Promise<void>`
- **Detailed Behavior:**
  1. Calls `e.preventDefault()`.
  2. Looks up `emp` in `employees` where `e.employeeId === selectedEmpId || e._id === selectedEmpId`. If missing, calls `toast.error("Please select a target employee")` and returns early.
  3. Sets `loading` to `true` and calls `api.transferAsset(asset._id, { newUserName: emp.name, newEmpCode: emp.employeeId, newMailId: emp.email || "", newDepartment: emp.department || asset.department, newLocation: emp.location || asset.plant, transferDate, transferReason, remarks, actorName: user?.name || "IT Admin" })`.
  4. On success, shows `toast.success(\`Custody transferred to ${emp.name}!\`, "Asset Transferred")`, calls `onSuccess(res.data)` if present, and calls `onClose()`.
  5. On failure, shows `toast.error(err.message, "Transfer Failed")`.
  6. Resets `loading` to `false` in `finally`.

---

#### `ReturnModal({ asset, onClose, onSuccess })` — [L242-L307](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L242-L307)

- **Kind:** React Functional Component (Exported)
- **Parameters / Props:**
  - `asset` (`object`): Target asset (`_id`, `make`, `model`, `userName`, `plant`).
  - `onClose` (`function`): Callback to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked with `res.data` after return succeeds.
- **Returns / Output:** JSX wrapped in `ModalContainer` ("Return Asset to Inventory") displaying asset/custodian summary, Working Condition select (`"Good"`, `"Minor Wear"`, `"Needs Repair"`), Stock Location select (`"Vitromed"`), Return Notes textarea, and Cancel/Return to Stock buttons.
- **Detailed Behavior:**
  1. Initializes `useAuth()`, `useToast()`, and state: `returnCondition` (`"Good"`), `returnLocation` (`asset.plant || "Vitromed"`), `remarks` (`""`), and `loading` (`false`).

##### Inner Function: `handleReturn(e)` (inside `ReturnModal`) — [L250-L268](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L250-L268)

- **Kind:** Async Event Handler
- **Parameters / Props:** `e` (`React.FormEvent`)
- **Returns / Output:** `Promise<void>`
- **Detailed Behavior:**
  1. Calls `e.preventDefault()`.
  2. Sets `loading` to `true` and calls `api.returnAsset(asset._id, { returnCondition, returnLocation, remarks, actorName: user?.name || "IT Admin" })`.
  3. On success, displays `toast.success("Asset returned to inventory pool", "Asset Returned")`, invokes `onSuccess(res.data)` if provided, and calls `onClose()`.
  4. On error, displays `toast.error(err.message, "Return Failed")`.
  5. Resets `loading` to `false` in `finally`.

---

#### `EditAssetModal({ asset, employees = [], departments = [], locations = [], vendors = [], onClose, onSuccess })` — [L310-L1745](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L310-L1745)

- **Kind:** React Functional Component (Exported)
- **Parameters / Props:**
  - `asset` (`object`): Existing asset record used to seed all form fields.
  - `employees` (`array`, default `[]`): Employee list for quick-filling custodian fields.
  - `departments` (`array`, default `[]`): Additional department names/objects merged with `COMPANY_DEPARTMENTS`.
  - `locations` (`array`, default `[]`): Additional plant/location names/objects merged with `COMPANY_PLANTS`.
  - `vendors` (`array`, default `[]`): Accepted prop (unused in component body).
  - `onClose` (`function`): Callback to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked with `res.data` after update succeeds.
- **Returns / Output:** JSX wrapped in `ModalContainer` (`maxWidth="860px"`) containing a 5-tab navigation bar (`hardware`, `custody`, `network`, `software`, `procurement`), scrollable form sections tailored to detected hardware category, and a sticky footer showing the edited asset summary plus Cancel / Save Asset Info buttons.
- **Detailed Behavior:**
  1. Initializes `activeTab` (`"hardware"`), `loading` (`false`), and a comprehensive `form` state object pre-populated from `asset` (normalizing ISO date strings with `split('T')[0]` for `assignedDate` and `billDate`).
  2. Builds deduplicated `depts` and `plants` arrays by merging `COMPANY_DEPARTMENTS`/`COMPANY_PLANTS` with `departments`/`locations` (handling both string items and `{ name | deptName | plantName }` objects).
  3. Derives hardware classification flags (`isPdu`, `isBattery`, `isBatteryRack`, `isUps`, `isStabilizer`, `isBiometric`, `isAdapterOrPeripheral`, `isPower`, `isCctv`, `isNetwork`, `isPrinter`, `isDisplay`, `isMobile`, `isServer`, `isComputing`) from lowercase `form.deviceType` and `form.category`.
  4. Conditionally includes tabs in `visibleTabs`: `network` appears when `showNetworkTab` is true (`isComputing || isNetwork || isCctv || isServer || Boolean(form.ipAddress || form.hostName || form.macAddress)`), and `software` appears when `showSoftwareTab` is true (`isComputing || hasSoftwareLicensing(form.deviceType, form) || hasMachineCredentials(form.deviceType, form)`).
  5. On the `hardware` tab, renders conditional specification panels for PDU, Standalone Battery, Battery Bank/Rack, UPS/Inverter, Voltage Stabilizer, Biometric, CCTV, Network Infrastructure, Printer, Monitor/Display, Mobile/Handheld, Adapter/Charger/Peripherals, or default Computing/Server specs.
  6. On the `procurement` tab, includes an inline file-input `onChange` handler ([L1678-L1690](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L1678-L1690)) using `FileReader.readAsDataURL` to store `invoiceImage` and default `billCopyDate`, plus a button to clear `invoiceImage`.

##### Inner Function: `handleChange(field, value)` (inside `EditAssetModal`) — [L387-L389](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L387-L389)

- **Kind:** Arrow-Function State Helper
- **Parameters / Props:** `field` (`string`), `value` (`any`)
- **Returns / Output:** `void`
- **Detailed Behavior:** Updates `form` state immutably by setting `[field]: value`.

##### Inner Function: `handleSelectEmployee(empId)` (inside `EditAssetModal`) — [L391-L405](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L391-L405)

- **Kind:** Event Handler / Helper
- **Parameters / Props:** `empId` (`string`)
- **Returns / Output:** `void`
- **Detailed Behavior:**
  1. Returns immediately if `empId` is falsy.
  2. Searches `employees` for `e.employeeId === empId || e._id === empId`.
  3. When found, updates `form` with the employee's `name`, `employeeId`, `email`, `department`, and `location` (falling back to previous values if missing) and automatically changes `status` from `"Available"` to `"Assigned"`.

##### Inner Function: `handleSubmit(e)` (inside `EditAssetModal`) — [L407-L426](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L407-L426)

- **Kind:** Async Event Handler
- **Parameters / Props:** `e` (`React.FormEvent`)
- **Returns / Output:** `Promise<void>`
- **Detailed Behavior:**
  1. Calls `e.preventDefault()`.
  2. Validates that `form.make.trim()`, `form.model.trim()`, and `form.sr.trim()` are non-empty; otherwise shows `toast.error("Make, Model, and Serial Number are required")` and returns.
  3. Sets `loading` to `true` and sends `api.updateAsset(asset._id, { ...form, actorName: user?.name || "IT Admin" })`.
  4. On success, shows `toast.success("Asset specifications & details updated successfully", "Asset Updated")`, calls `onSuccess(res.data)` if provided, and calls `onClose()`.
  5. On failure, shows `toast.error(err.message || "Failed to save asset modifications", "Update Failed")`.
  6. Resets `loading` to `false` in `finally`.

---

#### `QuickMaintenanceModal({ asset, onClose, onSuccess })` — [L1748-L1801](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L1748-L1801)

- **Kind:** React Functional Component (Exported)
- **Parameters / Props:**
  - `asset` (`object`): Target asset (`_id`).
  - `onClose` (`function`): Callback to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked after logging the ticket.
- **Returns / Output:** JSX wrapped in `ModalContainer` ("Log Maintenance Ticket") with an Issue Description textarea, Priority select (`"Low"`, `"Medium"`, `"High"`), and Cancel/Create Ticket buttons.
- **Detailed Behavior:**
  1. Reads `user` from `useAuth()` and `toast` from `useToast()`.
  2. Manages `issueDescription` (`""`), `priority` (`"Medium"`), and `loading` (`false`).

##### Inner Function: `handleSubmit(e)` (inside `QuickMaintenanceModal`) — [L1755-L1773](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L1755-L1773)

- **Kind:** Async Event Handler
- **Parameters / Props:** `e` (`React.FormEvent`)
- **Returns / Output:** `Promise<void>`
- **Detailed Behavior:**
  1. Calls `e.preventDefault()`.
  2. Checks `issueDescription.trim()`; if empty, calls `toast.error("Please enter issue details")` and returns.
  3. Sets `loading` to `true` and calls `api.reportAssetIssue(asset._id, { issueDescription, priority, reportedBy: user?.name || "IT Admin" })`.
  4. On success, shows `toast.success("Maintenance ticket logged successfully")`, calls `onSuccess()` if provided, and calls `onClose()`.
  5. On error, shows `toast.error(err.message, "Ticket Creation Failed")`.
  6. Resets `loading` to `false` in `finally`.

---

#### `MaintenanceReturnModal({ asset, onClose, onSuccess })` — [L1804-L2044](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L1804-L2044)

- **Kind:** React Functional Component (Exported)
- **Parameters / Props:**
  - `asset` (`object`): Target asset (`_id`, `serviceVendor`, `lastMaintenancePoNumber`, `lastMaintenancePoAttachment`, `lastMaintenanceCost`).
  - `onClose` (`function`): Callback to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked after maintenance completion succeeds.
- **Returns / Output:** JSX wrapped in `ModalContainer` ("Complete Maintenance & Restore") containing an "Outside Vendor" toggle checkbox, conditional outside-repair fields (vendor name, PO number, PO PDF/Image uploader with preview/open/delete actions), repair cost number input, resolution notes textarea, and Cancel/Restore to Stock buttons.
- **Detailed Behavior:**
  1. Initializes `resolution` (`""`), `loading` (`false`), `isOutsideRepair` (`Boolean(asset?.serviceVendor)`), `serviceVendor` (`asset?.serviceVendor || ""`), `poNumber` (`asset?.lastMaintenancePoNumber || ""`), `poAttachment` (`asset?.lastMaintenancePoAttachment || null`), and `repairCost` (`asset?.lastMaintenanceCost || ""`).
  2. When `poAttachment` is present, provides a view button invoking `openAttachmentDocument(poAttachment)` and a remove button clearing `poAttachment` to `null`.

##### Inner Function: `handlePoFileUpload(e)` (inside `MaintenanceReturnModal`) — [L1815-L1834](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L1815-L1834)

- **Kind:** Event Handler
- **Parameters / Props:** `e` (`React.ChangeEvent<HTMLInputElement>`)
- **Returns / Output:** `void`
- **Detailed Behavior:**
  1. Reads `e.target.files[0]` and returns early if none is selected.
  2. Enforces a 15MB size limit (`file.size > 15 * 1024 * 1024`), calling `toast.error("PO document must be smaller than 15MB")` if exceeded.
  3. Uses `FileReader.readAsDataURL(file)` and in `reader.onload` sets `poAttachment` to `{ fileName: file.name, fileUrl: ev.target.result, fileType: "Purchase Order", fileSize: file.size, uploadedAt: new Date() }` and shows `toast.info("PO Document attached")`.

##### Inner Function: `handleSubmit(e)` (inside `MaintenanceReturnModal`) — [L1836-L1870](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L1836-L1870)

- **Kind:** Async Event Handler
- **Parameters / Props:** `e` (`React.FormEvent`)
- **Returns / Output:** `Promise<void>`
- **Detailed Behavior:**
  1. Calls `e.preventDefault()`.
  2. When `isOutsideRepair` is true, validates that `serviceVendor.trim()`, `poNumber.trim()`, and `poAttachment?.fileUrl` are present; shows targeted `toast.error(...)` messages and returns early if any are missing.
  3. Sets `loading` to `true` and calls `api.returnFromMaintenance(asset._id, { resolution: resolution || "Repaired and returned to inventory pool", lastMaintenanceResolution: resolution || "Repaired and returned to inventory pool", isOutsideRepair, serviceVendor: isOutsideRepair ? serviceVendor.trim() : "", poNumber: isOutsideRepair ? poNumber.trim() : "", poAttachment: isOutsideRepair ? poAttachment : null, lastMaintenanceCost: Number(repairCost) || 0, actorName: user?.name || "IT Admin" })`.
  4. On success, displays `toast.success("Asset restored from maintenance to active pool")`, calls `onSuccess()` if provided, and calls `onClose()`.
  5. On failure, displays `toast.error(err.message, "Resolution Failed")`.
  6. Resets `loading` to `false` in `finally`.

---

#### `RetireAssetModal({ asset, onClose, onSuccess })` — [L2047-L2094](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L2047-L2094)

- **Kind:** React Functional Component (Exported)
- **Parameters / Props:**
  - `asset` (`object`): Target asset (`_id`, `make`, `model`, `assetNo`, `sr`).
  - `onClose` (`function`): Callback to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked after retirement succeeds.
- **Returns / Output:** JSX wrapped in `ModalContainer` ("Retire Asset from Fleet") displaying a confirmation prompt, a Retirement Reason `<select>` (`"End of Lifecycle / Obsolete"`, `"Damaged Beyond Repair"`, `"Scrapped / Recycled"`, `"Sold / Transferred Off-Premises"`), and Cancel/Retire Hardware buttons.
- **Detailed Behavior:**
  1. Reads `user` from `useAuth()` and `toast` from `useToast()`.
  2. Initializes `reason` (`"End of Lifecycle / Obsolete"`) and `loading` (`false`).

##### Inner Function: `handleSubmit(e)` (inside `RetireAssetModal`) — [L2053-L2066](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetActionModals.jsx#L2053-L2066)

- **Kind:** Async Event Handler
- **Parameters / Props:** `e` (`React.FormEvent`)
- **Returns / Output:** `Promise<void>`
- **Detailed Behavior:**
  1. Calls `e.preventDefault()`.
  2. Sets `loading` to `true` and calls `api.retireAsset(asset._id, { reason, actorName: user?.name || "IT Admin" })`.
  3. On success, shows `toast.success("Asset retired from active inventory")`, calls `onSuccess()` if provided, and calls `onClose()`.
  4. On failure, shows `toast.error(err.message, "Retire Failed")`.
  5. Resets `loading` to `false` in `finally`.

---

### `client/src/components/assets/AssetDetailsModal.jsx`

[AssetDetailsModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx) renders the comprehensive 38-column IT asset master profile modal supporting both a unified single-page view and a tabbed view, along with interactive bill/invoice attachment management, credential reveal toggles, an executive 2-page print layout with barcode generation, a fullscreen bill lightbox, and barcode label modal integration.

#### `AssetDetailsModal({ asset, onClose, initialTab = 'overview', employees = [], onInspectUser, onAssign, onTransfer, onReturn, onMaintenanceReturn, onEdit, onMaintenance, onRetire, onDelete, onUpdate })` — [L65-L3263](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L65-L3263)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**:
  - `asset` (`Object | null`): Asset record to inspect; if falsy, the component returns `null` at L269.
  - `onClose` (`Function`): Callback invoked when closing the modal via the backdrop, close buttons, `Escape` key, or prior to triggering action callbacks.
  - `initialTab` (`string`, default `'overview'`): Initial tab identifier when switching to `'tabs'` view mode.
  - `employees` (`Array`, default `[]`): Employee directory list used to resolve custodian details when inspecting a user.
  - `onInspectUser` (`Function`): Optional callback invoked with the resolved employee object to inspect the assigned user's profile.
  - `onAssign` (`Function`): Optional callback to allocate an `'Available'` asset to an employee.
  - `onTransfer` (`Function`): Optional callback to transfer custody of an `'Assigned'` asset.
  - `onReturn` (`Function`): Optional callback to return an `'Assigned'` asset to stock (or fallback for `'Under Maintenance'`).
  - `onMaintenanceReturn` (`Function`): Optional callback to record return from repair for an `'Under Maintenance'` asset.
  - `onEdit` (`Function`): Optional callback to edit the asset.
  - `onMaintenance` (`Function`): Optional callback to log service/maintenance for assets not `'Under Maintenance'` or `'Retired'`.
  - `onRetire` (`Function`): Optional callback to retire/decommission a non-retired asset.
  - `onDelete` (`Function`): Optional callback to permanently delete the asset record.
  - `onUpdate` (`Function`): Optional callback invoked with the updated asset object after bill upload or removal.
- **Returns / Output**: Returns `null` if `!asset`; otherwise renders the modal overlay, embedded `@media print` CSS rules, modal header with quick actions, view-mode toolbar (`'single-page'` vs `'tabs'`), scrollable body (either all 38 columns grouped by section or category-filtered tabs `overview`, `specs`, `software`, `assignment`, `warranty`, `history`), footer action bar, hidden print-only `.official-print-document` (Page 1 specification/allocation sheet with 3 signature blocks + optional Page 2 full-size purchase bill/invoice annexure), interactive fullscreen bill lightbox modal, and conditional `AssetLabelModal`.
- **Detailed Behavior**:
  1. Initializes local state via `useState` for `currentAsset` (synced with `asset`), `lightboxOpen`, `zoomLevel` (`1`), `rotation` (`0`), `uploadingBill`, `pdfPreviewImage`, `renderingPdf`, `viewMode` (`'single-page'`), `tab`, `includeBillInPrint`, `showLabelModal`, and `revealedKeys` (`windowsKey`, `officeKey`, `loginPassword`, `vncPassword`).
  2. Creates refs `billFileInputRef` (hidden `<input type="file">`) and `docBarcodeRef` (`<svg>` in the print document meta card).
  3. Computes device classification flags using `isNetworkDevice`, `isComputingDevice`, `hasSoftwareLicensing`, and `hasMachineCredentials`, deriving `isPdfDocument`, `showNetworkSection`, `showSoftware`, `showCredentials`, and the conditional `tabs` array.
  4. Renders screen UI (header buttons for bill print toggle, Allocate/Transfer, `AssetLabelModal` trigger, `handlePrint`, `printBillDirectly`, and `onClose`; single-page 38-column layout or tabbed panels with inline handlers for zoom/rotate/reset, lightbox opening, `openAttachmentDocument` for maintenance POs, and lifecycle footer buttons) alongside the print-only executive document.

##### Inner Hooks & Functions of `AssetDetailsModal`

- **`useEffect` (Sync `currentAsset` state)** — [L93-L95](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L93-L95)
  - **Kind**: React Effect Hook
  - **Parameters / Props**: Dependency array `[asset]`
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Updates `currentAsset` via `setCurrentAsset(asset)` whenever the `asset` prop changes.

- **`handleInspectCustodian()`** — [L97-L116](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L97-L116)
  - **Kind**: Inner Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Exits early if `!asset?.userName || asset.userName === 'Unassigned'`. Searches `employees` case-insensitively by matching `employeeId` against `asset.empCode`, `email` against `asset.mailId`, or `name` against `asset.userName`. If no match is found, constructs a fallback custodian object from `asset` fields (`name`, `employeeId`, `email`, `department`, `location`, `phone`, `status`). Invokes `onInspectUser(emp)` if `onInspectUser` is provided.

- **`toggleReveal(field)`** — [L130-L132](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L130-L132)
  - **Kind**: Inner Helper / Event Handler
  - **Parameters / Props**: `field` (`string`) — key in `revealedKeys` (`'windowsKey' | 'officeKey' | 'loginPassword' | 'vncPassword'`).
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Toggles the boolean visibility flag for `field` inside `revealedKeys` state using functional state update.

- **`useEffect` (Sync `includeBillInPrint` flag)** — [L134-L140](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L134-L140)
  - **Kind**: React Effect Hook
  - **Parameters / Props**: Dependency array `[currentAsset?.invoiceImage]`
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Sets `includeBillInPrint` to `true` when `currentAsset?.invoiceImage` is truthy and `false` otherwise.

- **`useEffect` (Background PDF invoice rasterization)** — [L145-L167](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L145-L167)
  - **Kind**: React Effect Hook
  - **Parameters / Props**: Dependency array `[currentAsset?.invoiceImage]`
  - **Returns / Output**: Cleanup function setting `isMounted = false`
  - **Detailed Behavior**: If `currentAsset?.invoiceImage` starts with `'data:application/pdf'`, sets `renderingPdf` to `true` and calls `renderPdfToImageDataUrl(currentAsset.invoiceImage, 2)`. On resolution (if still mounted), stores the rendered image data URL in `pdfPreviewImage` and sets `renderingPdf` to `false`; on error, logs a console warning and resets `renderingPdf` to `false`. For non-PDF or missing invoices, clears `pdfPreviewImage` to `null` and `renderingPdf` to `false`.

- **`useEffect` (Render print-document 1D barcode)** — [L170-L187](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L170-L187)
  - **Kind**: React Effect Hook
  - **Parameters / Props**: Dependency array `[currentAsset?.assetNo, currentAsset?.sr]`
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: When `docBarcodeRef.current` is mounted and either `currentAsset?.assetNo` or `currentAsset?.sr` exists, trims the identifier string and invokes `JsBarcode` (`CODE128` format, `width: 1.25`, `height: 20`, `displayValue: false`, `margin: 0`, `lineColor: '#0f172a'`, transparent background), catching and warning on any render errors.

- **`handleBillUpload(e)`** — [L189-L226](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L189-L226)
  - **Kind**: Inner Event Handler (File Input `onChange`)
  - **Parameters / Props**: `e` (`React.ChangeEvent<HTMLInputElement>`)
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Extracts `e.target.files?.[0]`. Validates MIME type (`image/*` or `application/pdf`) and file size (max `10MB` for PDFs, `5MB` for images), calling `toast.error(...)` on validation failure. Sets `uploadingBill` to `true`, creates a `FileReader`, attaches an async `reader.onloadend` callback ([L206-L224](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L206-L224)), and calls `reader.readAsDataURL(file)`. Inside `reader.onloadend`, builds `updatePayload` (`invoiceImage` base64 data URL and `billCopyDate` defaulting to today's `YYYY-MM-DD`), calls `await api.updateAsset(currentAsset._id, updatePayload)`, updates `currentAsset`, invokes `onUpdate(updated)` if provided, shows `toast.success('Bill copy attached successfully!')`, displays `toast.error` on failure, and in `finally` resets `uploadingBill` to `false` and clears `billFileInputRef.current.value`.

- **`handleDownloadBill()`** — [L228-L238](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L228-L238)
  - **Kind**: Inner Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined`
  - **Detailed Behavior**: Exits if `!currentAsset.invoiceImage`. Dynamically creates an `<a>` element with `href = currentAsset.invoiceImage` and `download` filename `Bill_<assetNo|sr|'Asset'>.<pdf|png>` based on `isPdfDocument`, appends it to `document.body`, triggers `.click()`, removes it, and shows `toast.info('Bill document downloaded')`.

- **`handleDeleteBill()`** — [L240-L255](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L240-L255)
  - **Kind**: Inner Async Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>`
  - **Detailed Behavior**: Prompts via `window.confirm('Are you sure you want to detach this bill copy?')`; returns early if cancelled. Sets `uploadingBill` to `true`, calls `await api.updateAsset(currentAsset._id, { invoiceImage: '' })`, updates `currentAsset`, invokes `onUpdate(updated)` if present, shows `toast.info('Bill copy detached')`, and closes the lightbox (`setLightboxOpen(false)`). Catches errors with `toast.error` and resets `uploadingBill` to `false` in `finally`.

- **`useEffect` (Escape key dismissal)** — [L258-L267](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L258-L267)
  - **Kind**: React Effect Hook containing inner `handleKeyDown(e)` ([L259-L264](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L259-L264))
  - **Parameters / Props**: Dependency array `[lightboxOpen, onClose]`; `handleKeyDown` accepts `e` (`KeyboardEvent`).
  - **Returns / Output**: Cleanup function removing the `'keydown'` listener from `window`.
  - **Detailed Behavior**: Registers `handleKeyDown` on `window`. When `e.key === 'Escape'`, closes the bill lightbox (`setLightboxOpen(false)`) if `lightboxOpen` is `true`, otherwise calls `onClose()`.

- **`formatMakeModel(make, model)`** — [L271-L281](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L271-L281)
  - **Kind**: Inner Utility Function
  - **Parameters / Props**: `make` (`string`), `model` (`string`)
  - **Returns / Output**: `string` — formatted make and model string.
  - **Detailed Behavior**: Returns `'N/A'` if both are falsy, or whichever single value is present. Trims both strings; if `model` already starts with `make` (case-insensitive), returns `model` alone to avoid duplication, otherwise returns `` `${m} ${mo}` ``.

- **`handlePrint()`** — [L285-L303](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L285-L303)
  - **Kind**: Inner Async Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>`
  - **Detailed Behavior**: If `includeBillInPrint` is enabled and `currentAsset?.invoiceImage` is a PDF data URL that has not yet been rasterized (`!pdfPreviewImage`), displays `toast.info('Preparing invoice annexure image for print...')`, awaits `renderPdfToImageDataUrl(currentAsset.invoiceImage, 2)`, updates `pdfPreviewImage`, waits `450ms` via `setTimeout`, and calls `window.print()`. Otherwise (or if rasterization fails/throws a console warning), immediately invokes `window.print()`.

- **`renderCredential(val, fieldKey)`** — [L321-L347](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L321-L347)
  - **Kind**: Inner Render Helper Function
  - **Parameters / Props**: `val` (`string`), `fieldKey` (`string`)
  - **Returns / Output**: `JSX.Element`
  - **Detailed Behavior**: Returns a muted `'N/A'` `<span>` if `!val || val === 'N/A'`. Otherwise checks `revealedKeys[fieldKey]` and renders the monospace credential value (either plaintext in `#38bdf8` or masked as `'••••••••••••'`) paired with a `.no-print` toggle button that calls `toggleReveal(fieldKey)` with an `Eye`/`EyeOff` icon.

- **Power Hardware Specifications Renderer IIFE (`(() => { ... })()`)** — [L1510-L1654](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetDetailsModal.jsx#L1510-L1654)
  - **Kind**: Inline Render IIFE (inside JSX for `category === 'power'` or power-related `deviceType`)
  - **Parameters / Props**: None (closes over `asset`)
  - **Returns / Output**: `JSX.Element`
  - **Detailed Behavior**: Lowercases `asset.deviceType` and branches across `'pdu'`, `'battery'` (excluding `'bank'`/`'rack'`), `'bank'`/`'rack'`, `'stabilizer'`/`'servo'`, `'biometric'`, `'adapter'`/`'charger'`/`'smps'`, and default UPS/power fallback fields to render tailored specification label/value pairs.

---

### `client/src/components/assets/BulkImportExportModal.jsx`
[BulkImportExportModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx)

Provides the modal interface for bulk importing and exporting hardware fleet assets and workforce employee records via `.xlsx`, `.xls`, and `.csv` spreadsheets. Handles template downloads, smart header detection, sheet switching, content-type auto-detection, pre-flight analytics, interactive search/filter/pagination preview, and bulk ingestion API submission. Also re-exports `MASTER_38_COLUMNS`, `EMPLOYEE_COLUMNS`, and `SAMPLE_MASTER_ROW` (`SAMPLE_MASTER_ROWS[0]`).

#### `BulkImportExportModal({ isOpen, onClose, onImportSuccess, initialMode = 'assets' })` — [L47-L1780](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L47-L1780)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `isOpen` (`boolean`): Controls whether the modal renders (`null` returned when falsy).
  - `onClose` (`Function`): Callback invoked when closing the modal via overlay click, close button, or completion actions.
  - `onImportSuccess` (`Function`, optional): Callback invoked after a successful sample seed or bulk import.
  - `initialMode` (`'assets' | 'employees'`, defaults to `'assets'`): Initial ingestion tab mode.
- **Returns / Output**: Returns `null` when `!isOpen`; otherwise renders a full-screen modal overlay containing a mode switcher (`Hardware Assets` / `Workforce Users`), template download & fleet export toolbar, expandable format guide, mismatch detection banner, drag-and-drop/file-picker upload zone, multi-sheet selector, import results summary card, pre-flight analytics cards, column mapping inspection drawer, searchable/filterable/paginated preview table, and footer action buttons (`Close`, `Ingest Sample Demo`, `Inward ...`).
- **Detailed Behavior**:
  1. Initializes refs (`fileInputRef`, `workbookRef`), toast notifications (`useToast()`), and state for mode (`mode`), drag state (`dragActive`), loaded file metadata (`fileName`, `fileSize`), worksheet tracking (`availableSheets`, `currentSheet`), parsed records (`parsedRows`, `detectedType`), upsert flag (`overwrite`, default `true`), submission state (`isImporting`, `importSummary`), and preview UI controls (`searchQuery`, `filterType`, `currentPage`, `showAllRows`, `showMappingDrawer`, `showHelpGuide`), with `PAGE_SIZE = 8`.
  2. Delegates file parsing, header normalization, sheet switching, template downloads, column/health analysis, filtering, pagination, and API ingestion to the inner functions and memoized hooks documented below.
  3. Inline UI handlers manage trivial state transitions: switching `mode` and clearing `importSummary` ([L692-L695](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L692-L695), [L716-L719](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L716-L719), [L978](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L978)), toggling `showHelpGuide` ([L891](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L891)) and `showMappingDrawer` ([L1281](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1281)), updating `searchQuery` ([L1374-L1377](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1374-L1377)) and `filterType` ([L1394-L1397](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1394-L1397), [L1416-L1419](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1416-L1419), [L1436-L1439](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1436-L1439), [L1459-L1462](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1459-L1462), [L1479-L1482](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1479-L1482)) while resetting `currentPage` to `1`, toggling `overwrite` ([L1516](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1516)), navigating pagination ([L1680](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1680), [L1689](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1689)), stopping click propagation ([L613](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L613)), and opening the hidden file input ([L1026](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1026), [L1123](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1123)).

##### Inner Functions & Hooks of `BulkImportExportModal`

- #### `formatBytes(bytes)` — [L81-L87](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L81-L87)
  - **Kind**: Utility Function (inner helper)
  - **Parameters / Props**: `bytes` (`number`) — File size in bytes.
  - **Returns / Output**: `string` — Formatted file size with unit (`Bytes`, `KB`, or `MB`), or `'0 KB'` if falsy/zero.
  - **Detailed Behavior**: Returns `'0 KB'` when `!bytes || bytes === 0`. Otherwise computes the base-1024 unit index `Math.floor(Math.log(bytes) / Math.log(1024))` and returns the value rounded to 1 decimal place followed by the corresponding unit label.

- #### `handleDrag(e)` — [L89-L94](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L89-L94)
  - **Kind**: Event Handler
  - **Parameters / Props**: `e` (`DragEvent`) — Drag event from the upload drop zone.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `e.preventDefault()` and `e.stopPropagation()`. Sets `dragActive` to `true` on `'dragenter'` or `'dragover'`, and to `false` on `'dragleave'`.

- #### `parseSheetData(workbook, sheetName)` — [L97-L183](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L97-L183)
  - **Kind**: Utility Function (inner helper)
  - **Parameters / Props**: `workbook` (`XLSX.WorkBook`), `sheetName` (`string`).
  - **Returns / Output**: `Array<Object>` — Array of normalized row objects keyed by detected column headers.
  - **Detailed Behavior**:
    1. Guards against missing `workbook`, `sheetName`, or `workbook.Sheets[sheetName]`, returning `[]`.
    2. Converts the worksheet to a 2D array (`rawAoa`) via `XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' })`.
    3. Scans the first 6 rows (`r = 0..5`) for at least 2 cells matching known header keywords (e.g., `'asset'`, `'serial'`, `'make'`, `'model'`, `'plant'`, `'name'`, `'dept'`, `'custodian'`, `'employee'`, `'email'`, etc.) after lowercase alphanumeric normalization to locate `headerRowIdx` (skipping title banners).
    4. If no header row is detected (`headerRowIdx === -1`), falls back to standard `XLSX.utils.sheet_to_json(worksheet, { defval: '' })` filtered to non-empty rows.
    5. Deduplicates header names: blanks become `Column_${colIdx + 1}`, a second `'username'` header becomes `'User Name (Login)'`, and other duplicates receive `_${count - 1}` suffixes.
    6. Iterates rows after `headerRowIdx`, skipping completely empty rows and single-cell title/banner rows (`nonEmptyCells.length <= 1 && !row[1] && !row[2] && !row[4]`), and maps each cell to a trimmed string value in `obj`.

- #### `detectContentType(rows)` — [L186-L206](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L186-L206)
  - **Kind**: Utility Function (inner helper)
  - **Parameters / Props**: `rows` (`Array<Object>`) — Parsed spreadsheet row objects.
  - **Returns / Output**: `'employees' | 'assets' | null`
  - **Detailed Behavior**: Returns `null` if `rows` is empty. Normalizes the keys of `rows[0]` (lowercase alphanumeric) and counts matches against employee patterns (`fullname`, `employeename`, `employeeid`, `empid`, `sapid`, `designation`, `empcode`) and asset patterns (`assetno`, `assestno`, `serialnumber`, `systemtype`, `systembrand`, `modelno`, `devicetype`). Returns `'employees'` if `employeeMatches > assetMatches && employeeMatches >= 2`, `'assets'` if `assetMatches > employeeMatches && assetMatches >= 2`, or `null` otherwise.

- #### `processFile(file)` — [L208-L277](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L208-L277)
  - **Kind**: Helper Function / File Processor
  - **Parameters / Props**: `file` (`File`) — Selected or dropped spreadsheet file.
  - **Returns / Output**: `void`
  - **Detailed Behavior**:
    1. Exits early if `!file`. Sets `fileName`, `fileSize`, resets `importSummary` to `null`, and resets `currentPage` to `1`.
    2. Reads the file as an `ArrayBuffer` using `FileReader`.
    3. Inside `reader.onload(e)` ([L216-L275](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L216-L275)): parses the bytes into an `XLSX` workbook stored in `workbookRef.current`, populates `availableSheets`, and warns/clears `parsedRows` if no sheets exist.
    4. Selects a default sheet by checking mode-specific preferred names (`['Employee_Upload_Template', 'Employees', 'Users', 'Sheet1']` for `'employees'`; `['Inward_Upload_Template', 'Assets', 'Master', 'Sheet1']` for `'assets'`) that contain parsed rows, falling back to the first non-guide/instruction/sample sheet with rows, or `sheets[0]`.
    5. Updates `currentSheet`, `parsedRows`, and `detectedType` via `parseSheetData` and `detectContentType`, and displays an info or success toast. Catches parse errors, logs them, and shows `toast.error`.

- #### `handleSelectSheet(sheetName)` — [L279-L293](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L279-L293)
  - **Kind**: Event Handler
  - **Parameters / Props**: `sheetName` (`string`) — Name of the worksheet tab clicked by the user.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Sets `currentSheet` to `sheetName` and resets `currentPage` to `1`. If `workbookRef.current` is present, re-parses the chosen sheet via `parseSheetData`, updates `parsedRows` and `detectedType`, and displays an info toast indicating either 0 rows or the number of loaded records.

- #### `handleDrop(e)` — [L295-L302](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L295-L302)
  - **Kind**: Event Handler
  - **Parameters / Props**: `e` (`DragEvent`) — Drop event on the upload zone.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Prevents default browser file handling, stops propagation, sets `dragActive` to `false`, and passes `e.dataTransfer.files[0]` (if present) to `processFile`.

- #### `handleFileChange(e)` — [L304-L309](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L304-L309)
  - **Kind**: Event Handler
  - **Parameters / Props**: `e` (`ChangeEvent<HTMLInputElement>`) — Change event from the hidden file input.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `processFile(e.target.files[0])` if a file was selected, then resets `e.target.value` to `''` so re-selecting the same file still triggers `onChange`.

- #### `handleClearFile()` — [L311-L321](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L311-L321)
  - **Kind**: Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Clears `fileName`, `fileSize` (`0`), `parsedRows` (`[]`), `availableSheets` (`[]`), `currentSheet` (`''`), `importSummary` (`null`), `detectedType` (`null`), and the `fileInputRef.current.value` input, then shows `'File cleared.'` via `toast.info`.

- #### `getRowCell(row, ...patterns)` — [L324-L345](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L324-L345)
  - **Kind**: Utility Function (inner helper)
  - **Parameters / Props**: `row` (`Object`), `...patterns` (`string[]`) — Normalized lowercase alphanumeric column name candidates.
  - **Returns / Output**: `string` — Trimmed non-empty cell value, or `''` if no match is found.
  - **Detailed Behavior**: Validates `row` is an object. First scans `Object.keys(row)` for an exact normalized match (`key.toLowerCase().replace(/[^a-z0-9]/g, '') === p`) with a non-empty trimmed value. If none matches, performs a substring match (`includes(p)`), explicitly skipping `'user'` in the substring pass to avoid ambiguous matches; returns `''` if no match has content.

- #### `handleDownloadExcel(includeSample = true)` — [L348-L365](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L348-L365)
  - **Kind**: Event Handler
  - **Parameters / Props**: `includeSample` (`boolean`, defaults to `true`) — Whether to populate the Excel template with sample rows.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Depending on `mode`, calls `downloadEmployeeExcelTemplate` (`Vitromed_Bulk_Employees_Template.xlsx` / `Vitromed_Bulk_Employees_Blank.xlsx`) or `downloadInwardExcelTemplate` (`Inward_Assets_Upload_Template.xlsx` / `Inward_Assets_Blank_Template.xlsx`) with `includeSamples: includeSample`. Displays a success toast or an error toast if an exception is thrown.

- #### `handleDownloadCSV(includeSample = false)` — [L367-L384](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L367-L384)
  - **Kind**: Event Handler
  - **Parameters / Props**: `includeSample` (`boolean`, defaults to `false`) — Whether to include a sample row in the CSV template.
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Depending on `mode`, calls `downloadEmployeeCSVTemplate` (`Vitromed_Employees_Sample.csv` / `Vitromed_Employees_Blank.csv`) or `downloadInwardCSVTemplate` (`Inward_Assets_Sample.csv` / `Inward_Assets_Blank.csv`) with `includeSample`. Displays a success toast or an error toast on failure.

- #### `columnAnalysis` (`useMemo`) — [L387-L445](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L387-L445)
  - **Kind**: Memoized Computation (`useMemo`, dependencies: `[parsedRows, mode]`)
  - **Parameters / Props**: None
  - **Returns / Output**: `{ matched: Array<Object>, missing: Array<Object>, ratio: string }`
  - **Detailed Behavior**: Returns empty arrays and `'0/0'` when `parsedRows` is empty. Otherwise inspects `Object.keys(parsedRows[0])` against 9 expected fields for either `'assets'` mode (Plant, Asset Tag, Device Type, Brand, Model, Serial Number, Custodian, Department, Status) or `'employees'` mode (Full Name, Employee ID, Email Address, Department, Plant Location, SAP ID, Designation, Phone, Status) using normalized substring matching, categorizing each into `matched` (with `foundColumn`) or `missing`, and formatting `ratio` as `${matched.length}/${expected.length}`.

- #### `preflightStats` (`useMemo`) — [L448-L482](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L448-L482)
  - **Kind**: Memoized Computation (`useMemo`, dependencies: `[parsedRows, mode]`)
  - **Parameters / Props**: None
  - **Returns / Output**: `{ total: number, ready: number, notices: number, unassigned: number }`
  - **Detailed Behavior**: Computes summary statistics over `parsedRows`. In `'assets'` mode, increments `unassigned` when custodian is empty, `'unassigned'`, or `'n/a'`, and increments `notices` when serial number is missing or placeholder (`'n/a'`, `'na'`, `'none'`, `'-'`, `''`). In `'employees'` mode, increments `notices` when employee ID is missing/placeholder or when status contains `'left'`. Sets `ready` equal to `total`.

- #### `filteredRows` (`useMemo`) — [L485-L527](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L485-L527)
  - **Kind**: Memoized Computation (`useMemo`, dependencies: `[parsedRows, searchQuery, filterType, mode]`)
  - **Parameters / Props**: None
  - **Returns / Output**: `Array<Object>` — Filtered subset of `parsedRows`.
  - **Detailed Behavior**: Filters `parsedRows` by case-insensitive substring matching of `searchQuery` across any cell value in each row. When `filterType !== 'all'`, applies mode-specific filtering via `getRowCell`: `'assigned'` / `'unassigned'` for `'assets'` mode (checking custodian presence and excluding `'unassigned'`, `'n/a'`, `'none'`), or `'active'` / `'exited'` for `'employees'` mode (checking whether status contains `'left'`).

- #### `paginatedRows` (`useMemo`) — [L530-L534](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L530-L534)
  - **Kind**: Memoized Computation (`useMemo`, dependencies: `[filteredRows, currentPage, showAllRows]`)
  - **Parameters / Props**: None
  - **Returns / Output**: `Array<Object>` — Current page slice of `filteredRows`.
  - **Detailed Behavior**: Returns all `filteredRows` if `showAllRows` is true; otherwise returns `filteredRows.slice((currentPage - 1) * PAGE_SIZE, start + PAGE_SIZE)` (`PAGE_SIZE = 8`).

- #### `handleQuickSeedSample()` — [L539-L551](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L539-L551)
  - **Kind**: Async Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>`
  - **Detailed Behavior**: Sets `isImporting` to `true`, calls `api.seedSampleMasterRow()`, displays a success toast, invokes `onImportSuccess()` if provided, and closes the modal via `onClose()`. Catches errors to show `toast.error` and always resets `isImporting` to `false` in `finally`.

- #### `handleConfirmImport()` — [L554-L605](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L554-L605)
  - **Kind**: Async Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>`
  - **Detailed Behavior**:
    1. Guards against empty `parsedRows` and sets `isImporting` to `true`.
    2. In `'assets'` mode: calls `api.bulkImportAssets(parsedRows, overwrite, 'IT Admin')`, extracts `summary` (`res.summary || res.data || res`), updates `importSummary`, and shows an error, warning, or success toast based on `inserted`, `updated`, and `errors` counts.
    3. In `'employees'` mode: calls `api.createEmployeesBulk(parsedRows, { updateExisting: overwrite, actorName: 'IT Admin' })`, transforms `res.data || res` into `importSummary` (`total`, `inserted`, `updated`, `skipped`, `errors`, and formatted `errorDetails` strings `Row ${e.row}: ${e.message}`), and displays a success toast.
    4. Calls `onImportSuccess()` if defined. Logs and toasts any thrown error, and resets `isImporting` to `false` in `finally`.

- #### Export Current Fleet `onClick` handler — [L857-L868](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L857-L868)
  - **Kind**: Async Inline Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>`
  - **Detailed Behavior**: Calls `api.exportAssetsCsv()` when available; otherwise opens `/api/assets/export-master-csv` in a new tab via `window.open`. Shows `'Live Fleet export downloaded!'` on success or `toast.error` on failure.

- #### `formatContact(val)` — [L1623-L1628](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/BulkImportExportModal.jsx#L1623-L1628)
  - **Kind**: Utility Function (inner helper inside employee preview row render)
  - **Parameters / Props**: `val` (`string`) — Raw email or phone cell string.
  - **Returns / Output**: `string` — Normalized display value (`'-'`, `'N/A'`, or trimmed original value).
  - **Detailed Behavior**: Returns `'-'` if `val` is empty or matches `'-'`, `'--'`, `'null'`, `'none'`, or `'nil'` (case-insensitive); normalizes `'na'` / `'n/a'` (case-insensitive) to `'N/A'`; otherwise returns the trimmed string.

---

### `client/src/components/assets/AssetLabelModal.jsx`

[AssetLabelModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx) renders a print-ready modal for generating, previewing, copying, downloading, and printing 1D Code 128 barcodes or 2D QR code sticker labels for a hardware asset.

#### `AssetLabelModal({ asset, onClose })` — [L7-L765](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx#L7-L765)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `asset` (`Object | null | undefined`): Asset record containing identifying fields (`assetNo`, `assetTag`, `sr`, `serialNumber`, `make`, `model`, `assetName`, `deviceType`, `category`, `deviceCategory`, `department`, `dept`, `userName`, `currentAssignment`, `plant`, `status`).
  - `onClose` (`Function`): Callback invoked to close the modal (triggered on overlay click and header/footer Close buttons).
- **Returns / Output**: Returns `null` if `asset` is falsy; otherwise renders a modal dialog JSX tree containing print-only `@media print` CSS rules, format/source/size control bars, a live sticker preview (`#printable-asset-tag`), printing instructions, and action buttons.
- **Detailed Behavior**:
  1. Initializes local state via `useState`: `codeType` (`'barcode'` or `'qr'`, default `'barcode'`), `barcodeSource` (`'tag'` or `'sn'`, default `'tag'`), `labelSize` (`'standard'`, `'wide'`, or `'mini'`, default `'standard'`), `qrDataUrl` (`''`), and `copied` (`false`), along with refs `barcodeSvgRef` and `printAreaRef`.
  2. Derives display values from `asset`:
     - `assetTag`: `asset?.assetNo || asset?.assetTag || 'NO-TAG'`
     - `serialNo`: `asset?.sr || asset?.serialNumber || 'N/A'`
     - `modelName`: concatenated `make` and `model`, falling back to `model`, `assetName`, `deviceType`, `category`, or `'Hardware Asset'`.
     - `department`: `asset?.department || asset?.dept || asset?.currentAssignment?.department || ''`
     - `custodian`: `asset?.userName || asset?.currentAssignment?.employeeName || ''`
     - `barcodeValue`: selects `serialNo` when `barcodeSource === 'sn'` and `serialNo !== 'N/A'`, otherwise `assetTag`.
  3. **Hook — `useEffect` (1D Barcode Rendering)** ([L37-L57](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx#L37-L57)): Runs whenever `[asset, barcodeValue, labelSize, codeType]` change. When `asset` exists, `codeType === 'barcode'`, `barcodeSvgRef.current` is mounted, and `barcodeValue` is truthy, invokes `JsBarcode(barcodeSvgRef.current, barcodeValue, ...)` with `format: 'CODE128'`, monospace text, transparent background, and dimensions scaled by `labelSize` (`width`: `1.35`/`1.6`/`1.9`, `height`: `28`/`36`/`48`, `fontSize`: `9`/`10`/`11`). Catches and logs rendering errors to `console.error`.
  4. **Hook — `useEffect` (2D QR Code Generation)** ([L60-L83](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx#L60-L83)): Runs whenever `[asset, assetTag, serialNo, modelName, department, custodian, codeType]` change. When `asset` exists and `codeType === 'qr'`, serializes a JSON payload (`tag`, `sn`, `category`, `model`, `dept`, optional `custodian` if not `'Unassigned'`, and `org: 'Vitromed Healthcare'`) and calls `QRCode.toDataURL(...)` (`width: 256`, `margin: 1`, `#0f172a` on `#ffffff`). Updates `qrDataUrl` on success or logs errors via `console.error`.
  5. Early-returns `null` at line 85 if `!asset`.
  6. Renders inline `<style>` `@media print` rules that hide application chrome (`.app-main-layout`, `.no-print`, `.sidebar`, `.app-header`, `.toast-container`, controls, footer) and isolate/center `.asset-physical-sticker` for 1:1 thermal or office label printing.
  7. Renders interactive controls for toggling `codeType` (`'barcode'`/`'qr'`), toggling `barcodeSource` (`'tag'`/`'sn'`, showing the S/N button only when `serialNo !== 'N/A'`), selecting `labelSize` (`'standard'`, `'wide'`, `'mini'`), copying the encoded value, downloading a PNG, and printing. Clicking `.modal-dialog` calls `e.stopPropagation()` to prevent backdrop dismissal.

##### Inner Functions of `AssetLabelModal`

- #### `handlePrint()` — [L87-L89](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx#L87-L89)
  - **Kind**: Inner Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined` (triggers browser print dialog)
  - **Detailed Behavior**: Calls `window.print()`, utilizing the component's `@media print` CSS rules to print only the `#printable-asset-tag` sticker element.

- #### `handleCopyTag()` — [L91-L95](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx#L91-L95)
  - **Kind**: Inner Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined` (side effect: writes to clipboard and updates `copied` state)
  - **Detailed Behavior**: Calls `navigator.clipboard.writeText(barcodeValue)` to copy the active encoded tag or serial number, sets `copied` to `true`, and schedules a `setTimeout` to reset `copied` back to `false` after `2000` ms.

- #### `handleDownloadCode()` — [L97-L127](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetLabelModal.jsx#L97-L127)
  - **Kind**: Inner Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `undefined` (side effect: initiates browser PNG file download)
  - **Detailed Behavior**:
    - When `codeType === 'barcode'`: creates an offscreen `<canvas>`, renders a high-resolution Code 128 barcode via `JsBarcode(canvas, barcodeValue, { format: 'CODE128', width: 2.4, height: 64, fontSize: 13, margin: 10, background: '#ffffff', ... })`, creates an `<a>` element with `canvas.toDataURL('image/png')`, sets `download` to `Barcode_<sanitized_barcodeValue>.png`, and programmatically clicks it. Catches and logs any `JsBarcode` error via `console.error`.
    - When `codeType !== 'barcode'`: returns early if `!qrDataUrl`; otherwise creates an `<a>` element pointing to `qrDataUrl`, sets `download` to `QR_<sanitized_assetTag>.png`, and programmatically clicks it.

---

### `client/src/components/assets/HardwareAllocationSelector.jsx`

[HardwareAllocationSelector.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/HardwareAllocationSelector.jsx) exports peripheral configuration presets (`STANDARD_PERIPHERALS`, `PERIPHERAL_OPTIONS`) and a stateful React component for selecting primary machine type and workstation peripherals (monitor, keyboard/mouse, laptop adapter, bag, and mouse) while syncing structured peripheral lists and summary strings to parent callbacks.

#### `HardwareAllocationSelector({ deviceType = 'Desktop PC', onDeviceTypeChange, accessories = '', onAccessoriesChange, monitorDetails = '', onMonitorDetailsChange, monitorSerialNo = '', onMonitorSerialNoChange, peripheralsList = [], onPeripheralsListChange, compact = false, title = 'Workstation Hardware & Peripherals', assets = [] })` — [L74-L755](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/HardwareAllocationSelector.jsx#L74-L755)
- **Kind**: React Functional Component (default export; file also exports constant arrays `STANDARD_PERIPHERALS` [L15-L70] and `PERIPHERAL_OPTIONS` [L72])
- **Parameters / Props**:
  - `deviceType` (`string`, default `'Desktop PC'`): Primary device type label.
  - `onDeviceTypeChange` (`Function | undefined`): Optional callback invoked when user selects a primary device type button.
  - `accessories` (`string`, default `''`): Existing comma-separated accessories summary used to seed initial state.
  - `onAccessoriesChange` (`Function | undefined`): Callback receiving the compiled accessories summary string on changes.
  - `monitorDetails` (`string`, default `''`): Existing monitor make/model string used to seed initial monitor state.
  - `onMonitorDetailsChange` (`Function | undefined`): Callback receiving `"<make> <model>"` (or `''` when disabled).
  - `monitorSerialNo` (`string`, default `''`): Existing monitor serial number used to seed initial state.
  - `onMonitorSerialNoChange` (`Function | undefined`): Callback receiving trimmed `monitorSerial` (or `''` when disabled).
  - `peripheralsList` (`Array<Object>`, default `[]`): Existing structured peripheral objects used to seed initial component state.
  - `onPeripheralsListChange` (`Function | undefined`): Callback receiving the newly compiled array of peripheral objects on state changes.
  - `compact` (`boolean`, default `false`): Adjusts outer container padding (`'0.75rem'` vs `'1rem'`).
  - `title` (`string`, default `'Workstation Hardware & Peripherals'`): Section header label.
  - `assets` (`Array<Object>`, default `[]`): Optional inventory assets list used to populate `<datalist id="peripherals-asset-tags">` autocomplete options.
- **Returns / Output**: JSX container rendering optional asset-tag `<datalist>`, primary machine type selector buttons (when `onDeviceTypeChange` is provided), an always-available Monitor/LCD configuration card, a Desktop-only Keyboard & Mouse card (when `isDesktopLike` is true), and a Laptop-only Standard Inclusions card (Power Adapter, Carrying Bag, External USB Mouse) when `isDesktopLike` is false.
- **Detailed Behavior**:
  1. Computes `isDesktopLike` by checking whether lowercase `deviceType` contains `'desktop'`, `'desktop pc'`, `'all-in-one pc'`, `'all-in-one'`, or `'workstation'`.
  2. Initializes local component state via lazy `useState` initializers from `monitorDetails`, `monitorSerialNo`, `accessories`, `peripheralsList`, and `isDesktopLike`:
     - Monitor fields: `hasMonitor` (defaults to `true` if `monitorSerialNo`/`monitorDetails` exist, a monitor entry exists in `peripheralsList`, or `isDesktopLike`), `monitorMake` (first word of `monitorDetails`, matching peripheral `make`, or `'Dell'`), `monitorModel` (remainder of `monitorDetails`, matching peripheral `model`, or `'24" FHD IPS'`), `monitorSerial` (`monitorSerialNo` or matching peripheral `serialNo`/`serialNumber`), and `monitorAssetNo` (matching peripheral `assetTag`/`assetNo`).
     - Desktop Keyboard & Mouse fields: `hasKbMouse` (matching peripheral, `'keyboard'`/`'mouse'`/`'k/b'` in `accessories`, or `isDesktopLike`), `kbMouseCombo` (detects `'dell'`, `'hp'`, `'wireless'` in `accessories`, defaulting to `'Logitech USB Wired'`), and `kbMouseAssetNo`.
     - Laptop accessory fields: `hasBag` (checks `'bag'`/`'backpack'` or `!isDesktopLike`) + `bagAssetNo`, `hasAdapter` (checks `'adapter'`/`'charger'` or `!isDesktopLike`) + `adapterAssetNo`, and `hasLaptopMouse` (checks `'mouse'` in `accessories`) + `laptopMouseAssetNo`.
  3. **Hook — `useEffect` (Outward State Synchronization)** ([L210-L336](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/HardwareAllocationSelector.jsx#L210-L336)): Uses `isInitialMount` ref to skip running on initial mount. On subsequent updates to any peripheral state or `isDesktopLike`:
     - Builds `compiledList` (structured objects with `id`, `type`, `itemType`, `name`, `make`, `model`, `assetTag`, `serialNo`, `condition: 'Good'`) and `summaryParts` (human-readable strings with optional `[Tag: #...]` and `(S/N: ...)` suffixes).
     - If `hasMonitor` is true, appends the monitor item to `compiledList` and `summaryParts` and calls `onMonitorDetailsChange(monName)` and `onMonitorSerialNoChange(monitorSerial.trim())`; otherwise passes `''` to both callbacks.
     - If `isDesktopLike && hasKbMouse`, appends the `keyboard_mouse` item and summary text.
     - If `!isDesktopLike`, conditionally appends `power_adapter` (when `hasAdapter`), `laptop_bag` (when `hasBag`), and `mouse` (when `hasLaptopMouse`) to `compiledList` and `summaryParts`.
     - Invokes `onPeripheralsListChange(compiledList)` and `onAccessoriesChange(summaryParts.join(', '))` if provided.
  4. Renders interactive inputs with inline `onChange` / `onClick` setters for all checkboxes, text inputs (linked to `list="peripherals-asset-tags"`), and keyboard/mouse preset buttons.

##### Inner Functions of `HardwareAllocationSelector`

- #### `handleDeviceChange(newType)` — [L339-L353](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/HardwareAllocationSelector.jsx#L339-L353)
  - **Kind**: Inner Event Handler
  - **Parameters / Props**:
    - `newType` (`string`): Selected primary device type (`'Desktop PC'`, `'Laptop'`, `'All-in-One PC'`, or `'Workstation'`).
  - **Returns / Output**: `undefined` (side effect: calls `onDeviceTypeChange` and updates peripheral toggle defaults)
  - **Detailed Behavior**: Invokes `onDeviceTypeChange(newType)` if defined, determines whether `newType` is desktop-like (`'desktop'`, `'desktop pc'`, `'all-in-one pc'`, `'all-in-one'`, `'workstation'`), and sets default inclusions accordingly (`setHasMonitor(true)` and `setHasKbMouse(true)` for desktop-like devices; `setHasAdapter(true)` and `setHasBag(true)` for laptops).

---

### `client/src/components/assets/AssetTable.jsx`

[AssetTable.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx) renders an interactive, searchable, filterable, sortable, and paginated hardware asset inventory table with bulk row selection, quick CSV export, warranty alerts, and contextual lifecycle action buttons. It also re-exports `STATUS_COLORS` and `getStatusStyle` from `../../constants/statusConstants` (line 35).

#### `AssetTable({ assets = [], categoryFilter = 'All', globalSearch = '', onViewDetails, onViewEmployee, onPrintLabel, onAssign, onTransfer, onReturn, onMaintenanceReturn, onEdit, onMaintenance, onRetire, onDelete, onRefresh })` — [L37-L1014](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L37-L1014)

- **Kind:** React Functional Component (default export)
- **Parameters / Props:**
  - `assets` (`Array`, default `[]`): List of asset objects to display and filter.
  - `categoryFilter` (`string`, default `'All'`): Category or device-type filter key (e.g., `'assets-laptops'`, `'Laptop'`, `'assets-cctv'`, `'All'`).
  - `globalSearch` (`string`, default `''`): Search query passed down from a parent/header search bar.
  - `onViewDetails` (`Function`, optional): Callback invoked as `onViewDetails(asset, 'overview' | 'label')` when clicking an asset tag, details button, or fallback barcode button.
  - `onViewEmployee` (`Function`, optional): Callback invoked with a custodian summary object when clicking an assigned custodian cell.
  - `onPrintLabel` (`Function`, optional): Callback invoked as `onPrintLabel(asset)` when clicking the barcode label button.
  - `onAssign` (`Function`, optional): Callback invoked as `onAssign(asset)` for assets with status `'Available'`.
  - `onTransfer` (`Function`, optional): Callback invoked as `onTransfer(asset)` for assets with status `'Assigned'`.
  - `onReturn` (`Function`, optional): Callback invoked as `onReturn(asset)` for assets with status `'Assigned'` (and as a fallback for `'Under Maintenance'` when `onMaintenanceReturn` is absent).
  - `onMaintenanceReturn` (`Function`, optional): Callback invoked as `onMaintenanceReturn(asset)` for assets with status `'Under Maintenance'`.
  - `onEdit` (`Function`, optional): Callback invoked as `onEdit(asset)` to edit asset details.
  - `onMaintenance` (`Function`, optional): Callback invoked as `onMaintenance(asset)` when status is neither `'Under Maintenance'` nor `'Retired'`.
  - `onRetire` (`Function`, optional): Callback invoked as `onRetire(asset)` when status is not `'Retired'`.
  - `onDelete` (`Function`, optional): Callback invoked as `onDelete(asset)` to delete an asset.
  - `onRefresh` (`Function`, optional): Callback invoked after a successful bulk import in `BulkImportExportModal`; falls back to `window.location.reload()` if omitted.
- **Returns / Output:** JSX containing the filter/search/export toolbar, a conditional floating multi-select action bar, the sortable/selectable asset table with empty-state handling, a pagination footer, and `<BulkImportExportModal />`.
- **Detailed Behavior:**
  1. **State Management:** Tracks `showBulkModal` (`false`), `localSearch` (`''`), `statusFilter` (`'All'`), `deptFilter` (`'All'`), `locationFilter` (`'All'`), `sortBy` (`'assetNo'`), `sortOrder` (`'asc'`), `currentPage` (`1`), `pageSize` (`15`), and `selectedIds` (`[]`).
  2. **Effective Search & Pagination Reset (`useEffect`, [L69-L71](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L69-L71)):** Computes `effectiveSearch = (localSearch || globalSearch || '').trim()` (giving precedence to `localSearch` when non-empty) and resets `currentPage` to `1` whenever `effectiveSearch`, `categoryFilter`, `statusFilter`, `deptFilter`, or `locationFilter` changes.
  3. **Derived Dropdown Options (`useMemo`, [L74-L81](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L74-L81)):**
     - `departments`: Combines `'All'`, `COMPANY_DEPARTMENTS`, and unique truthy `a.department` values from `assets`.
     - `locations`: Combines `'All'`, `COMPANY_PLANTS`, and unique truthy `a.plant || a.location` values from `assets`.
  4. **Multi-Attribute Filtering (`filteredAssets` `useMemo`, [L84-L195](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L84-L195)):** Filters `assets` sequentially by:
     - `categoryFilter` using `catMap` (mapping sidebar keys like `'assets-laptops'` and direct device-type aliases). Applies broader keyword/substring checks across `category`, `deviceType`, `pcGroup`, `hostName`, and `userName` for CCTV (`'assets-cctv'` / `'CCTV Camera'`), Network (`'assets-network'` / `'Network Switch'`), and Power (`'assets-power'` / `'Power & Infrastructure'`) categories, and exact `deviceType` matching for all other categories.
     - `statusFilter` (`item.status === statusFilter` when not `'All'`).
     - `deptFilter` (`item.department === deptFilter` when not `'All'`).
     - `locationFilter` (`item.plant === locationFilter` when not `'All'`).
     - `effectiveSearch`: Splits query on whitespace into lowercase terms and requires every term to match inside a concatenated lowercase string of 33 asset fields (`assetNo`, `sr`, `serialNo`, `serialNumber`, `deviceType`, `category`, `pcGroup`, `'cctv network surveillance'` if `pcGroup === 'CCTV'`, `make`, `model`, `userName`, `empCode`, `department`, `plant`, `location`, `floorCabin`, `floor`, `room`, `ipAddress`, `hostName`, `status`, `processor`, `ramSize`, `ram`, `hddType`, `storage`, `hddModel`, `billNo`, `invoiceNo`, `indentNo`, `po`, `vendorName`, `vendor`, `remarks`, `operatingSystem`, `os`).
  5. **Sorting & Pagination (`sortedAssets` & `paginatedAssets` `useMemo`, [L198-L215](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L198-L215)):** Clones and sorts `filteredAssets` case-insensitively on `sortBy` in `sortOrder` direction (`'asc'` or `'desc'`). Computes `totalPages = Math.max(1, Math.ceil(sortedAssets.length / pageSize))` and slices the current page slice into `paginatedAssets`.
  6. **Toolbar & Selection UI:** Renders quick-filter status pills (`'All'`, `'Assigned'`, `'Available'`, `'Under Maintenance'`), department/plant `<select>` filters, an in-table search input with clear button, a `globalSearch` indicator pill, filtered count display, an `"Export Table"` button (`exportFilteredCSV`), and a `"Master Excel / CSV"` button (`setShowBulkModal(true)`). When `selectedIds.length > 0`, renders a floating bar with `"Export Selected"` and `"Deselect All"` actions.
  7. **Table Rows & Contextual Actions:** Maps `paginatedAssets` into table rows displaying selection checkbox, clickable `assetNo` and serial number (`sr`), `make`/`model` with critical warranty badge via `getWarrantyStatus(asset.warrantyEndDate)` and `"CCTV Net"` badge when applicable, interactive custodian avatar/name/employee code cell (invoking `onViewEmployee` on click and hover-highlighting on mouse enter/leave), `department`, `plant`, styled status badge (`STATUS_COLORS`), and conditional action buttons (`View`, `Barcode`, `Assign`, `Transfer`, `Return`, `Maintenance Return`, `Maintenance`, `Edit`, `Retire`, `Delete`).
  8. **Pagination Footer & Bulk Modal:** Renders `pageSize` selector (`10`, `15`, `25`, `50`), page indicator, `Prev`/`Next` buttons, and `<BulkImportExportModal />` wired to `showBulkModal`, `setShowBulkModal(false)`, and `onImportSuccess`.

---

##### Inner Functions of `AssetTable`

###### `handleSelectAll()` — [L217-L223](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L217-L223)

- **Kind:** Event Handler (inner arrow function of `AssetTable`)
- **Parameters / Props:** None
- **Returns / Output:** `void` (updates `selectedIds` state)
- **Detailed Behavior:** Checks if `selectedIds.length === paginatedAssets.length`. If all rows on the current page are already selected, clears `selectedIds` to `[]`; otherwise, sets `selectedIds` to an array of all `_id` values in `paginatedAssets`.

###### `toggleSelectOne(id)` — [L225-L229](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L225-L229)

- **Kind:** Event Handler / Helper Function (inner arrow function of `AssetTable`)
- **Parameters / Props:**
  - `id` (`string`): The `_id` of the asset row being toggled.
- **Returns / Output:** `void` (updates `selectedIds` state)
- **Detailed Behavior:** Uses a functional `setSelectedIds` update to remove `id` if it is already present in `prev`, or append `id` to `prev` if it is not.

###### `handleSort(field)` — [L231-L238](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L231-L238)

- **Kind:** Event Handler (inner arrow function of `AssetTable`)
- **Parameters / Props:**
  - `field` (`string`): Asset property name to sort by (e.g., `'assetNo'`, `'model'`, `'userName'`, `'department'`, `'plant'`, `'status'`).
- **Returns / Output:** `void` (updates `sortBy` and `sortOrder` state)
- **Detailed Behavior:** If `sortBy` is already equal to `field`, toggles `sortOrder` between `'asc'` and `'desc'`. Otherwise, sets `sortBy` to `field` and resets `sortOrder` to `'asc'`.

###### `getSortIcon(field)` — [L240-L247](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L240-L247)

- **Kind:** Render Helper Function (inner arrow function of `AssetTable`)
- **Parameters / Props:**
  - `field` (`string`): Column field key being rendered in the table header.
- **Returns / Output:** JSX icon element (`<ArrowUpDown />`, `<ArrowUp />`, or `<ArrowDown />`).
- **Detailed Behavior:** Returns a muted `<ArrowUpDown size={12} />` icon when `sortBy !== field`. When `sortBy === field`, returns `<ArrowUp size={12} color="#38bdf8" />` if `sortOrder === 'asc'`, or `<ArrowDown size={12} color="#38bdf8" />` otherwise.

###### `exportFilteredCSV()` — [L250-L299](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/assets/AssetTable.jsx#L250-L299)

- **Kind:** Event Handler / Export Utility (inner arrow function of `AssetTable`)
- **Parameters / Props:** None
- **Returns / Output:** `void` (triggers a browser CSV file download or displays an alert)
- **Detailed Behavior:**
  1. Determines `targetList`: if `selectedIds.length > 0`, filters `sortedAssets` to records whose `_id` is in `selectedIds`; otherwise uses all `sortedAssets`.
  2. If `targetList.length === 0`, calls `alert('No asset records to export.')` and returns early.
  3. Builds a 13-column CSV (`Asset Tag`, `Serial No`, `Device Type`, `Make`, `Model`, `Status`, `Custodian`, `Emp Code`, `Department`, `Plant Facility`, `IP Address`, `Host Name`, `Warranty`), defaulting `userName` to `'Unassigned'` and missing fields to `''`, wrapping each cell in double quotes.
  4. Prefixes with `'data:text/csv;charset=utf-8,'`, encodes via `encodeURI`, creates a temporary `<a>` element with `download="Vitromed_Asset_Export_<timestamp>.csv"`, appends it to `document.body`, programmatically clicks it, and removes it from `document.body`.

---

### `client/src/components/dashboard/Dashboard.jsx`
[Dashboard.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/Dashboard.jsx) — Primary role-aware dashboard component that routes standard users to `UserDashboard`, super admins to either `SuperAdminDashboard` or the hardware fleet operations view, and renders KPI cards, an employee custody hub, distribution breakdowns, recent activity logs, and a dual-mode user/asset operational ledger.

#### `Dashboard({ stats, assets = [], employees = [], globalSearch = '', onNavigate, onViewDetails, onAssign, onTransfer, onReturn, onMaintenanceReturn, onMaintenance, onEdit, onRetire, onDelete })` — [L46-L1452](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/Dashboard.jsx#L46-L1452)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `stats` (`Object`, optional): Aggregated dashboard metrics and breakdown lists (`assigned`, `available`, `maintenance`, `warrantyExpiringSoon`, `licensesExpiringSoon`, `categoryBreakdown`, `departmentBreakdown`, `locationBreakdown`, `recentActivities`).
  - `assets` (`Array`, default `[]`): List of asset objects in the fleet.
  - `employees` (`Array`, default `[]`): List of employee objects in the organization.
  - `globalSearch` (`string`, default `''`): Global search term passed down from the parent layout.
  - `onNavigate` (`Function`): Callback invoked with a route/view key (e.g., `'asset-assign'`, `'asset-add'`, `'org-employees'`, `'asset-warranty'`, `'audit-logs'`, `'dashboard'`).
  - `onViewDetails` (`Function`): Callback passed to `UserDashboard` (as `onRefresh`), `AssetTable`, and `EmployeeProfileModal` (`onViewAsset`) to inspect an asset.
  - `onAssign` (`Function`): Callback to initiate asset assignment (forwarded to `AssetTable` and invoked from `EmployeeProfileModal`'s `onAddNewAssign` with the selected employee).
  - `onTransfer` (`Function`): Callback forwarded to `AssetTable` for asset transfers.
  - `onReturn` (`Function`): Callback forwarded to `AssetTable` for asset returns.
  - `onMaintenanceReturn` (`Function`): Callback forwarded to `AssetTable` for returning assets from maintenance.
  - `onMaintenance` (`Function`): Callback forwarded to `AssetTable` for sending assets to maintenance.
  - `onEdit` (`Function`): Callback forwarded to `AssetTable` for editing an asset.
  - `onRetire` (`Function`): Callback forwarded to `AssetTable` for retiring an asset.
  - `onDelete` (`Function`): Callback forwarded to `AssetTable` for deleting an asset.
- **Returns / Output**: JSX rendering role-specific dashboards (`UserDashboard` or `SuperAdminDashboard`) or the corporate workstations & IT operations dashboard with KPI cards, custody roster, analytics breakdowns, recent activity timeline, operational ledger (`By Users & Workstations` table or `AssetTable`), and `EmployeeProfileModal`.
- **Detailed Behavior**:
  1. **Auth & Role-Based Routing (`L62-L97`)**: Reads `user`, `isSuperAdmin`, and `isUserOnly` from `useAuth()` and initializes `adminViewMode` state (`'governance'`).
     - If `isUserOnly` is truthy, returns `<UserDashboard onNavigate={onNavigate} onRefresh={onViewDetails} />`.
     - If `isSuperAdmin` is truthy and `adminViewMode === 'governance'`, returns a top view-switcher bar (`governance` vs. `operations`) followed by `<SuperAdminDashboard stats={stats} onNavigate={onNavigate} />`.
  2. **Component State & Memoized Calculations (`L99-L232`)**:
     - Initializes state (`empSearchQuery`, `ledgerMode` defaulted to `'users'`, `deptFilter` defaulted to `'All'`, `allocationFilter` defaulted to `'All'`, `selectedEmployeeForModal`, `showBulkAddModal`).
     - Computes `equippedEmployees` and `pendingEmployees` via `useMemo` using `getEmployeeAssets(emp, assets)`.
     - Builds the 8 KPI `cards` array combining `employees`, `equippedEmployees`, `pendingEmployees`, and `stats` values.
     - Extracts `categoryData`, `deptData`, `locData`, and `recentActs` from `stats` (defaulting to `[]`).
     - Computes `uniqueDepartments` (`useMemo`) and `filteredEmployees` (`useMemo`, filtering by department, allocation status, and `empSearchQuery || globalSearch` across employee fields and assigned asset fields).
  3. **Operations Dashboard UI (`L234-L1450`)**:
     - Optionally renders the super-admin view switcher (`governance` / `operations`) at the top (`L236-L257`).
     - Renders page header with `"Allocate Bundle"` (`onNavigate('asset-assign')`) and `"Inward Asset"` (`onNavigate('asset-add')`) buttons, the clickable KPI metric grid, and a warranty/license expiration alert banner linking to `'asset-warranty'`.
     - When `employees.length > 0`, renders the **Employee Custody & User Hardware Hub** with quick search input (`empSearchQuery`), directory button (`onNavigate('org-employees')`), and up to 6 filtered employee roster cards showing up to 2 allocated asset tags.
     - Renders three distribution cards (`Hardware by Category`, `Top Department Deployments`, `Facility & Plant Distribution`) with proportional progress bars, plus the **Recent Operational Activities** card displaying up to 5 `recentActs` entries and a link to `'audit-logs'`.
     - Renders the **Primary Operational Ledger** with mode toggles between `'users'` (filterable workstation table identifying primary machines, displays, peripherals, allocation status, and opening `EmployeeProfileModal` via `setSelectedEmployeeForModal(emp)`) and `'assets'` (`<AssetTable ... />`). Also renders a `+ Bulk Add Users` button calling `setShowBulkAddModal(true)`, though the `<BulkAddEmployeesModal />` block at `L1440-L1449` is currently commented out.
     - When `selectedEmployeeForModal` is non-null, renders `<EmployeeProfileModal />` with `onClose`, `onViewAsset`, `onAddNewAssign`, and `onSuccess` handlers.

##### Key Memoization Hooks inside `Dashboard`
- **`equippedEmployees` (`useMemo`)** — [L107-L109](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/Dashboard.jsx#L107-L109)
  - **Kind**: Memoized Computation (`useMemo`)
  - **Parameters / Props**: Dependencies `[employees, assets]`
  - **Returns / Output**: Array of employee objects that have at least one asset returned by `getEmployeeAssets(emp, assets)`.
  - **Detailed Behavior**: Filters `employees` where `getEmployeeAssets(emp, assets).length > 0`.

- **`pendingEmployees` (`useMemo`)** — [L111-L113](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/Dashboard.jsx#L111-L113)
  - **Kind**: Memoized Computation (`useMemo`)
  - **Parameters / Props**: Dependencies `[employees, assets]`
  - **Returns / Output**: Array of employee objects with zero assigned assets.
  - **Detailed Behavior**: Filters `employees` where `getEmployeeAssets(emp, assets).length === 0`.

- **`uniqueDepartments` (`useMemo`)** — [L195-L201](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/Dashboard.jsx#L195-L201)
  - **Kind**: Memoized Computation (`useMemo`)
  - **Parameters / Props**: Dependencies `[employees]`
  - **Returns / Output**: Alphabetically sorted array of unique non-empty department names (`string[]`).
  - **Detailed Behavior**: Iterates over `employees`, adds truthy `e.department` values to a `Set`, converts to an array, and sorts it.

- **`filteredEmployees` (`useMemo`)** — [L203-L232](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/Dashboard.jsx#L203-L232)
  - **Kind**: Memoized Computation (`useMemo`)
  - **Parameters / Props**: Dependencies `[employees, assets, deptFilter, allocationFilter, empSearchQuery, globalSearch]`
  - **Returns / Output**: Filtered array of employee objects matching all active ledger filters.
  - **Detailed Behavior**: Excludes employees whose `department` mismatches `deptFilter` (unless `'All'`), checks `getEmployeeAssets(emp, assets).length > 0` against `allocationFilter` (`'equipped'` / `'pending'`), and if `empSearchQuery || globalSearch` is non-empty, performs a case-insensitive substring match against employee `name`, `employeeId`, `email`, `department`, `location`, and assigned assets' `assetNo`, `sr`, `make`, `model`, and `deviceType`.

*(No standalone named inner helper functions or `useEffect`/`useCallback` hooks are defined inside `Dashboard`; UI interactions and modal callbacks are implemented as inline arrow functions on JSX props.)*

---

### `client/src/components/dashboard/SuperAdminDashboard.jsx`

[SuperAdminDashboard.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx) provides the executive governance dashboard for Super Admin users, displaying role counts, system health, security event metrics, quick navigation cards, and a live-polling audit trail stream.

#### `SuperAdminDashboard({ stats, onNavigate })` — [L28-L475](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L28-L475)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `stats`: Object (accepted in props, unused in component body)
  - `onNavigate`: `(routeKey: string) => void` callback used to navigate to governance views (`'user-management'`, `'audit-logs'`, `'settings-master'`)
- **Returns / Output**: JSX rendering the Governance Center banner (with live-stream toggle and refresh controls), 4 KPI summary cards (Total Users & Roles, Active Accounts, Security Audit Events, Database Connectivity), 3 quick navigation cards, and a real-time audit log table.
- **Detailed Behavior**:
  1. Reads `user` from `useAuth()` and initializes `toast` via `useToast()`.
  2. Manages local state for `usersList` (`[]`), `recentAuditLogs` (`[]`), `failedLoginCount` (`0`), `systemHealth` (`null`), `loading` (`true`), and `autoRefresh` (`true`).
  3. On mount (`useEffect` at [L74-L76](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L74-L76)), invokes `loadSuperAdminData()`.
  4. Sets up a polling `useEffect` ([L79-L89](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L79-L89)) dependent on `autoRefresh`: when `autoRefresh` is `true`, creates an 8-second `setInterval` that fetches `api.getAuditLogs({ limit: 12, sort: 'newest' })` and updates `recentAuditLogs`, silently ignoring errors and clearing the interval on cleanup.
  5. Computes derived user statistics via array `.filter()` ([L91-L94](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L91-L94)): `superAdminCount`, `adminCount`, `standardUserCount` (checking `u.canonicalRole || u.role`), and `activeUserCount` (`u.active !== false`).
  6. Renders inline `onClick` handlers to toggle `autoRefresh` ([L156](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L156)), manually call `loadSuperAdminData` ([L173](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L173)), and call `onNavigate` ([L258](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L258), [L277](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L277), [L296](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L296), [L342](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L342)). Maps `recentAuditLogs` into table rows formatting timestamps with `formatDateTimeIST`.

##### Inner Function: `loadSuperAdminData()` — [L39-L72](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L39-L72)
- **Kind**: Async Helper Function / Event Handler (inside `SuperAdminDashboard`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Executes four API calls concurrently with `Promise.allSettled`:
     - `api.getUsers()`
     - `api.getAuditLogs({ limit: 12, sort: 'newest' })`
     - `api.getAuditLogs({ action: 'FAILED_LOGIN', limit: 1 })`
     - `api.getHealth()`
  3. For each fulfilled result:
     - Updates `usersList` from `usersRes.value?.data || usersRes.value || []` (ensuring an array).
     - Updates `recentAuditLogs` from `logsRes.value?.data || logsRes.value || []` (ensuring an array).
     - Computes `failedLoginCount` from `failedRes.value?.pagination?.total` or fallback `failedRes.value?.data.length`.
     - Stores `healthRes.value` in `systemHealth`.
  4. Logs any unexpected outer errors via `console.warn` and sets `loading` to `false` in `finally`.

##### Key Hook: Initial Load `useEffect` — [L74-L76](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L74-L76)
- **Kind**: React `useEffect` Hook (inside `SuperAdminDashboard`)
- **Parameters / Props**: Dependency array `[]`
- **Returns / Output**: `undefined`
- **Detailed Behavior**: Calls `loadSuperAdminData()` once when `SuperAdminDashboard` mounts.

##### Key Hook: Real-Time Audit Polling `useEffect` — [L79-L89](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/SuperAdminDashboard.jsx#L79-L89)
- **Kind**: React `useEffect` Hook (inside `SuperAdminDashboard`)
- **Parameters / Props**: Dependency array `[autoRefresh]`
- **Returns / Output**: Cleanup function `() => clearInterval(interval)` (or `undefined` when paused)
- **Detailed Behavior**: Exits early if `!autoRefresh`. Otherwise registers an 8000ms `setInterval` callback that calls `api.getAuditLogs({ limit: 12, sort: 'newest' })` and updates `recentAuditLogs`, swallowing any fetch errors. Returns a cleanup function clearing the interval.

---

### `client/src/components/dashboard/UserDashboard.jsx`

[UserDashboard.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx) renders the standard user's personal workspace, showing assigned hardware, pending custody transfers, authentication/activity statistics, an activity history table, and modals for changing passwords and reporting hardware issues.

#### `UserDashboard({ onNavigate, onRefresh })` — [L30-L749](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L30-L749)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `onNavigate`: Optional callback prop (accepted, unused inside component)
  - `onRefresh`: Optional `() => void` callback invoked after acknowledging transfers or asset receipts
- **Returns / Output**: JSX containing the user profile banner, conditional pending custody acknowledgement alert banner, 4 KPI cards, Assigned Hardware Fleet grid, User Activity History table, Password Change modal, and Report Hardware Issue modal.
- **Detailed Behavior**:
  1. Consumes `user` from `useAuth()` and `toast` from `useToast()`.
  2. Tracks workspace data (`loading`, `myAssets`, `pendingTransfers`, `activityStats`, `acknowledgingTransferId`), password-change modal state (`showPasswordModal`, `currentPassword`, `newPassword`, `confirmPassword`, `changingPassword`), and issue-reporting modal state (`selectedAssetForIssue`, `issueDescription`, `issueCategory`, `submittingIssue`).
  3. Triggers `loadUserData()` whenever `user` changes via `useEffect` ([L94-L96](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L94-L96)).
  4. Renders action buttons and inline event handlers:
     - Opening the password modal (`setShowPasswordModal(true)` at [L252](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L252)), syncing workspace (`loadUserData` at [L261](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L261)).
     - Acknowledging pending transfers (`handleAcknowledgeTransfer(t)` at [L317](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L317)), confirming asset receipt (`handleAcknowledgeAsset(asset)` at [L492](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L492)), and opening the issue modal (`setSelectedAssetForIssue(asset)` at [L500](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L500)).
     - Modal backdrop/close/stopPropagation and controlled input `onChange` handlers ([L607-L745](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L607-L745)).

##### Inner Function: `loadUserData()` — [L52-L92](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L52-L92)
- **Kind**: Async Helper Function / Event Handler (inside `UserDashboard`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true` and normalizes `user?.email` and `user?.name` to trimmed lowercase strings.
  2. Executes `Promise.allSettled` for `api.getAssets()`, `api.getTransfers({ status: 'Acknowledgement Pending' })`, and conditionally `api.getUserActivity(user.id)` (when `user?.id` is present).
  3. Filters fulfilled assets where `a.mailId` matches `userEmail` or `a.userName` matches `userName` (case-insensitive) and stores them in `myAssets`.
  4. Filters fulfilled pending transfers where `t.toEmail` matches `userEmail` or `t.toEmployeeName` matches `userName` and stores them in `pendingTransfers`.
  5. If `statsRes` fulfilled with `data`, stores `statsRes.value.data` in `activityStats`.
  6. Logs unexpected errors via `console.warn` and resets `loading` to `false` in `finally`.

##### Key Hook: User Data Sync `useEffect` — [L94-L96](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L94-L96)
- **Kind**: React `useEffect` Hook (inside `UserDashboard`)
- **Parameters / Props**: Dependency array `[user]`
- **Returns / Output**: `undefined`
- **Detailed Behavior**: Calls `loadUserData()` on mount and whenever `user` updates.

##### Inner Function: `handleAcknowledgeTransfer(transfer)` — [L98-L114](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L98-L114)
- **Kind**: Async Event Handler (inside `UserDashboard`)
- **Parameters / Props**:
  - `transfer`: Transfer object containing `transferId` / `_id`, `assetTag`, and `assetSerial`
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Resolves `tId = transfer.transferId || transfer._id` and sets `acknowledgingTransferId` to `tId`.
  2. Calls `api.acknowledgeTransfer(tId, { actorName, notes })` with the current user's name and current `en-GB` date string.
  3. On success, shows a success toast (`'Transfer Acknowledged'`), reloads workspace data via `loadUserData()`, and invokes `onRefresh()` if provided.
  4. On failure, displays `toast.error('Failed to acknowledge transfer: ' + err.message)`.
  5. Clears `acknowledgingTransferId` to `null` in `finally`.

##### Inner Function: `handleAcknowledgeAsset(asset)` — [L116-L128](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L116-L128)
- **Kind**: Async Event Handler (inside `UserDashboard`)
- **Parameters / Props**:
  - `asset`: Asset object containing `_id` and `assetNo`
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `api.acknowledgeAssetReceipt(asset._id, { notes, actorName })` using `user?.name || 'Employee'` and the current `en-GB` formatted date.
  2. On success, displays a success toast (`'Receipt Confirmed'`), calls `loadUserData()`, and calls `onRefresh()` if provided.
  3. On error, displays `toast.error('Failed to confirm receipt: ' + err.message)`.

##### Inner Function: `handleSubmitIssue(e)` — [L130-L153](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L130-L153)
- **Kind**: Async Form Submit Event Handler (inside `UserDashboard`)
- **Parameters / Props**:
  - `e`: React form submit event
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and returns early if `selectedAssetForIssue` is null or `issueDescription.trim()` is empty.
  2. Sets `submittingIssue` to `true`.
  3. Calls `api.reportAssetIssue(selectedAssetForIssue._id, { issueDescription: issueDescription.trim(), issueCategory, priority: 'Medium', employeeName, reportedBy })`.
  4. On success, displays a success toast (`'Ticket Created'`), clears `selectedAssetForIssue` (`null`) and `issueDescription` (`''`), and refreshes data via `loadUserData()`.
  5. On failure, displays `toast.error('Failed to submit ticket: ' + err.message)`.
  6. Resets `submittingIssue` to `false` in `finally`.

##### Inner Function: `handleChangePassword(e)` — [L155-L181](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/dashboard/UserDashboard.jsx#L155-L181)
- **Kind**: Async Form Submit Event Handler (inside `UserDashboard`)
- **Parameters / Props**:
  - `e`: React form submit event
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Validates inputs sequentially, returning `toast.error(...)` if `currentPassword` or `newPassword` is missing, if `newPassword !== confirmPassword`, or if `newPassword.length < 6`.
  3. Sets `changingPassword` to `true` and calls `api.changePassword(currentPassword, newPassword)`.
  4. On success, shows a success toast, closes the modal (`setShowPasswordModal(false)`), resets `currentPassword`, `newPassword`, and `confirmPassword` to `''`, and calls `loadUserData()`.
  5. On error, shows `toast.error(err.message || 'Failed to change password')`.
  6. Resets `changingPassword` to `false` in `finally`.

---

### `client/src/components/employee/EmployeeSelfService.jsx`

[EmployeeSelfService.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx) implements the Employee Self-Service portal where logged-in employees view their assigned workstation hardware, acknowledge incoming asset transfers or asset receipts, and submit IT maintenance support tickets.

#### `EmployeeSelfService({ onRefresh })` — [L27-L625](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L27-L625)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `onRefresh`: Optional `() => void` callback invoked after acknowledging incoming transfers or asset receipts
- **Returns / Output**: JSX rendering the Employee Profile header card, pending incoming transfer acknowledgement cards, the Assigned Workstation & Assets grid (using `isComputingDevice` to tailor specification fields), and the Report Issue / Request Service modal.
- **Detailed Behavior**:
  1. Consumes `user` from `useAuth()` and `toast` from `useToast()`.
  2. Initializes state for `loading` (`true`), `myAssets` (`[]`), `pendingTransfers` (`[]`), `acknowledgingTransferId` (`null`), `selectedAssetForIssue` (`null`), `issueDescription` (`''`), `issueCategory` (`'Hardware Performance'`), and `submittingIssue` (`false`).
  3. Runs `fetchMyAssets()` when `user` changes via `useEffect` ([L80-L82](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L80-L82)).
  4. Renders inline event handlers on cards and modal elements:
     - Transfer acknowledgement button calling `handleAcknowledgeTransfer(t)` ([L308](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L308)).
     - Asset receipt confirmation button calling `handleAcknowledge(asset)` ([L519](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L519)).
     - Report issue button setting `selectedAssetForIssue` ([L530](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L530)).
     - Modal backdrop/close/stopPropagation and controlled `select`/`textarea` handlers ([L546-L606](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L546-L606)).

##### Inner Function: `fetchMyAssets()` — [L40-L78](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L40-L78)
- **Kind**: Async Helper Function (inside `EmployeeSelfService`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Fetches `api.getAssets()` and `api.getTransfers({ status: 'Acknowledgement Pending' })` in parallel via `Promise.all`.
  3. Extracts arrays from `res?.data || res || []` and normalizes `user?.email` and `user?.name` to trimmed lowercase strings.
  4. Filters assets matching `a.mailId === userEmail` or `a.userName === userName`, and filters transfers matching `t.toEmail === userEmail` or `t.toEmployeeName === userName`.
  5. Updates `myAssets` and `pendingTransfers` state.
  6. Catches errors and shows `toast.error('Could not load assigned assets: ' + err.message)`.
  7. Sets `loading` to `false` in `finally`.

##### Key Hook: Fetch Employee Assets `useEffect` — [L80-L82](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L80-L82)
- **Kind**: React `useEffect` Hook (inside `EmployeeSelfService`)
- **Parameters / Props**: Dependency array `[user]`
- **Returns / Output**: `undefined`
- **Detailed Behavior**: Calls `fetchMyAssets()` on initial mount and whenever `user` changes.

##### Inner Function: `handleAcknowledgeTransfer(transfer)` — [L85-L103](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L85-L103)
- **Kind**: Async Event Handler (inside `EmployeeSelfService`)
- **Parameters / Props**:
  - `transfer`: Transfer object containing `transferId` / `_id`, `toEmployeeName`, `assetTag`, and `assetSerial`
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `acknowledgingTransferId` to `transfer.transferId || transfer._id`.
  2. Calls `api.acknowledgeTransfer(transfer.transferId || transfer._id, { actorName, notes })` using `user?.name || transfer.toEmployeeName || 'Employee'` and the `en-GB` formatted current date.
  3. On success, displays `toast.success(...)` with title `'Transfer Completed'`, reloads via `fetchMyAssets()`, and invokes `onRefresh()` if provided.
  4. On error, displays `toast.error('Failed to acknowledge transfer: ' + err.message)`.
  5. Resets `acknowledgingTransferId` to `null` in `finally`.

##### Inner Function: `handleAcknowledge(asset)` — [L106-L118](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L106-L118)
- **Kind**: Async Event Handler (inside `EmployeeSelfService`)
- **Parameters / Props**:
  - `asset`: Asset object containing `_id` and `assetNo`
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `api.acknowledgeAssetReceipt(asset._id, { notes, actorName })` with `user?.name || 'Employee'` and the `en-GB` date string.
  2. On success, displays a success toast (`'Receipt Confirmed'`), calls `fetchMyAssets()`, and calls `onRefresh()` if provided.
  3. On failure, displays `toast.error('Failed to acknowledge: ' + err.message)`.

##### Inner Function: `handleSubmitIssue(e)` — [L121-L144](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/employee/EmployeeSelfService.jsx#L121-L144)
- **Kind**: Async Form Submit Event Handler (inside `EmployeeSelfService`)
- **Parameters / Props**:
  - `e`: React form submit event
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and returns early if `!selectedAssetForIssue || !issueDescription.trim()`.
  2. Sets `submittingIssue` to `true`.
  3. Calls `api.reportAssetIssue(selectedAssetForIssue._id, { issueDescription: issueDescription.trim(), issueCategory, priority: 'Medium', employeeName, reportedBy })`.
  4. On success, displays a success toast (`'Ticket Created'`), clears `selectedAssetForIssue` (`null`) and `issueDescription` (`''`), and reloads via `fetchMyAssets()`.
  5. On failure, displays `toast.error('Failed to submit ticket: ' + err.message)`.
  6. Resets `submittingIssue` to `false` in `finally`.

---

### `client/src/components/maintenance/MaintenanceDetailsModal.jsx`
[MaintenanceDetailsModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx) — Modal component for viewing and managing an existing maintenance ticket's full lifecycle, including equipment and custodian metadata, technical diagnosis, service pathway/outside repair Purchase Order (PO) details, QC results, activity audit history, and workflow transitions.

#### `MaintenanceDetailsModal({ isOpen, onClose, ticket, onUpdated })` — [L26-L1175](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L26-L1175)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `isOpen` (`boolean`): Controls whether the modal is rendered.
  - `onClose` (`Function`): Callback invoked when the overlay or close (`X`) button is clicked.
  - `ticket` (`object | null`): Maintenance ticket record containing status, priority, asset/custodian info, diagnosis fields, repair/PO fields, QC results, and `history` entries.
  - `onUpdated` (`Function`): Optional callback invoked with the updated ticket data after diagnosis, repair start, service/PO save, QC completion, or return disposition.
- **Returns / Output**: Returns `null` if `!isOpen || !ticket` (L49); otherwise renders a modal overlay containing the ticket header (`maintenanceId`, `MaintenanceStatusBadge`, priority badge, reported date), workflow action ribbon, equipment and custodian info cards, issue description, editable technical diagnosis section, editable Service & PO details card, QC & inspection summary card, chronological activity history list, and conditional `MaintenanceQCModal` and `MaintenanceReturnModal` child modals.
- **Detailed Behavior**:
  1. Initializes local state via `useState`: `showQCModal` (`false`), `showReturnModal` (`false`), `isDiagnosing` (`false`), `diagnosisData` (seeded from `ticket?.diagnosis`, `ticket?.rootCause`, `ticket?.recommendedAction`), `isEditingService` (`false`), `serviceData` (seeded from `ticket?.repairType`, `ticket?.isOutsideRepair`/`ticket?.repairType === 'Vendor Repair'`, `ticket?.vendor`/`ticket?.serviceVendor`, `ticket?.poNumber`, `ticket?.repairCost`/`ticket?.cost`, `ticket?.serviceNotes`), `poAttachment` (`ticket?.poAttachment || null`), `serviceError` (`null`), and `serviceSaving` (`false`).
  2. Guards rendering at L49 (`if (!isOpen || !ticket) return null;`).
  3. Renders workflow action buttons conditionally based on `ticket.status`:
     - `'Reported'`: "Start Diagnosis" button sets `isDiagnosing` to `true` (L225).
     - `'Reported'` or `'Under Diagnosis'`: "Send to Repair" button calls `handleStartRepair('Internal IT Repair')` (L241).
     - `'Reported'`, `'Under Diagnosis'`, `'In Repair'`, `'Awaiting Vendor'`, `'Awaiting Parts'`, or `'QC Pending'`: "Perform QC Inspection" button sets `showQCModal` to `true` (L262). (Note: L254-L256 has a redundant standalone array `.includes(...)` expression with no rendering attached before the actual conditional render at L257-L278.)
     - `'Ready'`: "Return / Complete Disposition" button sets `showReturnModal` to `true` (L283).
  4. Renders inline edit forms for Technical Diagnosis (L495-L555) and Service & PO Details (L675-L899) when `isDiagnosing` or `isEditingService` are enabled, including outside-repair PO file upload/preview/removal controls (`openAttachmentDocument(poAttachment)` at L804, `setPoAttachment(null)` at L813) and view-mode PO preview/quick-attach actions (L953-L1004).
  5. Renders `MaintenanceQCModal` when `showQCModal` is `true` (L1150-L1160) and `MaintenanceReturnModal` when `showReturnModal` is `true` (L1162-L1172), forwarding updates to `onUpdated`.

##### Inner Functions & Handlers of `MaintenanceDetailsModal`

##### `handleSaveDiagnosis()` — [L51-L59](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L51-L59)
- **Kind**: Async Event Handler (inner arrow function)
- **Parameters / Props**: None (reads `ticket._id` and `diagnosisData` from component scope)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**: Calls `api.diagnoseMaintenance(ticket._id, diagnosisData)` (L53). On success, closes diagnosis edit mode (`setIsDiagnosing(false)`) and invokes `onUpdated(res.data)` if `onUpdated` is provided. On error, displays a browser `alert('Failed to save diagnosis: ' + err.message)` (L57).

##### `handleStartRepair(type)` — [L61-L70](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L61-L70)
- **Kind**: Async Event Handler (inner arrow function)
- **Parameters / Props**:
  - `type` (`string`): Repair pathway string (e.g., `'Internal IT Repair'`).
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**: Calls `api.startRepairMaintenance(ticket._id, { repairType: type || ticket.repairType || 'Internal IT Repair' })` (L63-L65). On success, calls `onUpdated(res.data)` if `onUpdated` is provided. On failure, displays `alert('Failed to start repair: ' + err.message)` (L68).

##### `handlePoFileUpload(e)` — [L72-L91](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L72-L91)
- **Kind**: Event Handler (inner arrow function for `<input type="file">` `onChange`)
- **Parameters / Props**:
  - `e` (`React.ChangeEvent<HTMLInputElement>`): File input change event.
- **Returns / Output**: `void`
- **Detailed Behavior**:
  1. Extracts `const file = e.target.files[0]` and returns early if none is selected (L73-L74).
  2. Validates file size (`<= 15 * 1024 * 1024` bytes / 15MB); if exceeded, sets `serviceError` to `'PO document must be smaller than 15MB'` and returns (L75-L78).
  3. Instantiates a `FileReader`, attaches an `onload` callback (L80-L89) that sets `poAttachment` to `{ fileName: file.name, fileUrl: ev.target.result, fileType: 'Purchase Order', fileSize: file.size, uploadedAt: new Date() }` and clears `serviceError` (`null`), then reads the file as a Base64 data URL via `reader.readAsDataURL(file)` (L90).

##### `handleSaveService()` — [L93-L136](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L93-L136)
- **Kind**: Async Event Handler (inner arrow function)
- **Parameters / Props**: None (reads `ticket._id`, `serviceData`, and `poAttachment` from component scope)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `serviceSaving` to `true` and clears `serviceError` (`null`) (L94-L95).
  2. Evaluates `isOutside = serviceData.isOutsideRepair || serviceData.repairType === 'Vendor Repair'` (L97). When `isOutside` is `true`, validates that:
     - `serviceData.vendor.trim()` is non-empty (else sets error `'Please specify the Service Vendor for outside repair.'`, resets `serviceSaving` to `false`, returns).
     - `serviceData.poNumber.trim()` is non-empty (else sets error `'PO Number is required for outside repair.'`, resets `serviceSaving`, returns).
     - `poAttachment && poAttachment.fileUrl` exists (else sets error `'Outside repair ke liye Purchase Order (PO) document attach karna zaroori hai.'`, resets `serviceSaving`, returns).
  3. Constructs `payload` with `repairType`, `isOutsideRepair: isOutside`, `vendor` and `serviceVendor` (trimmed vendor if `isOutside`, else `''`), `poNumber` (trimmed if `isOutside`, else `''`), `poAttachment` (`poAttachment` if `isOutside`, else `null`), `repairCost: parseFloat(serviceData.repairCost) || 0`, and `serviceNotes` (L117-L126).
  4. Calls `api.updateMaintenance(ticket._id, payload)` (L128); on success exits edit mode (`setIsEditingService(false)`) and invokes `onUpdated(res.data)`. On catch, sets `serviceError` to `err.message || 'Failed to save service and PO details'` (L132). Always sets `serviceSaving` to `false` in `finally` (L134).

##### Notable Inline JSX Callbacks in `MaintenanceDetailsModal`
- **Modal overlay/content propagation**: `onClick={onClose}` on overlay (L140) and `onClick={(e) => e.stopPropagation()}` on `.modal-content` (L143).
- **"Edit Service & PO" initializer** ([L643-L655](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L643-L655)): Syncs `serviceData` and `poAttachment` from `ticket`, clears `serviceError`, and sets `isEditingService(true)`.
- **Repair pathway `onChange`** ([L699-L706](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L699-L706)): Updates `serviceData.repairType` and automatically sets `isOutsideRepair: true` if `'Vendor Repair'` is chosen.
- **"+ Attach PO Now" initializer** ([L978-L989](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceDetailsModal.jsx#L978-L989)): Pre-populates `serviceData` with `repairType: ticket.repairType || 'Vendor Repair'` and `isOutsideRepair: true`, clears `poAttachment`, and opens service edit mode.
- **Child modal callbacks**: `MaintenanceQCModal` `onClose`/`onSuccess` (L1154-L1158) and `MaintenanceReturnModal` `onClose`/`onSuccess` (L1166-L1170), where `MaintenanceReturnModal`'s `onSuccess` passes `updated.maintenance || updated` to `onUpdated`.

---

### `client/src/components/maintenance/MaintenanceForm.jsx`
[MaintenanceForm.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx) — Modal form component for creating a new maintenance ticket, supporting searchable selection of eligible assets, issue classification, repair pathway/vendor configuration, mandatory Purchase Order (PO) number and document upload for outside repairs, and submission to the maintenance API.

#### `MaintenanceForm({ isOpen, onClose, onSuccess, initialAsset = null })` — [L19-L740](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L19-L740)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `isOpen` (`boolean`): Controls visibility of the modal.
  - `onClose` (`Function`): Callback invoked when cancelling, closing the modal, or after successful submission.
  - `onSuccess` (`Function`): Optional callback invoked with the newly created maintenance record (`res.data`).
  - `initialAsset` (`object | null`, default `null`): Optional pre-selected asset object; when provided, hides the "Change" asset button.
- **Returns / Output**: Returns `null` if `!isOpen` (L148); otherwise renders a modal overlay containing the header, validation error banner, target equipment selector/search list, issue category and priority dropdowns, symptoms textarea, repair pathway and vendor datalist input, outside-repair toggle, conditional PO number and file upload section, reporter and target completion date inputs, and Cancel / Initiate Maintenance footer buttons.
- **Detailed Behavior**:
  1. Initializes state with `useState`: `loading` (`false`), `error` (`null`), `assets` (`[]`), `searchAsset` (`''`), `selectedAsset` (`initialAsset`), `vendors` (`[]`), `formData` (defaults: `issueCategory: 'Hardware'`, `priority: 'Medium'`, `reportedBy: 'IT Staff'`, `repairType: 'Internal IT Repair'`, `isOutsideRepair: false`, `warrantyStatus: 'In Warranty'`, empty strings for `issueDescription`, `vendor`, `poNumber`, `expectedReturnDate`), and `poAttachment` (`null`).
  2. Synchronizes modal opening state via `useEffect` (L42-L51): whenever `isOpen` or `initialAsset` changes and `isOpen` is `true`, calls `loadInitialData()`, sets `selectedAsset` if `initialAsset` is provided, and resets `poAttachment` and `error` to `null`.
  3. Computes derived boolean `isOutside = formData.isOutsideRepair || formData.repairType === 'Vendor Repair'` (L87).
  4. Returns `null` when `!isOpen` (L148).
  5. Computes `filteredAssets` (L150-L161) by excluding assets whose `status` is `'Under Maintenance'`, `'Retired'`, or `'Disposed'`, and case-insensitively matching `searchAsset` against `assetNo`, `sr`, `make`, `model`, or `userName`, rendering at most the first 15 matches (`filteredAssets.slice(0, 15)` at L364).
  6. Conditionally renders the Outside Repair PO section when `isOutside` is `true` (L537-L675), allowing PO number entry, PO document upload (`handlePoFileUpload`), preview via `openAttachmentDocument(poAttachment)` (L626), and removal via `setPoAttachment(null)` (L635).

##### Inner Functions, Hooks & Handlers of `MaintenanceForm`

##### `useEffect` (Modal initialization) — [L42-L51](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L42-L51)
- **Kind**: React Lifecycle Hook (`useEffect`)
- **Parameters / Props**: Dependency array `[isOpen, initialAsset]`
- **Returns / Output**: `void`
- **Detailed Behavior**: When `isOpen` becomes `true`, invokes `loadInitialData()`, sets `selectedAsset` to `initialAsset` if truthy, and resets `poAttachment` and `error` to `null`.

##### `loadInitialData()` — [L53-L64](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L53-L64)
- **Kind**: Async Helper Function (inner arrow function)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**: Concurrently fetches assets (`api.getAssets ? api.getAssets() : []`) and vendors (`api.getVendors ? api.getVendors() : []`) via `Promise.all` (L55-L58). Normalizes each response (handling either raw arrays or `{ data: [...] }` objects) into `assets` and `vendors` state. Logs errors via `console.error` on failure (L62).

##### `handlePoFileUpload(e)` — [L66-L85](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L66-L85)
- **Kind**: Event Handler (inner arrow function for `<input type="file">` `onChange`)
- **Parameters / Props**:
  - `e` (`React.ChangeEvent<HTMLInputElement>`): File input change event.
- **Returns / Output**: `void`
- **Detailed Behavior**:
  1. Retrieves `const file = e.target.files[0]` and returns if absent (L67-L68).
  2. Rejects files larger than `15 * 1024 * 1024` bytes (15MB) by setting `error` to `'PO document must be smaller than 15MB'` and returning (L69-L72).
  3. Uses `FileReader` (`onload` callback at L74-L83, `reader.readAsDataURL(file)` at L84) to store `{ fileName: file.name, fileUrl: ev.target.result, fileType: 'Purchase Order', fileSize: file.size, uploadedAt: new Date() }` in `poAttachment` and clear `error`.

##### `handleSubmit(e)` — [L89-L146](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L89-L146)
- **Kind**: Async Form Submit Event Handler (inner arrow function)
- **Parameters / Props**:
  - `e` (`React.FormEvent<HTMLFormElement>`): Form submit event.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Prevents default form submission (`e.preventDefault()`) (L90).
  2. Validates required fields:
     - `selectedAsset` must be selected (else sets error `'Please select an asset to log maintenance for.'`, returns).
     - `formData.issueDescription.trim()` must be non-empty (else sets error `'Please provide a detailed issue description.'`, returns).
     - If `isOutside` is `true`, validates `formData.vendor.trim()`, `formData.poNumber.trim()`, and `poAttachment?.fileUrl` (setting specific error messages and returning if any is missing) (L100-L113).
  3. Sets `loading` to `true` and clears `error` (`null`) (L115-L116).
  4. Builds `payload` with `assetId: selectedAsset._id`, issue/repair fields, `isOutsideRepair: isOutside`, `vendor`/`serviceVendor` (trimmed), `poNumber` and `poAttachment` (included only when `isOutside` is `true`, otherwise `''` and `null`), `warrantyStatus`, `expectedReturnDate` (`undefined` when empty), `employeeName` (`''` if `selectedAsset.userName === 'Unassigned'`), `empCode`, and `department` (L119-L136).
  5. Calls `api.createMaintenance(payload)` (L138); on success calls `onSuccess(res.data)` (if provided) and `onClose()`. On error sets `error` to `err.message || 'Failed to submit maintenance request'` (L142). Always resets `loading` to `false` in `finally` (L144).

##### Notable Inline JSX Callbacks in `MaintenanceForm`
- **`filteredAssets` filter callback** ([L150-L161](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L150-L161)): Filters `assets` by excluding `'Under Maintenance'`, `'Retired'`, and `'Disposed'` statuses and matching `searchAsset` against `assetNo`, `sr`, `make`, `model`, or `userName`.
- **Asset row selection & hover handlers** ([L367, L377-L378](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L367-L378)): Clicking a result row calls `setSelectedAsset(a)`; `onMouseEnter`/`onMouseLeave` toggle background color.
- **Repair pathway `onChange`** ([L464-L471](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L464-L471)): Updates `formData.repairType` and forces `isOutsideRepair: true` when `'Vendor Repair'` is selected.
- **Outside repair toggle handlers** ([L515, L521, L523](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceForm.jsx#L515-L523)): Container `onClick` toggles `isOutsideRepair` via `!isOutside`, while checkbox `onChange` sets it to `e.target.checked` with `e.stopPropagation()` on `onClick` to avoid double-toggling.

---

### `client/src/components/maintenance/MaintenanceQCModal.jsx`

[MaintenanceQCModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceQCModal.jsx) renders a modal dialog for performing Quality Control (QC) inspection on a maintenance ticket, allowing an inspector to record a Pass/Fail decision, checklist notes, and inspector name via the maintenance QC API.

#### `MaintenanceQCModal({ isOpen, onClose, ticket, onSuccess })` — [L5-L250](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceQCModal.jsx#L5-L250)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `isOpen` (`boolean`): Controls whether the modal is visible.
  - `onClose` (`Function`): Callback invoked to close the modal.
  - `ticket` (`Object | null`): Maintenance ticket record being inspected (uses `_id`, `maintenanceId`, `assetMake`, `assetModel`, `assetTag`, `assetSerial`, `issueDescription`).
  - `onSuccess` (`Function`, optional): Callback invoked with `res.data` after the QC submission succeeds.
- **Returns / Output**: Returns `null` when `!isOpen || !ticket`; otherwise renders the QC inspection modal overlay and form JSX.
- **Detailed Behavior**:
  1. Initializes local state via `useState`: `loading` (`false`), `error` (`null`), `qcResult` (`'Passed'`), `qcNotes` (`''`), and `qcBy` (`'QC Engineer'`).
  2. Guards rendering on line 12 by returning `null` if `!isOpen || !ticket`.
  3. Renders a backdrop overlay (`onClick={onClose}`) and modal container (`onClick={(e) => e.stopPropagation()}` to prevent backdrop clicks from bubbling).
  4. Displays a header with a `ShieldCheck` icon, title, subtitle, and close button (`onClick={onClose}`).
  5. Inside the `<form onSubmit={handleSubmit}>`:
     - Conditionally renders an error banner when `error` is truthy.
     - Displays a ticket summary card showing `ticket.maintenanceId`, equipment make/model/tag or serial, and `ticket.issueDescription`.
     - Provides two toggle buttons to set `qcResult` to `'Passed'` (`onClick={() => setQcResult('Passed')}`) or `'Failed'` (`onClick={() => setQcResult('Failed')}`), accompanied by explanatory text indicating whether the asset moves to `"Ready for Return"` or reverts to `"In Repair"`.
     - Renders a `<textarea>` bound to `qcNotes` (`onChange={(e) => setQcNotes(e.target.value)}`) and a text `<input>` bound to `qcBy` (`onChange={(e) => setQcBy(e.target.value)}`).
     - Renders footer buttons for Cancel (`onClick={onClose}`) and Submit (`disabled={loading}`, showing `'Submitting...'` or `'Record QC Result'`).

##### Inner Function: `handleSubmit(e)` — [L14-L32](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceQCModal.jsx#L14-L32)
- **Kind**: Async Event Handler (`onSubmit`, inner function of `MaintenanceQCModal`)
- **Parameters / Props**: `e` (`React.FormEvent`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`, sets `loading` to `true`, and clears `error` (`null`).
  2. Calls `api.qcMaintenance(ticket._id, { qcResult, qcNotes, qcBy })`.
  3. If `onSuccess` is provided, invokes `onSuccess(res.data)`.
  4. Calls `onClose()` to close the modal.
  5. On failure, catches `err` and sets `error` to `err.message || 'Failed to submit QC evaluation'`.
  6. Resets `loading` to `false` in the `finally` block.

---

### `client/src/components/maintenance/MaintenanceRegister.jsx`

[MaintenanceRegister.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx) implements the main Maintenance & Repair Register page, managing ticket fetching, filtering/searching, KPI summary counters, tabular ticket display, PO document previews, and modal workflows for creation, details, QC, and asset return.

#### `MaintenanceRegister()` — [L28-L919](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L28-L919)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**: None
- **Returns / Output**: JSX rendering the Maintenance & Repair Register page (`div.page-container`), KPI cards, filter/search controls, tickets table, and conditional modals.
- **Detailed Behavior**:
  1. Initializes state via `useState`:
     - Data & request state: `tickets` (`[]`), `loading` (`true`), `error` (`null`).
     - Filter/query state: `search` (`''`), `statusFilter` (`'Active'`), `priorityFilter` (`'All'`), `categoryFilter` (`'All'`).
     - Modal & selection state: `showCreateModal` (`false`), `selectedTicket` (`null`), `showDetailsModal` (`false`), `showQCModal` (`false`), `showReturnModal` (`false`).
  2. Registers a `useEffect` hook ([L43-L45](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L43-L45)) that invokes `loadTickets()` whenever `statusFilter`, `priorityFilter`, or `categoryFilter` changes (and on initial mount).
  3. Computes four derived KPI counts from `tickets` ([L70-L80](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L70-L80)):
     - `totalInMaintenance`: tickets whose `status` is not in `['Returned', 'Cancelled', 'Resolved', 'Closed']`.
     - `inRepairCount`: tickets with `status` in `['In Repair', 'Under Diagnosis']`.
     - `awaitingCount`: tickets with `status` in `['Awaiting Vendor', 'Awaiting Parts']`.
     - `readyCount`: tickets with `status === 'Ready'`.
  4. Renders the page header with a Refresh button (`onClick={loadTickets}`) and "Log Maintenance Request" button (`onClick={() => setShowCreateModal(true)}`), followed by the 4 KPI cards.
  5. Renders filter controls:
     - Seven status tabs (`Active`, `Reported`, `In Repair`, `QC Pending`, `Ready`, `Returned`, `All`) with `onClick={() => setStatusFilter(tab.id)}`.
     - Search `<form onSubmit={handleSearch}>` with controlled input (`onChange={(e) => setSearch(e.target.value)}`) and a conditional clear button (`onClick={() => setSearch('')}`).
     - Priority `<select>` (`onChange={(e) => setPriorityFilter(e.target.value)}`) and Issue Category `<select>` (`onChange={(e) => setCategoryFilter(e.target.value)}`).
  6. Renders loading, error, empty-state, or data-table views:
     - Each `<tr>` has an `onClick` handler ([L648-L651](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L648-L651)) that selects `t` and opens `MaintenanceDetailsModal`, plus `onMouseEnter` / `onMouseLeave` hover background handlers ([L657-L658](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L657-L658)).
     - In the Vendor / Cost column, if `t.poAttachment?.fileUrl` is present, renders a "PO File" button whose `onClick` ([L766-L769](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L766-L769)) calls `e.stopPropagation()` and `openAttachmentDocument(t.poAttachment)`.
     - The Actions `<td>` stops click propagation (`onClick={(e) => e.stopPropagation()}` at [L804](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L804)) and renders:
       - QC action button (when `t.status` is in `['Reported', 'Under Diagnosis', 'In Repair', 'Awaiting Vendor', 'Awaiting Parts', 'QC Pending']`) setting `selectedTicket(t)` and `showQCModal(true)` ([L809-L812](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L809-L812)).
       - Return action button (when `t.status === 'Ready'`) setting `selectedTicket(t)` and `showReturnModal(true)` ([L828-L831](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L828-L831)).
       - View Details button setting `selectedTicket(t)` and `showDetailsModal(true)` ([L846-L849](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L846-L849)).
  7. Conditionally mounts `MaintenanceForm` ([L871-L880](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L871-L880)), `MaintenanceDetailsModal` ([L882-L892](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L882-L892)), `MaintenanceQCModal` ([L894-L904](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L894-L904)), and `MaintenanceReturnModal` ([L906-L916](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L906-L916)), each closing the modal on cancel/success and calling `loadTickets()` on `onSuccess` / `onUpdated`.

##### Inner Hook: `useEffect` — [L43-L45](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L43-L45)
- **Kind**: React Effect Hook (inside `MaintenanceRegister`)
- **Parameters / Props**: Dependency array `[statusFilter, priorityFilter, categoryFilter]`
- **Returns / Output**: `undefined`
- **Detailed Behavior**: Triggers `loadTickets()` on mount and whenever `statusFilter`, `priorityFilter`, or `categoryFilter` changes.

##### Inner Function: `loadTickets()` — [L47-L63](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L47-L63)
- **Kind**: Async Helper Function (inner function of `MaintenanceRegister`)
- **Parameters / Props**: None (reads `statusFilter`, `priorityFilter`, `categoryFilter`, and `search` from component state)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true` and resets `error` to `null`.
  2. Calls `api.getMaintenance({ status: statusFilter, priority: priorityFilter, issueCategory: categoryFilter, search })`.
  3. Stores the fetched list in `tickets` via `setTickets(Array.isArray(data) ? data : (data.data || []))`.
  4. On error, sets `error` to `err.message || 'Failed to load maintenance records'`.
  5. Sets `loading` to `false` in the `finally` block.

##### Inner Function: `handleSearch(e)` — [L65-L68](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceRegister.jsx#L65-L68)
- **Kind**: Event Handler (`onSubmit`, inner function of `MaintenanceRegister`)
- **Parameters / Props**: `e` (`React.FormEvent`)
- **Returns / Output**: `void`
- **Detailed Behavior**: Calls `e.preventDefault()` to prevent page reload and calls `loadTickets()` to fetch tickets matching the current `search` query and active filters.

---

### `client/src/components/maintenance/MaintenanceReturnModal.jsx`

[MaintenanceReturnModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceReturnModal.jsx) renders a modal dialog for completing a maintenance ticket and selecting the asset's final disposition (`Return to Employee`, `Return to Stock`, or `Retire`), while enforcing mandatory vendor, Purchase Order (PO) number, and PO document attachment validation for outside repairs.

#### `MaintenanceReturnModal({ isOpen, onClose, ticket, onSuccess })` — [L18-L610](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceReturnModal.jsx#L18-L610)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `isOpen` (`boolean`): Controls whether the modal is displayed.
  - `onClose` (`Function`): Callback invoked to close the modal.
  - `ticket` (`Object | null`): Maintenance ticket being completed (uses `_id`, `assetMake`, `assetModel`, `assetTag`, `assetSerial`, `employeeName`, `qcResult`, `serviceNotes`, `repairCost`, `isOutsideRepair`, `repairType`, `vendor`, `serviceVendor`, `poNumber`, `poAttachment`).
  - `onSuccess` (`Function`, optional): Callback invoked with `res.data` after successful completion.
- **Returns / Output**: Returns `null` when `!isOpen || !ticket`; otherwise renders the maintenance return and disposition modal JSX.
- **Detailed Behavior**:
  1. Initializes local state via `useState`:
     - `loading` (`false`), `error` (`null`).
     - `disposition`: defaults to `'Return to Employee'` if `ticket?.employeeName` is truthy, otherwise `'Return to Stock'`.
     - `serviceNotes` (`ticket?.serviceNotes || ''`), `repairCost` (`ticket?.repairCost || 0`).
     - `initialIsOutside` computed as `Boolean(ticket?.isOutsideRepair || ticket?.repairType === 'Vendor Repair' || ticket?.vendor)`.
     - `isOutsideRepair` (`initialIsOutside`), `vendor` (`ticket?.vendor || ticket?.serviceVendor || ''`), `poNumber` (`ticket?.poNumber || ''`), `poAttachment` (`ticket?.poAttachment || null`).
  2. Returns `null` early at line 35 if `!isOpen || !ticket`.
  3. Renders the modal overlay (`onClick={onClose}`) and content container (`onClick={(e) => e.stopPropagation()}`), header with close button, and `<form onSubmit={handleSubmit}>`.
  4. Displays any `error` alert and an equipment recap card showing equipment details, original custodian (or `'Unassigned (Central Stock)'`), and QC evaluation (`ticket.qcResult || 'Passed & Ready'`).
  5. Renders Final Disposition options (`'Return to Employee'` shown only when `ticket.employeeName` exists, `'Return to Stock'`, and `'Retire'`) via clickable cards and radio inputs updating `disposition`.
  6. Renders Repair Source & Service Type radio cards toggling `isOutsideRepair` between `false` (`Internal IT Repair`) and `true` (`Outside / Vendor Repair`).
  7. When `isOutsideRepair` is `true`, renders required inputs for `vendor`, `poNumber`, and PO document upload/management:
     - When `poAttachment` exists: shows filename, KB size, preview button (`onClick={() => openAttachmentDocument(poAttachment)}`), replace `<input type="file" onChange={handlePoFileUpload}>`, and remove button (`onClick={() => setPoAttachment(null)}`).
     - When `poAttachment` is null: renders a dashed upload dropzone label with `<input type="file" accept=".pdf,image/*" onChange={handlePoFileUpload}>`.
  8. Renders inputs for `repairCost` (`type="number"`, `min="0"`) and `serviceNotes` (`type="text"`), plus footer Cancel (`onClick={onClose}`) and Submit (`disabled={loading}`) buttons.

##### Inner Function: `handlePoFileUpload(e)` — [L37-L56](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceReturnModal.jsx#L37-L56)
- **Kind**: Event Handler (`onChange` file input handler, inner function of `MaintenanceReturnModal`)
- **Parameters / Props**: `e` (`React.ChangeEvent<HTMLInputElement>`)
- **Returns / Output**: `void`
- **Detailed Behavior**:
  1. Extracts `const file = e.target.files[0]` and returns immediately if no file was chosen.
  2. Checks `file.size > 15 * 1024 * 1024` (15 MB); if exceeded, sets `error` to `'PO document must be smaller than 15MB'` and returns.
  3. Instantiates a `FileReader`, attaches an `onload` callback (`ev`) that populates `poAttachment` with `{ fileName: file.name, fileUrl: ev.target.result, fileType: 'Purchase Order', fileSize: file.size, uploadedAt: new Date() }` and clears `error` (`null`), then calls `reader.readAsDataURL(file)`.

##### Inner Function: `handleSubmit(e)` — [L58-L97](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceReturnModal.jsx#L58-L97)
- **Kind**: Async Event Handler (`onSubmit`, inner function of `MaintenanceReturnModal`)
- **Parameters / Props**: `e` (`React.FormEvent`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. When `isOutsideRepair` is `true`, validates:
     - `vendor.trim()` is non-empty; otherwise sets `error` (`'Please enter the Outside Service Vendor / Partner name.'`) and returns.
     - `poNumber.trim()` is non-empty; otherwise sets `error` (`'Purchase Order (PO) Number is required for outside repairs.'`) and returns.
     - `poAttachment && poAttachment.fileUrl` is present; otherwise sets `error` (`'Outside repair ke liye Purchase Order (PO) copy attach karna anivarya hai. Please upload the PO document.'`) and returns.
  3. Sets `loading` to `true` and clears `error` (`null`).
  4. Calls `api.completeMaintenance(ticket._id, payload)` with `finalDisposition: disposition`, `serviceNotes`, `repairCost: Number(repairCost) || 0`, `isOutsideRepair`, trimmed `vendor`/`serviceVendor`/`poNumber` (or `''` when internal), `poAttachment` (or `null` when internal), and `actorName: 'IT Admin'`.
  5. Calls `onSuccess(res.data)` if `onSuccess` is defined, then calls `onClose()`.
  6. Catches any thrown error and sets `error` to `err.message || 'Failed to complete maintenance return'`.
  7. Resets `loading` to `false` in `finally`.

---

### `client/src/components/maintenance/MaintenanceStatusBadge.jsx`

[MaintenanceStatusBadge.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceStatusBadge.jsx) defines the status-to-style configuration map (`STATUS_CONFIG`) and exports a pill badge component that displays maintenance ticket statuses with color-coded styling and optional pulse indicators.

#### `MaintenanceStatusBadge({ status, size = 'md' })` — [L81-L120](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/maintenance/MaintenanceStatusBadge.jsx#L81-L120)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `status` (`string`): Maintenance ticket status key looked up in `STATUS_CONFIG` (supports `'Reported'`, `'Under Diagnosis'`, `'In Repair'`, `'Awaiting Vendor'`, `'Awaiting Parts'`, `'QC Pending'`, `'Ready'`, `'Returned'`, `'Cancelled'`, `'Open'`, `'In Progress'`, `'Resolved'`).
  - `size` (`'sm' | 'md'`, default `'md'`): Controls badge padding, font size, gap, and dot dimensions.
- **Returns / Output**: JSX `<span>` pill badge containing a colored circular indicator dot and status label text.
- **Detailed Behavior**:
  1. Looks up `STATUS_CONFIG[status]`; if `status` is unrecognized or missing, falls back to `{ color: 'var(--text-muted)', bg: 'rgba(100, 116, 139, 0.12)', border: 'var(--border-default)', label: status || 'Unknown' }`.
  2. Derives `isSmall = size === 'sm'` to switch spacing, font size (`0.72rem` vs `0.78rem`), and dot diameter (`5px` vs `6px`).
  3. Renders an inline-flex pill `<span>` styled with `conf.bg`, `conf.color`, and `conf.border`, containing an inner circular dot `<span>` (with a glowing `boxShadow` when `conf.pulse` is `true`, as on `'In Repair'`, `'QC Pending'`, and `'In Progress'`) followed by `conf.label`.

---

### `client/src/components/transfers/TransferDetailsModal.jsx`

[TransferDetailsModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx)

Displays a detailed modal view for an asset custody transfer record, including custodian transition cards, asset snapshot, transfer metadata, audit history, workflow action prompts (`Approve`, `Handover`, `Acknowledge`, `Cancel`), and printable handover document access.

#### `TransferDetailsModal({ transfer, onClose, onUpdate })` — [L26-L543](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L26-L543)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**:
  - `transfer` (`Object`): The transfer record to display and manage.
  - `onClose` (`Function`): Callback invoked when closing the modal.
  - `onUpdate` (`Function`, optional): Callback invoked with updated transfer or asset data after a workflow transition succeeds.
- **Returns / Output**: JSX rendering the modal overlay (`zIndex: 90`) containing the transfer header, custodian cards, asset details, parameters grid, remarks/notes, inline workflow action prompt, activity timeline, action footer, and conditionally mounted `TransferHandoverDocument`.
- **Detailed Behavior**:
  1. Reads `user` from `useAuth()` and `toast` from `useToast()`.
  2. Initializes local component state: `currentTransfer` (seeded from `transfer`), `loadingAction` (`false`), `showHandoverDoc` (`false`), `actionNotes` (`''`), and `showActionPrompt` (`null`, supporting `'approve' | 'handover' | 'acknowledge' | 'cancel'`).
  3. Formats `currentTransfer?.transferDate` into `en-GB` (`DD MMM YYYY`) format as `formattedDate`, defaulting to `'N/A'`.
  4. Renders the modal header with `currentTransfer.transferId`, `TransferStatusBadge`, `Handover Sheet` button (`setShowHandoverDoc(true)`), and close button (`onClose`).
  5. Renders the body with:
     - **From Custodian** / **To Custodian** cards displaying employee names, codes (`NO-CODE` fallback), departments, and locations (`Vitromed` fallback).
     - **Asset Snapshot Card** displaying make, model, category (`Computing` fallback), asset tag (`AST-N/A` fallback), and serial number (`N/A` fallback).
     - **Transfer Parameters Grid** showing `assetCondition`, `accessoriesTransferred` (`Yes`/`No`), `approvedBy`, and `acknowledgedBy`.
     - **Remarks & Notes** conditionally rendered when `accessoryNotes` or `remarks` is present.
     - **Action Dialog Prompt** conditionally rendered when `showActionPrompt` is non-null, providing a `textarea` bound to `actionNotes` and action confirmation buttons wired to `handleApprove`, `handleHandover`, `handleAcknowledge`, or `handleCancel`.
     - **Timeline Audit Trail** mapping `currentTransfer.history || []` to timestamped entries (`en-GB` locale string) showing `h.action`, `h.details`, and `h.performedBy`.
  6. Renders the footer with status-gated workflow triggers:
     - `Cancel Transfer` when `status` is neither `'Completed'` nor `'Cancelled'`.
     - `Approve Transfer` when `status === 'Pending'`.
     - `Confirm Physical Handover` when `status === 'Approved'` or `'Handover Pending'`.
     - `Acknowledge Receipt & Complete` when `status === 'Acknowledgement Pending'`.
  7. When `showHandoverDoc` is `true`, renders `<TransferHandoverDocument />` passing `currentTransfer`, a mapped `asset` object (`assetNo`, `make`, `model`, `sr`, `deviceType`), and `onClose={() => setShowHandoverDoc(false)}`.
  8. Inline UI callbacks include modal click propagation stopping (`(e) => e.stopPropagation()` at [L129](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L129)), `setShowHandoverDoc(true)` ([L165](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L165)), `setActionNotes(e.target.value)` ([L371](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L371)), prompt state setters ([L383](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L383), [L480](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L480), [L493](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L493), [L503](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L503), [L513](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L513)), and handover doc close handler ([L538](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L538)).

##### Inner Functions of `TransferDetailsModal`

###### `handleApprove()` — [L45-L62](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L45-L62)
- **Kind**: Async Event Handler (inner function of `TransferDetailsModal`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loadingAction` to `true`.
  2. Calls `api.approveTransfer(currentTransfer.transferId || currentTransfer._id, { actorName: user?.name || 'IT Admin', notes: actionNotes })`.
  3. On success, displays `toast.success('Transfer approved successfully!', 'Approved')`, updates `currentTransfer` to `res.data`, resets `showActionPrompt` to `null` and `actionNotes` to `''`, and invokes `onUpdate(res.data)` if provided.
  4. On error, displays `toast.error(err.message, 'Approval Failed')`.
  5. In `finally`, resets `loadingAction` to `false`.

###### `handleHandover()` — [L65-L82](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L65-L82)
- **Kind**: Async Event Handler (inner function of `TransferDetailsModal`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loadingAction` to `true`.
  2. Calls `api.handoverTransfer(currentTransfer.transferId || currentTransfer._id, { actorName: user?.name || 'IT Admin', notes: actionNotes })`.
  3. On success, displays `toast.success('Physical handover recorded. Awaiting employee acknowledgement.', 'Handover Dispatched')`, updates `currentTransfer` to `res.data`, clears `showActionPrompt` and `actionNotes`, and calls `onUpdate(res.data)` if provided.
  4. On error, displays `toast.error(err.message, 'Handover Failed')`.
  5. In `finally`, resets `loadingAction` to `false`.

###### `handleAcknowledge()` — [L85-L102](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L85-L102)
- **Kind**: Async Event Handler (inner function of `TransferDetailsModal`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loadingAction` to `true`.
  2. Calls `api.acknowledgeTransfer(currentTransfer.transferId || currentTransfer._id, { actorName: user?.name || currentTransfer.toEmployeeName || 'Employee', notes: actionNotes || 'Transfer acknowledged and custody accepted' })`.
  3. On success, displays `toast.success('Transfer completed! Asset custody updated.', 'Custody Transferred')`, sets `currentTransfer` to `res?.data?.transfer || res.data`, resets `showActionPrompt` and `actionNotes`, and calls `onUpdate(res?.data?.asset || res.data)` if provided.
  4. On error, displays `toast.error(err.message, 'Acknowledgement Failed')`.
  5. In `finally`, resets `loadingAction` to `false`.

###### `handleCancel()` — [L105-L122](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferDetailsModal.jsx#L105-L122)
- **Kind**: Async Event Handler (inner function of `TransferDetailsModal`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loadingAction` to `true`.
  2. Calls `api.cancelTransfer(currentTransfer.transferId || currentTransfer._id, { actorName: user?.name || 'IT Admin', cancellationReason: actionNotes || 'Cancelled by IT Administrator' })`.
  3. On success, displays `toast.success('Transfer request cancelled. Asset remains with original custodian.', 'Transfer Cancelled')`, updates `currentTransfer` to `res.data`, clears `showActionPrompt` and `actionNotes`, and calls `onUpdate(res.data)` if provided.
  4. On error, displays `toast.error(err.message, 'Cancellation Failed')`.
  5. In `finally`, resets `loadingAction` to `false`.

---

### `client/src/components/transfers/TransferForm.jsx`

[TransferForm.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx)

Provides a two-step modal wizard for initiating an asset custody transfer: Step 1 collects the assigned asset, destination employee, transfer metadata, condition, accessories, and remarks, while Step 2 delegates confirmation to `TransferReview` before submitting via `api.createTransfer`.

#### `TransferForm({ initialAsset = null, assets = [], employees = [], departments = [], locations = [], onClose, onSuccess })` — [L20-L405](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L20-L405)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**:
  - `initialAsset` (`Object | null`, default `null`): Preselected asset to transfer; hides the asset dropdown when provided.
  - `assets` (`Array<Object>`, default `[]`): Master asset list used to populate assigned assets and pass to `EmployeeSelector`.
  - `employees` (`Array<Object>`, default `[]`): Employee list used to select the destination custodian.
  - `departments` (`Array`, default `[]`): Passed as prop (unused inside component body).
  - `locations` (`Array`, default `[]`): Passed as prop (unused inside component body).
  - `onClose` (`Function`): Callback invoked to close the modal.
  - `onSuccess` (`Function`, optional): Callback invoked with `res.data` after transfer creation succeeds.
- **Returns / Output**: JSX rendering a modal dialog (`zIndex: 100`) displaying either the Step 1 initiation form or the Step 2 `<TransferReview />` confirmation view.
- **Detailed Behavior**:
  1. Reads `user` from `useAuth()` and `toast` from `useToast()`.
  2. Manages wizard and form state: `step` (`1` or `2`), `loading` (`false`), `selectedAssetId` (`initialAsset?._id || ''`), `selectedDestinationEmployee` (`null`), `transferDate` (today's `YYYY-MM-DD`), `reason` (`'Employee Transfer'`, chosen from `REASON_OPTIONS`), `destinationLocation` (`''`), `assetCondition` (`selectedAsset?.workingCondition || 'Good'`), `accessoriesTransferred` (`true`), `accessoryNotes` (`selectedAsset?.accessories || ''`), and `remarks` (`''`).
  3. Uses three `useMemo` hooks for derived data (documented below).
  4. In Step 1 (`step === 1`), renders a `<form onSubmit={handleNextStep}>` containing:
     - Either a read-only asset summary card (if `initialAsset` is provided) or a `<select>` over `assignedAssetsList` bound to `selectedAssetId`.
     - A read-only Current Custodian card when `selectedAsset` is resolved.
     - `<EmployeeSelector />` receiving `eligibleEmployees`, `assets`, `selectedDestinationEmployee`, `onSelectEmployee`, and `onClearEmployee`.
     - Inputs for `transferDate`, `reason` (`REASON_OPTIONS`), `destinationLocation`, `assetCondition` (`Good`, `Minor Wear`, `Damaged`), `accessoriesTransferred` checkbox, `accessoryNotes`, and `remarks`.
     - Footer buttons to cancel (`onClose`) or proceed (`type="submit"`).
  5. In Step 2 (`step !== 1`), renders `<TransferReview />` with compiled `transferData`, `asset`, `fromEmployee`, `toEmployee`, `onBack={() => setStep(1)}`, `onConfirm={handleFinalSubmit}`, and `loading`.
  6. Inline event callbacks handle modal propagation stopping ([L150](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L150)), controlled field updates ([L202](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L202), [L253-L254](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L253-L254), [L268](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L268), [L281](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L281), [L299](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L299), [L309](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L309), [L335](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L335), [L346](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L346), [L358](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L358)), and returning to Step 1 ([L396](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L396)).

##### Inner Hooks & Functions of `TransferForm`

###### `selectedAsset` (`useMemo`) — [L37-L40](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L37-L40)
- **Kind**: Memoized Derived Value (`useMemo`)
- **Parameters / Props**: Dependencies `[selectedAssetId, assets, initialAsset]`
- **Returns / Output**: `Object | null` — the currently selected asset object.
- **Detailed Behavior**: Returns `initialAsset` immediately if `initialAsset._id === selectedAssetId`; otherwise finds the matching asset in `assets` by `_id`, falling back to `initialAsset`.

###### `assignedAssetsList` (`useMemo`) — [L55-L57](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L55-L57)
- **Kind**: Memoized Derived Value (`useMemo`)
- **Parameters / Props**: Dependencies `[assets]`
- **Returns / Output**: `Array<Object>` — filtered assets with `a.status === 'Assigned'`.
- **Detailed Behavior**: Filters `assets` to include only assets currently in `'Assigned'` status for the Step 1 dropdown.

###### `eligibleEmployees` (`useMemo`) — [L60-L72](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L60-L72)
- **Kind**: Memoized Derived Value (`useMemo`)
- **Parameters / Props**: Dependencies `[employees, selectedAsset]`
- **Returns / Output**: `Array<Object>` — employees excluding the asset's current custodian.
- **Detailed Behavior**: If no `selectedAsset` is active, returns all `employees`. Otherwise normalizes `selectedAsset.userName` and `selectedAsset.empCode` (trimmed lowercase) and filters out any employee whose `employeeId` matches `currCode` or whose `name` matches `currName`.

###### `handleNextStep(e)` — [L74-L107](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L74-L107)
- **Kind**: Form Submit Event Handler (inner function of `TransferForm`)
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event.
- **Returns / Output**: `void`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Validates `selectedAsset` exists; otherwise shows `toast.error('Please select an assigned asset to transfer')` and aborts.
  3. Validates `selectedAsset.status === 'Assigned'`; otherwise shows a toast error reporting the actual status and aborts.
  4. Validates `selectedDestinationEmployee` is selected; otherwise shows `toast.error('Please select the destination employee recipient')` and aborts.
  5. Compares normalized (`trim().toLowerCase()`) current custodian code/name against destination employee `employeeId`/name; if either matches, displays `toast.error('The destination employee is already the current custodian.')` and aborts.
  6. Advances the wizard to Step 2 via `setStep(2)`.

###### `handleFinalSubmit()` — [L109-L144](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferForm.jsx#L109-L144)
- **Kind**: Async Event Handler (inner function of `TransferForm`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Builds `payload` containing `assetId`, destination employee details (`toEmployeeId`, `toEmployeeName`, `toEmpCode`, `toDepartment` falling back to `selectedAsset.department`, `toLocation` falling back to `selectedDestinationEmployee.location || selectedAsset.plant`, `toDesignation` defaulting to `'Associate'`, `toEmail` defaulting to `''`), `transferDate`, `reason`, `destinationLocation` (same fallback chain as `toLocation`), `remarks`, `assetCondition`, `accessoriesTransferred`, `accessoryNotes`, and `actorName` (`user?.name || 'IT Admin'`).
  3. Calls `await api.createTransfer(payload)`.
  4. On success, shows `toast.success` with the created `res?.data?.transferId`, invokes `onSuccess(res.data)` if provided, and calls `onClose()`.
  5. On error, displays `toast.error(err.message, 'Transfer Failed')`.
  6. In `finally`, resets `loading` to `false`.

---

### `client/src/components/transfers/TransferHandoverDocument.jsx`

[TransferHandoverDocument.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferHandoverDocument.jsx)

Renders a print-ready A4 modal document containing the official Vitromed Healthcare Inter-Custodian Asset Transfer Form, complete with custodian details, hardware specifications, accessory/reason blocks, custody undertaking declaration, and signature lines.

#### `TransferHandoverDocument({ transfer, asset, onClose })` — [L5-L280](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferHandoverDocument.jsx#L5-L280)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**:
  - `transfer` (`Object`): Transfer record supplying custodian info, dates, ID, reason, accessories, remarks, and approver name.
  - `asset` (`Object`): Fallback asset metadata (`assetNo`, `deviceType`, `make`, `model`, `sr`) used when fields are absent on `transfer`.
  - `onClose` (`Function`): Callback invoked when clicking the overlay backdrop or close button.
- **Returns / Output**: JSX rendering a modal overlay (`zIndex: 110`) with embedded `@media print` CSS rules, a screen-only action bar (`no-print`), and the printable handover document sheet.
- **Detailed Behavior**:
  1. Computes `formattedDate` from `transfer?.transferDate` (or the current date if missing) formatted in `en-GB` (`DD MMM YYYY`).
  2. Injects an inline `<style>` tag defining `@media print` rules for A4 portrait output (`8mm 10mm` margins), hiding `.app-main-layout`, `.no-print`, `.sidebar`, `.app-header`, and `.toast-container`, resetting modal positioning/shadows, and forcing exact print colors.
  3. Renders the top screen-only action bar with a `Print Handover Document` button wired to `handlePrint` and an `X` close button wired to `onClose`.
  4. Renders the printable document sections:
     - **Header**: Vitromed logo (`VitromedLogo.png`), organization title, `transfer?.transferId || 'TRF-VIT-OFFICIAL'`, `formattedDate`, and site (`transfer?.destinationLocation || transfer?.toLocation || 'Vitromed'`).
     - **Section 1 (Custodians)**: Side-by-side tables for Previous Custodian (Transferor) and Destination Custodian (Transferee).
     - **Section 2 (Asset Details)**: 5-column table for Asset Tag, Category/Type, Make & Model, Serial Number, and Condition (falling back from `transfer` fields to `asset` fields).
     - **Section 3 (Accessories & Transfer Purpose)**: Displays `accessoriesTransferred` status with `accessoryNotes`, plus `reason` and `remarks`.
     - **Section 4 (Undertaking Declaration)**: Standard Vitromed Healthcare custody and acceptable usage declaration.
     - **Section 5 (Signature Blocks)**: Three signature blocks for Transferor (`fromEmployeeName`), Transferee (`toEmployeeName`), and IT Department (`approvedBy`).
  5. Stops click propagation on the modal content container via `(e) => e.stopPropagation()` at [L72](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferHandoverDocument.jsx#L72).

##### Inner Functions of `TransferHandoverDocument`

###### `handlePrint()` — [L10-L12](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferHandoverDocument.jsx#L10-L12)
- **Kind**: Event Handler (inner function of `TransferHandoverDocument`)
- **Parameters / Props**: None
- **Returns / Output**: `void`
- **Detailed Behavior**: Calls `window.print()` to trigger the browser print dialog using the component's embedded `@media print` stylesheet.

---

### `client/src/components/transfers/TransferRegister.jsx`

[TransferRegister.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx) implements the main Asset Transfer & Handover Register view, fetching transfer, asset, and employee data to display KPI summary cards, status-filtered and searchable transfer records, and modals for creating transfers, inspecting workflow details, and printing handover documents.

#### `TransferRegister({ onRefresh })` — [L35-L526](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L35-L526)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `onRefresh` (`Function`, optional): Callback invoked after a transfer is created or updated to refresh parent component state.
- **Returns / Output**: JSX rendering the transfer register page container (`div.page-container`), including the header banner with refresh/initiate actions, 5 KPI summary cards, a status tab bar (`STATUS_TABS`) and search input, a transfers data table (or loading/empty state), and conditional `TransferForm`, `TransferDetailsModal`, and `TransferHandoverDocument` modals.
- **Detailed Behavior**:
  1. Initializes toast notifications via `useToast()` and manages state for `transfers`, `assets`, `employees`, `loading` (`true` initially), `activeTab` (`'All'`), `searchTerm` (`''`), `showCreateModal` (`false`), `selectedTransferForDetails` (`null`), and `selectedTransferForPrint` (`null`).
  2. Loads initial data on mount via `useEffect` calling `loadData()`.
  3. Computes `filteredTransfers` and `kpis` via `useMemo` hooks based on `transfers`, `activeTab`, and `searchTerm`.
  4. Renders KPI cards for Total Transfers, Pending Approval (`kpis.pending`), Awaiting Handover (`kpis.approved + kpis.handoverPending`), Awaiting Ack. (`kpis.ackPending`), and Completed Transfers (`kpis.completed`).
  5. Maps `STATUS_TABS` (`'All'`, `'Pending'`, `'Approved'`, `'Handover Pending'`, `'Acknowledgement Pending'`, `'Completed'`, `'Cancelled'`) to filter buttons showing status counts.
  6. Displays a loading indicator while `loading` is true, an empty-state message when `filteredTransfers.length === 0`, or a table listing each transfer's `transferId`, asset make/model/tag/category, from-custodian details, to-custodian details, `reason`, formatted `transferDate` (`en-GB` locale or `'N/A'`), `TransferStatusBadge` (`size="sm"`), and Print/Details action buttons.

##### Inner Functions, Hooks, and Handlers of `TransferRegister`

- #### `loadData()` — [L51-L68](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L51-L68)
  - **Kind**: Async Helper Function
  - **Parameters / Props**: None
  - **Returns / Output**: `Promise<void>` (updates component state)
  - **Detailed Behavior**: Sets `loading` to `true`, executes `api.getTransfers()`, `api.getAssets()`, and `api.getEmployees()` concurrently via `Promise.all`, extracts `res?.data || res || []` for each response into `transfers`, `assets`, and `employees` state, displays a `toast.error('Failed to load transfer register: ' + err.message)` notification on failure, and resets `loading` to `false` in `finally`.

- #### `useEffect(loadData mount effect)` — [L70-L72](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L70-L72)
  - **Kind**: Effect Hook
  - **Parameters / Props**: Dependency array `[]`
  - **Returns / Output**: None
  - **Detailed Behavior**: Invokes `loadData()` once when the component mounts.

- #### `filteredTransfers` (`useMemo`) — [L75-L101](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L75-L101)
  - **Kind**: Memoized Computed Value (`useMemo`)
  - **Parameters / Props**: Dependencies `[transfers, activeTab, searchTerm]`
  - **Returns / Output**: Filtered array of transfer objects (`Array<Object>`)
  - **Detailed Behavior**: Filters `transfers` by requiring `t.status === activeTab` when `activeTab !== 'All'`. If `searchTerm.trim()` is non-empty, lowercases `searchTerm` and checks for a substring match against `t.transferId`, `t.assetTag`, `t.fromEmployeeName`, `t.toEmployeeName`, `t.fromEmpCode`, `t.toEmpCode`, or `t.reason`.

- #### `kpis` (`useMemo`) — [L104-L125](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L104-L125)
  - **Kind**: Memoized Computed Value (`useMemo`)
  - **Parameters / Props**: Dependency `[transfers]`
  - **Returns / Output**: `{ total, pending, approved, handoverPending, ackPending, completed, cancelled }`
  - **Detailed Behavior**: Initializes `total` to `transfers.length` and iterates through `transfers` to count records by exact `status` match (`'Pending'`, `'Approved'`, `'Handover Pending'`, `'Acknowledgement Pending'`, `'Completed'`, `'Cancelled'`).

- #### Initiate Custody Transfer Button `onClick` — [L181](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L181)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `setShowCreateModal(true)` to open the transfer creation modal.

- #### Status Tab Button `onClick` — [L276](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L276)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: Captures `tab` from `STATUS_TABS.map`
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `setActiveTab(tab)` to filter the table by the selected transfer status tab.

- #### Search Input `onChange` — [L317](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L317)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: `e` (React ChangeEvent)
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `setSearchTerm(e.target.value)` to update the search query.

- #### Clear Search Button `onClick` — [L325](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L325)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: None
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `setSearchTerm('')` to clear the search input.

- #### Print Handover Sheet Button `onClick` — [L456](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L456)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: Captures transfer record `t`
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `setSelectedTransferForPrint(t)` to open `TransferHandoverDocument` for the selected row.

- #### Details Button `onClick` — [L466](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L466)
  - **Kind**: Inline Event Handler
  - **Parameters / Props**: Captures transfer record `t`
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Calls `setSelectedTransferForDetails(t)` to open `TransferDetailsModal` for the selected row.

- #### `TransferForm` `onClose` & `onSuccess` — [L490-L494](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L490-L494)
  - **Kind**: Inline Modal Callbacks
  - **Parameters / Props**: None
  - **Returns / Output**: `void`
  - **Detailed Behavior**: `onClose` executes `setShowCreateModal(false)`. `onSuccess` calls `loadData()` and invokes `onRefresh()` if provided.

- #### `TransferDetailsModal` `onClose` & `onUpdate` — [L502-L506](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L502-L506)
  - **Kind**: Inline Modal Callbacks
  - **Parameters / Props**: None
  - **Returns / Output**: `void`
  - **Detailed Behavior**: `onClose` executes `setSelectedTransferForDetails(null)`. `onUpdate` calls `loadData()` and invokes `onRefresh()` if provided.

- #### `TransferHandoverDocument` `onClose` — [L521](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferRegister.jsx#L521)
  - **Kind**: Inline Modal Callback
  - **Parameters / Props**: None
  - **Returns / Output**: `void`
  - **Detailed Behavior**: Executes `setSelectedTransferForPrint(null)` to close the printable handover sheet modal.

---

### `client/src/components/transfers/TransferReview.jsx`

[TransferReview.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferReview.jsx) renders the final confirmation step of a custody transfer workflow, displaying a side-by-side custodian comparison, asset specifications, transfer parameters, and action buttons to go back or submit the transfer.

#### `TransferReview({ transferData, asset, fromEmployee, toEmployee, onBack, onConfirm, loading = false })` — [L4-L265](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferReview.jsx#L4-L265)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `transferData` (`Object`): Draft transfer form payload (`transferDate`, `toEmployeeName`, `toEmpCode`, `toDepartment`, `destinationLocation`, `reason`, `assetCondition`, `accessoriesTransferred`, `accessoryNotes`, `remarks`).
  - `asset` (`Object`): Asset being transferred (`userName`, `empCode`, `department`, `plant`, `make`, `model`, `deviceType`, `category`, `assetNo`, `sr`).
  - `fromEmployee` (`Object`): Current custodian fallback object (`name`, `employeeId`, `department`, `location`).
  - `toEmployee` (`Object`): Destination custodian object (`name`, `employeeId`, `department`, `location`).
  - `onBack` (`Function`): Handler attached to the "Back to Edit" button's `onClick`.
  - `onConfirm` (`Function`): Handler attached to the "Confirm & Initiate Transfer" button's `onClick`.
  - `loading` (`boolean`, default `false`): Disables both action buttons and switches the confirm button label to `'Initiating Transfer...'` when `true`.
- **Returns / Output**: JSX displaying the review banner, current vs. new custodian cards, asset summary card, 4-column transfer parameters grid, conditional accessory/remarks blocks, and footer action buttons.
- **Detailed Behavior**:
  1. Formats `transferData?.transferDate` (or the current date if absent) using `toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })`.
  2. Renders a "Current Custodian (From)" card prioritizing `asset` fields with fallbacks to `fromEmployee` and defaults (`'Current Custodian'`, `'NO-CODE'`, `'N/A'`, `'Vitromed'`).
  3. Renders a "New Custodian (To)" card prioritizing `toEmployee` fields (or `transferData.destinationLocation` for location) with fallbacks to `transferData` and defaults (`'New Employee'`, `'NO-CODE'`, `'N/A'`, `'Vitromed'`).
  4. Displays asset `make`, `model`, `deviceType`/`category` (default `'Hardware Equipment'`), `assetNo` (default `'AST-N/A'`), and serial number `sr` (default `'N/A'`).
  5. Displays transfer metadata (`formattedDate`, `reason` defaulting to `'Employee Transfer'`, `assetCondition` defaulting to `'Good'`, and `accessoriesTransferred` formatted as `'Yes (Moving with asset)'` or `'No (Retained in dept)'`).
  6. Conditionally renders `accessoryNotes` and `remarks` blocks when either field is truthy.
  7. Renders "Back to Edit" (`onClick={onBack}`) and "Confirm & Initiate Transfer" (`onClick={onConfirm}`) buttons, both disabled while `loading` is `true`.

---

### `client/src/components/transfers/TransferStatusBadge.jsx`

[TransferStatusBadge.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferStatusBadge.jsx) maps asset transfer workflow statuses to themed pill badges with status indicator dots and localized labels.

#### `TransferStatusBadge({ status, size = 'md' })` — [L48-L89](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/transfers/TransferStatusBadge.jsx#L48-L89)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `status` (`string`): Transfer workflow status key looked up in `STATUS_STYLES` (`'Pending'`, `'Approved'`, `'Handover Pending'`, `'Acknowledgement Pending'`, `'Completed'`, `'Cancelled'`).
  - `size` (`string`, default `'md'`): Badge size variant; `'sm'` applies compact padding (`0.12rem 0.45rem`) and smaller font size (`0.7rem`), while any other value uses `'md'` styling (`0.18rem 0.55rem`, `0.74rem`).
- **Returns / Output**: JSX `<span>` pill containing a `6px` circular color dot and the resolved status label.
- **Detailed Behavior**:
  1. Looks up `status` in the module-level `STATUS_STYLES` configuration map (`'Pending'` renders `'Pending Approval'`, `'Acknowledgement Pending'` renders `'Ack. Pending'`, and others render their key names).
  2. Falls back to neutral surface/muted CSS variables and `status || 'Unknown'` as the label if `status` is not in `STATUS_STYLES`.
  3. Applies inline pill styling (`backgroundColor`, `color`, `border`, and dot `backgroundColor`) and `isSmall` (`size === 'sm'`) sizing adjustments.

---

### `client/src/components/organization/EmployeeProfileModal.jsx`

[EmployeeProfileModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx)

Provides a multi-tabbed employee hardware custody modal displaying master profile information, currently assigned IT assets and peripherals, immutable custody timeline logs, software license entitlements, and a printable A4 hardware handover undertaking sheet. It also embeds sub-modals and handlers for single-asset transfers, single-asset returns to inventory, new device allocations, and full employee offboarding clearance.

#### `EmployeeProfileModal({ employee, assets = [], allEmployees = [], onClose, onViewAsset, onAddNewAssign, onSuccess })` — [L46-L1887](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L46-L1887)

- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `employee` (`Object`): Target employee record containing fields such as `_id`, `employeeId`, `sapId`, `name`, `designation`, `department`, `location`, `email`, `phone`, `reportingManager`, `manager`, `joiningDate`, and `status`.
  - `assets` (`Array`, default `[]`): Full list of asset objects used to derive assets assigned to `employee` and passed into `AssetAllocationModal`.
  - `allEmployees` (`Array`, default `[]`): Directory of all employees used to populate the recipient dropdown in the Transfer Asset sub-modal and passed into `AssetAllocationModal`.
  - `onClose` (`Function`): Callback invoked to close the profile modal.
  - `onViewAsset` (`Function`, optional): Callback invoked with an `asset` object when clicking "View Spec Sheet" on an asset card.
  - `onAddNewAssign` (`Function`, optional): Callback invoked when clicking "+ Allocate Another Device", "+ Allocate Hardware Device", or "+ Assign Another Asset to ...". If omitted, the inline allocation buttons open the internal `AssetAllocationModal`.
  - `onSuccess` (`Function`, optional): Callback invoked after a successful asset return, asset transfer, employee offboarding, or new asset allocation so the parent component can refresh data.
- **Returns / Output**: Renders a modal overlay (`modal-overlay employee-profile-modal-overlay`) containing print-specific `@media print` CSS rules, an employee header bar with quick actions ("Offboard / Exit", "Print Undertaking", close button), a 5-tab navigation bar (`overview`, `assets`, `history`, `software`, `undertaking`), a scrollable tab body, a modal footer, three inline sub-modals (Transfer Asset, Return Asset, Employee Offboarding Clearance), and an optional `AssetAllocationModal`.
- **Detailed Behavior**:
  1. Reads `user` from `useAuth()` and `toast` from `useToast()`.
  2. Initializes component state for active tab (`'assets'`), timeline events (`historyEvents`, `loadingHistory`), sub-modal visibility/targets (`showAllocationModal`, `transferringAsset`, `returningAsset`, `showOffboardModal`), transfer form fields (`targetEmployeeId`, `transferRemarks`, `transferLoading`), return form fields (`returnCondition` defaulting to `'Good'`, `returnRemarks`, `returnLoading`), and offboarding form fields (`exitReason` defaulting to `'Resigned'`, `exitDate` defaulting to today's `YYYY-MM-DD`, `exitRemarks`, `offboardLoading`).
  3. Derives `statusColor` and `statusBg` from `employee.status` (`'On Leave'` -> amber, `'Resigned'` -> red, otherwise emerald green).
  4. Renders the active tab content:
     - **`overview`**: Displays Employee Master Information (Employee Code, SAP User ID, Full Name, Department, Designation, Email, Phone, Plant Location, Reporting Manager, Joining Date) and four summary metric cards (Primary Workstations, Monitors/Displays, Bundled Accessories count, Total Inventory Tagged).
     - **`assets`**: Lists each item in `currentAssets` with category-aware icons/badges (`Power`, `Network`, `Printer`, `Monitor`, `Laptop`, `Desktop`, `Layers`), tag/serial metadata, category-specific hardware specs, parsed peripheral badges from `parsePeripherals(asset)`, assignment date/remarks, and action buttons ("View Spec Sheet", "Transfer to User", "Return to Stock"). Shows an empty state with an allocation button when `currentAssets.length === 0`.
     - **`history`**: Displays a chronological vertical timeline of `historyEvents` with color-coded status pins (green for assign/inward, red for return, blue for transfer, amber for maintenance/other), timestamps, asset tags/serials, descriptions, remarks, and actor attribution, plus a manual Refresh button.
     - **`software`**: Filters `currentAssets` using `hasSoftwareLicensing(a.deviceType, a)` and renders a table of Machine Tag, Operating System, masked OS Key (`'••••-••••-••••'` if `windowsKey` is set, else `windowsType`), Office Software, masked Office Key, SAP/ERP ID, and Mail Software.
     - **`undertaking`**: Renders a print-ready A4 letterhead document for Vitromed Healthcare containing employee metadata, a numbered schedule table of `currentAssets`, a 4-point Custodian Declaration & Policy Terms block, and 3 signature blocks (Employee, IT Infrastructure Engineer, IT Admin / Manager).
  5. Conditionally mounts sub-modals when `transferringAsset`, `returningAsset`, `showOffboardModal`, or `showAllocationModal` is truthy.

---

#### Inner Hooks & Functions of `EmployeeProfileModal`

##### `currentAssets` (`useMemo`) — [L85-L87](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L85-L87)

- **Kind**: React `useMemo` Hook
- **Parameters / Props**: Dependencies `[employee, assets]`
- **Returns / Output**: `Array` of asset objects currently assigned to `employee`, computed via `getEmployeeAssets(employee, assets)`.
- **Detailed Behavior**: Memoizes the filtered list of assets held by the current employee so tab counts, asset cards, overview metrics, software entitlements, offboarding checklist, and undertaking tables only recompute when `employee` or `assets` changes.

##### `loadEmployeeHistory()` — [L90-L106](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L90-L106)

- **Kind**: Async Inner Helper Function
- **Parameters / Props**: None (reads `employee` from closure)
- **Returns / Output**: `Promise<void>` (updates `historyEvents` and `loadingHistory` state)
- **Detailed Behavior**:
  1. Exits early if `employee` is falsy.
  2. Sets `loadingHistory` to `true`.
  3. Resolves `empIdentifier` using `employee._id || employee.employeeId || employee.name` and calls `api.getEmployeeHistory(empIdentifier)`.
  4. If the response has `res.success` and `Array.isArray(res.data)`, stores `res.data` in `historyEvents`; otherwise if `res` itself is an array, stores `res`.
  5. Logs any caught errors via `console.warn` and always resets `loadingHistory` to `false` in `finally`.

##### `useEffect` (Timeline Auto-Loader) — [L108-L112](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L108-L112)

- **Kind**: React `useEffect` Hook
- **Parameters / Props**: Dependencies `[activeTab, employee]`
- **Returns / Output**: None (`undefined`)
- **Detailed Behavior**: Automatically calls `loadEmployeeHistory()` whenever the user switches to the `'history'` tab or when the `employee` prop changes while on the `'history'` tab.

##### `parsePeripherals(asset)` — [L115-L162](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L115-L162)

- **Kind**: Inner Helper Function
- **Parameters / Props**:
  - `asset` (`Object`): Asset record containing optional `deviceCategory`, `category`, `deviceType`, `monitorDetails`, and `accessories` fields.
- **Returns / Output**: `Array<{ name: string, icon: React.ComponentType, color: string }>`
- **Detailed Behavior**:
  1. Returns `[]` if `asset` is falsy.
  2. Inspects `deviceCategory`/`category` and `deviceType` to classify whether the asset is power, network, printer, or monitor hardware.
  3. Adds a `Monitor: <monitorDetails>` badge (using `Monitor` icon, `#818cf8`) only if `asset.monitorDetails` is present and the asset itself is not a monitor, power, network, or printer device.
  4. Splits `asset.accessories` by `,`, trims whitespace, and filters out empty strings.
  5. For non-computing assets (power, network, printer, monitor), skips laptop-specific accessories (`bag`, `mouse`, `keyboard`, `adapter`, `k/b`, `dock`).
  6. Maps remaining accessory strings by keyword to `Keyboard` (`#38bdf8`), `Headphones` (`#ec4899`), `Printer` (`#fbbf24`), `Scan` (`#34d399`), `Zap` (`#f87171`), or default `Layers` (`#38bdf8`), and returns the assembled `badges` array.

##### `handleConfirmReturn(e)` — [L165-L191](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L165-L191)

- **Kind**: Async Form Submit Event Handler
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event from the Return Asset sub-modal.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and returns early if `returningAsset` is null.
  2. Sets `returnLoading` to `true`.
  3. Calls `api.returnAsset(returningAsset._id, { returnDate, returnCondition, remarks, actorName })`, using today's ISO date (`YYYY-MM-DD`), a default remark referencing `employee.name` and `employee.employeeId || 'Staff'`, and `user?.name || 'IT Admin'`.
  4. On success, shows a success toast identifying `#assetNo` or `sr`, clears `returningAsset` and `returnRemarks`, invokes `onSuccess()` if provided, and reloads timeline history if `activeTab === 'history'`.
  5. On error, displays `toast.error(err.message || 'Failed to return asset', 'Return Error')`.
  6. Resets `returnLoading` to `false` in `finally`.

##### `handleConfirmTransfer(e)` — [L194-L232](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L194-L232)

- **Kind**: Async Form Submit Event Handler
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event from the Transfer Asset sub-modal.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and returns early if `transferringAsset` is null.
  2. Validates `targetEmployeeId` is non-empty and resolves `targetEmp` from `allEmployees` by matching `_id || employeeId`; shows `toast.error(...)` and aborts if missing.
  3. Sets `transferLoading` to `true`.
  4. Calls `api.transferAsset(transferringAsset._id, { newUserName, newEmpCode, newMailId, newDepartment, newPlant, remarks, actorName })` using `targetEmp` fields (defaulting `newPlant` to `'Vitromed'`) and `user?.name || 'IT Admin'`.
  5. On success, shows a success toast, resets `transferringAsset`, `targetEmployeeId`, and `transferRemarks`, calls `onSuccess()` if provided, and calls `loadEmployeeHistory()` if `activeTab === 'history'`.
  6. On error, shows `toast.error(err.message || 'Failed to transfer asset', 'Transfer Error')`.
  7. Resets `transferLoading` to `false` in `finally`.

##### `handleConfirmOffboarding(e)` — [L235-L259](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L235-L259)

- **Kind**: Async Form Submit Event Handler
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event from the Employee Offboarding Clearance sub-modal.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and sets `offboardLoading` to `true`.
  2. Resolves `empIdentifier = employee._id || employee.employeeId` and calls `api.offboardEmployee(empIdentifier, { exitDate, reason: exitReason, remarks, actorName })`, defaulting `remarks` to a summary mentioning `currentAssets.length` and `actorName` to `user?.name || 'IT Admin'`.
  3. On success, displays a success toast confirming recovery of `currentAssets.length` asset(s), closes the offboard sub-modal (`setShowOffboardModal(false)`), invokes `onSuccess()` if provided, and closes the entire profile modal via `onClose()`.
  4. On error, displays `toast.error(err.message || 'Failed to complete employee offboarding', 'Offboarding Error')`.
  5. Resets `offboardLoading` to `false` in `finally`.

##### Notable Inline Event Handlers — [L466-L469](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L466-L469), [L826-L829](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L826-L829), [L859-L862](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L859-L862), [L1879-L1882](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L1879-L1882)

- **Kind**: Inline JSX Event Handlers / Callbacks
- **Parameters / Props**: Event or `newAssets` callback arguments
- **Returns / Output**: State updates and browser/parent side effects
- **Detailed Behavior**:
  - **Print Undertaking handler ([L466-L469](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L466-L469))**: Switches `activeTab` to `'undertaking'` and schedules `window.print()` after 100ms so the A4 handover sheet renders before printing.
  - **Allocate Device handlers ([L826-L829](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L826-L829), [L859-L862](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L859-L862))**: Calls `onAddNewAssign()` if supplied; otherwise opens the embedded `AssetAllocationModal` via `setShowAllocationModal(true)`.
  - **`AssetAllocationModal` `onSuccess` callback ([L1879-L1882](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeProfileModal.jsx#L1879-L1882))**: Closes `AssetAllocationModal` and forwards `newAssets` to `onSuccess(newAssets)` if provided.
  - **Modal backdrop/close/tab/input handlers**: Standard state-setter callbacks stopping click propagation on modal dialogs (`e.stopPropagation()`), switching `activeTab`, opening/closing sub-modals, and updating controlled form fields.

---

### `client/src/components/organization/BulkAddEmployeesModal.jsx`

[BulkAddEmployeesModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx) provides a multi-mode modal UI for bulk-enrolling workforce employees via Excel/CSV file upload, spreadsheet clipboard copy-paste, or an interactive editable table grid. It handles template downloads, flexible column/sheet normalization, pre-flight previewing, duplicate-handling configuration, and batch submission to the bulk employee creation API.

#### `normalizeOptionalContact(val)` — [L30-L34](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L30-L34)
- **Kind**: Utility Function (Arrow Function)
- **Parameters / Props**: `val` (any) — Raw contact field value (email or phone) extracted from a spreadsheet or pasted row.
- **Returns / Output**: `string` — Normalized contact string (`''` for empty/placeholder values, `'N/A'` for explicit N/A variants, or the trimmed original string).
- **Detailed Behavior**:
  1. Converts `val` to a string (`String(val || '')`) and trims surrounding whitespace.
  2. Checks whether the trimmed string `s` is empty or matches common blank placeholders (`'-'`, `'--'`, `'null'`, `'none'`, `'nil'`, case-insensitively). If so, returns `''`.
  3. Tests `s` against `/^n\/?a$/i` (`na`, `n/a`, case-insensitive); if matched, standardizes it to `'N/A'`, otherwise returns `s` verbatim.

#### `BulkAddEmployeesModal({ departments = [], locations = [], employees = [], onClose, onSuccess })` — [L36-L1594](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L36-L1594)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**:
  - `departments` (`Array<string | { name: string }>`, default `[]`) — Available department options merged with `COMPANY_DEPARTMENTS`.
  - `locations` (`Array<string | { name: string }>`, default `[]`) — Available plant/location options merged with `COMPANY_PLANTS`.
  - `employees` (`Array<{ employeeId?: string }>`, default `[]`) — Existing employee records used to compute the next sequential `VIT-` ID.
  - `onClose` (`Function`) — Callback invoked to close the modal (overlay click, header close `X`, `Done & View Directory`, and `Cancel` buttons).
  - `onSuccess` (`Function`) — Optional callback invoked after a successful bulk import API call.
- **Returns / Output**: JSX modal overlay (`div.modal-overlay > div.modal-content`) containing either:
  - A post-import summary screen (when `importResult` is set) displaying counts of `created`, `updated`, `skipped`, and `errors`, expandable error/skipped record lists, and action buttons (`Import More Users`, `Done & View Directory`).
  - A three-tab data-entry workflow (`'file'`, `'paste'`, `'grid'`), an optional pre-flight preview table (`parsedRows`) for `'file'` and `'paste'` modes, an `updateExisting` checkbox, and a footer with row counts and `Cancel` / `Import` action buttons.
- **Detailed Behavior**:
  1. Consumes `user` from `useAuth()` and `toast` from `useToast()`, and initializes refs `fileInputRef` (hidden `<input type="file">`) and `workbookRef` (parsed `XLSX` workbook instance).
  2. Manages component state for `activeTab` (`'file'`), `loading` (`false`), `updateExisting` (`false`), `dragActive` (`false`), `fileName`, `availableSheets`, `currentSheet`, `pasteText`, `parsedRows`, `importResult`, and `gridRows` (seeded with 5 rows via `createEmptyRow(0..4)`).
  3. Computes deduplicated `deptList` and `plantList` arrays using `Set`, combining `COMPANY_DEPARTMENTS` / `COMPANY_PLANTS` with the string or `.name` values from `departments` and `locations` props.
  4. Handles inline UI interactions directly in JSX:
     - **Tab & checkbox toggles**: Updates `activeTab` (`'file' | 'paste' | 'grid'`) and `updateExisting` (`L797`, `L818`, `L839`, `L1512`).
     - **File removal / reset**: Clears `fileName`, `parsedRows`, `availableSheets`, `currentSheet`, and resets `fileInputRef.current.value` (`L1042-L1048`), or triggers `fileInputRef.current?.click()` (`L969`, `L1034`).
     - **Post-import reset**: `Import More Users` (`L768-L774`) resets `importResult`, `parsedRows`, `pasteText`, `fileName`, and `availableSheets`.
     - **Grid row manipulation**: `+ Add 5 Rows` (`L1164-L1174`) appends 5 rows generated by `createEmptyRow`; `Clear Blank Rows` (`L1182-L1184`) filters out rows with empty `name`; per-row `onChange` handlers (`L1231-L1340`) mutate shallow-copied `gridRows` fields (`employeeId`, `sapId`, `name`, `email`, `department`, `location`, `designation`, `phone`); per-row delete (`L1348-L1350`) removes a row by index.
     - **Pre-flight preview management**: `Clear Parsed List` (`L1379`) empties `parsedRows`; per-row remove button (`L1468`) filters out the selected row from `parsedRows`.

##### Inner Function: `getNextSequentialId(offset = 0)` — [L82-L91](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L82-L91)
- **Kind**: Inner Helper Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `offset` (`number`, default `0`) — Zero-based offset added when generating multiple consecutive IDs in a batch.
- **Returns / Output**: `string` — Next sequential employee ID formatted as `VIT-<number>`.
- **Detailed Behavior**:
  1. Initializes `maxNum` to `1000`.
  2. Iterates over the `employees` prop; for each record with an `employeeId` starting with `'VIT-'`, strips the `'VIT-'` prefix and parses the remainder with `parseInt(..., 10)`. If valid and greater than `maxNum`, updates `maxNum`.
  3. Returns `` `VIT-${maxNum + 1 + offset}` ``.

##### Inner Function: `createEmptyRow(offset = 0)` — [L94-L104](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L94-L104)
- **Kind**: Inner Factory Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `offset` (`number`, default `0`) — Offset forwarded to `getNextSequentialId(offset)`.
- **Returns / Output**: `Object` — Default employee row object `{ employeeId, sapId, name, email, department, location, designation, phone, status }`.
- **Detailed Behavior**:
  1. Calls `getNextSequentialId(offset)` for `employeeId`.
  2. Initializes `sapId`, `name`, `email`, and `phone` to `''`.
  3. Defaults `department` to `deptList[0] || 'IT'`, `location` to `plantList[0] || 'Vitromed'`, `designation` to `'Staff Associate'`, and `status` to `'Active'`.

##### Inner Function: `handleDownloadExcelTemplate(includeSamples = true)` — [L115-L130](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L115-L130)
- **Kind**: Inner Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `includeSamples` (`boolean`, default `true`) — Whether to populate the downloaded Excel template with sample employee records and instructions.
- **Returns / Output**: `void` (triggers browser file download and toast notification).
- **Detailed Behavior**:
  1. Calls `downloadEmployeeExcelTemplate({ filename: 'Vitromed_Bulk_Employees_Template.xlsx', includeSamples })`.
  2. Displays a `toast.success` message tailored to `includeSamples`.
  3. On error, logs to `console.error` and displays `toast.error` with the error message.

##### Inner Function: `handleDownloadCSVTemplate(includeSample = true)` — [L132-L143](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L132-L143)
- **Kind**: Inner Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `includeSample` (`boolean`, default `true`) — Whether to include a sample row in the downloaded CSV template.
- **Returns / Output**: `void` (triggers browser CSV download and toast notification).
- **Detailed Behavior**:
  1. Calls `downloadEmployeeCSVTemplate({ filename: 'Vitromed_Bulk_Employees_Template.csv', includeSample })`.
  2. Shows `toast.success('CSV template downloaded!')`.
  3. On error, logs to `console.error` and shows `toast.error` with the error message.

##### Inner Function: `normalizeEmployeeRows(rawRows, existingParsedCount = 0)` — [L146-L268](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L146-L268)
- **Kind**: Inner Data Transformation Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**:
  - `rawRows` (`Array<Object>`) — Raw row objects produced by `XLSX.utils.sheet_to_json`.
  - `existingParsedCount` (`number`, default `0`) — Base offset for auto-generating sequential `VIT-` IDs.
- **Returns / Output**: `Array<Object>` — Array of normalized employee objects (`{ employeeId, sapId, name, email, department, location, designation, phone, status }`).
- **Detailed Behavior**:
  1. Returns `[]` if `rawRows` is not a non-empty array.
  2. For each `row` in `rawRows`, skips non-objects, empty key lists, or rows where every cell is `null`/`undefined`/whitespace.
  3. Defines a local nested helper `getVal(patterns)` ([L165-L174](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L165-L174)) that strips non-alphanumeric characters from lowercased column headers and returns the first non-empty trimmed value whose normalized key includes any string in `patterns`.
  4. **Name resolution**: Searches `['fullname', 'name', 'employeename', 'staffname', 'empname', 'custodian', 'username']`. If absent, falls back to the first column (if non-numeric and not starting with `vit-` or `bio-`) or the second column (if non-numeric). Skips the row if no valid `name` is found.
  5. **Employee ID resolution**: Searches `['employeeid', 'empid', 'employeecode', 'empcode', 'badge', 'staffid']`; falls back to column 0 if it starts with `vit-`, `bio-`, or matches `/^\d{3,}$/`. If blank or a placeholder (`'n/a'`, `'na'`, `'none'`, `'-'`, `'null'`, `'nil'`), auto-generates an ID via `getNextSequentialId(existingParsedCount + normalized.length)`.
  6. **SAP ID, Email, Department, Location, Designation, Phone**: Extracts each field using pattern lists; applies `normalizeOptionalContact` to `email` and `phone`; defaults `department` to `'General'`, `location` to `'Vitromed'`, and `designation` to `'Staff Associate'`.
  7. **Status normalization**: Maps `status` substrings (`left`/`exit`/`inactive`/`terminated` → `'Exited'`, `resign` → `'Resigned'`, `leave` → `'On Leave'`, `notice` → `'Notice Period'`, default `'Active'`).
  8. Pushes the normalized object into `normalized` and returns it.

##### Inner Function: `parseSheetData(workbook, sheetName)` — [L271-L276](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L271-L276)
- **Kind**: Inner Utility Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**:
  - `workbook` (`XLSX.WorkBook`) — Parsed SheetJS workbook object.
  - `sheetName` (`string`) — Name of the worksheet to extract.
- **Returns / Output**: `Array<Object>` — JSON row array from `XLSX.utils.sheet_to_json(worksheet, { defval: '' })`, or `[]` if workbook/sheet is missing.
- **Detailed Behavior**:
  1. Validates `workbook`, `sheetName`, and `workbook.Sheets[sheetName]`.
  2. Converts the worksheet to an array of objects with empty cells preserved as `''`.

##### Inner Function: `processFile(file)` — [L279-L342](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L279-L342)
- **Kind**: Inner File Processing Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `file` (`File`) — Uploaded `.xlsx`, `.xls`, `.csv`, `.tsv`, or `.txt` browser `File` object.
- **Returns / Output**: `void` (updates component state and emits toast notifications asynchronously via `FileReader`).
- **Detailed Behavior**:
  1. Exits immediately if `!file`; otherwise sets `fileName` to `file.name` and clears `importResult`.
  2. Instantiates a `FileReader` and assigns `reader.onload` ([L285-L339](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L285-L339)) to:
     - Read the `ArrayBuffer` into `Uint8Array` and parse via `XLSX.read(data, { type: 'array' })`, storing the workbook in `workbookRef.current`.
     - Populate `availableSheets` from `workbook.SheetNames`. If empty, shows `toast.warning` and clears `parsedRows`.
     - Select a default `targetSheet`: starts with `sheets[0]`; if `'Employee_Upload_Template'` exists and has rows, selects it, otherwise searches non-`'Instructions_and_Guide'` sheets for the first populated sheet (falling back to `'Employee_Upload_Template'`).
     - Calls `setCurrentSheet(targetSheet)`, parses rows with `parseSheetData`, normalizes them with `normalizeEmployeeRows`, and updates `parsedRows`.
     - Displays `toast.info` if 0 valid records are found, or `toast.success` with the loaded count.
     - Catches any parsing exception, logs via `console.error`, and shows `toast.error`.
  3. Starts reading via `reader.readAsArrayBuffer(file)`.

##### Inner Function: `handleSelectSheet(sheetName)` — [L344-L355](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L344-L355)
- **Kind**: Inner Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `sheetName` (`string`) — Selected worksheet name from the multi-sheet `<select>`.
- **Returns / Output**: `void` (updates `currentSheet` and `parsedRows`, and triggers an info toast).
- **Detailed Behavior**:
  1. Sets `currentSheet` to `sheetName` and aborts if `workbookRef.current` is null.
  2. Extracts rows via `parseSheetData(workbookRef.current, sheetName)` and normalizes them with `normalizeEmployeeRows(rawJson)`.
  3. Updates `parsedRows` and displays `toast.info` indicating either 0 records or the number of loaded employees.

##### Inner Function: `handleDrag(e)` — [L357-L365](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L357-L365)
- **Kind**: Inner Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `e` (`React.DragEvent`) — Drag event from the dropzone (`onDragEnter`, `onDragLeave`, `onDragOver`).
- **Returns / Output**: `void` (updates `dragActive` state).
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and `e.stopPropagation()`.
  2. Sets `dragActive` to `true` on `'dragenter'` or `'dragover'`, and `false` on `'dragleave'`.

##### Inner Function: `handleDrop(e)` — [L367-L374](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L367-L374)
- **Kind**: Inner Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `e` (`React.DragEvent`) — Drop event from the file dropzone (`onDrop`).
- **Returns / Output**: `void` (dispatches dropped file to `processFile`).
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`, `e.stopPropagation()`, and sets `dragActive` to `false`.
  2. If `e.dataTransfer.files[0]` exists, passes it to `processFile`.

##### Inner Function: `handleFileChange(e)` — [L376-L381](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L376-L381)
- **Kind**: Inner Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: `e` (`React.ChangeEvent<HTMLInputElement>`) — Change event from the hidden file input.
- **Returns / Output**: `void` (dispatches selected file to `processFile` and resets input value).
- **Detailed Behavior**:
  1. If `e.target.files[0]` is present, calls `processFile(e.target.files[0])`.
  2. Resets `e.target.value = ''` so re-selecting the same file still triggers `onChange`.

##### Inner Function: `handleParsePaste()` — [L384-L542](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L384-L542)
- **Kind**: Inner Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: None (reads `pasteText` state).
- **Returns / Output**: `void` (updates `parsedRows` state and displays toast feedback).
- **Detailed Behavior**:
  1. Validates that `pasteText.trim()` is non-empty; otherwise shows `toast.error` and returns.
  2. Splits `pasteText` by `/\r?\n/`, trims lines, and removes blank lines.
  3. Defines a local nested helper `splitLine(line)` ([L397-L417](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L397-L417)) that splits by `\t` if present, or parses quote-aware CSV commas, stripping outer quotes and trimming each cell.
  4. Detects whether row 0 is a header row (checking for `'name'`, `'id'`, `'department'`, or `'email'`) and maps column indices for ID (excluding `'sap'`), SAP ID, name, email, department, location, designation, phone, and status.
  5. Iterates from `startIndex` (`1` if header detected, else `0`):
     - If `hasHeader` is true, maps fields using detected column indices (with fallback for `name` to `cols[1] || cols[0]`).
     - If `hasHeader` is false, applies positional heuristics based on column count (1 column = `name`; 2 columns = `employeeId + name` if col 0 matches `vit-`/`bio-`/digits, else `name + department`; 3+ columns = detects optional leading `employeeId` and optional `SAP*` col 2 to map remaining fields).
  6. Skips rows without `name`; auto-generates `employeeId` via `getNextSequentialId(parsed.length)` when missing or placeholder (`'n/a'`, `'na'`, `'none'`, `'-'`); normalizes `email` and `phone` via `normalizeOptionalContact`.
  7. If `parsed` is empty, calls `toast.error`; otherwise sets `parsedRows(parsed)` and displays `toast.success` with the parsed row count.

##### Inner Function: `executeImport()` — [L545-L574](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/BulkAddEmployeesModal.jsx#L545-L574)
- **Kind**: Inner Async Event Handler Arrow Function (inside `BulkAddEmployeesModal`)
- **Parameters / Props**: None (reads `activeTab`, `gridRows`, `parsedRows`, `user`, and `updateExisting` from component state/context).
- **Returns / Output**: `Promise<void>` (submits bulk import API request, updates `importResult` / `loading`, invokes `onSuccess`, and shows toast feedback).
- **Detailed Behavior**:
  1. Selects the active row source: `gridRows` when `activeTab === 'grid'`, otherwise `parsedRows`, filtering to rows with non-empty `name.trim()`.
  2. If `rowsToImport` is empty, returns `toast.error('Please provide at least one valid employee with a Name.')`.
  3. Sets `loading(true)` and calls `api.createEmployeesBulk(rowsToImport, { actorName: user?.name || 'IT Admin', updateExisting })`.
  4. On success, sets `importResult(res.data || res)`, displays `toast.success` (using `res.message` or a default count message), and invokes `onSuccess()` if provided.
  5. On failure, logs the error with `console.error` and displays `toast.error` with `err.message` or a fallback message.
  6. Resets `loading(false)` in the `finally` block.

---

### `client/src/components/organization/DepartmentListTab.jsx`
[DepartmentListTab.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx) renders the Departments Directory tab, displaying department cards with employee and assigned asset counts alongside a modal form for creating and editing departments.

#### `DepartmentListTab({ departments = [], employees = [], assets = [], onSuccess })` — [L6-L223](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L6-L223)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `departments` (`Array`, default `[]`): List of department objects (`_id`, `name`, `code`, `manager`, `location`).
  - `employees` (`Array`, default `[]`): Employee records used to compute per-department staff counts.
  - `assets` (`Array`, default `[]`): Asset records used to compute per-department assigned asset counts.
  - `onSuccess` (`Function`, optional): Callback invoked after a department is created, updated, or deleted.
- **Returns / Output**: JSX rendering the department directory header, an "Add Department" button, a responsive grid of department cards (showing name, code, staff count, assigned asset count, edit button, and delete button), and a conditional Add/Edit Department modal form.
- **Detailed Behavior**:
  1. Initializes toast notifications via `useToast()` and component state for modal visibility (`showAddModal`), edit target (`deptToEdit`), delete target (`deptToDelete`), submission state (`loading`), and controlled form inputs (`form` defaulting to `{ name: '', code: '', manager: '', location: 'Vitromed' }`).
  2. Clicking "Add Department" ([L74-L78](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L74-L78)) clears `deptToEdit`, resets `form`, and sets `showAddModal` to `true`.
  3. Maps over `departments` ([L87-L158](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L87-L158)), filtering `employees` and `assets` by `department === dept.name` to display headcount and assigned device totals.
  4. Each card's Edit button `onClick` ([L120-L129](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L120-L129)) sets `deptToEdit(dept)`, populates `form` with the department's values, and opens the modal; the Delete button `onClick` ([L137](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L137)) sets `deptToDelete(dept)` (note: no confirmation modal JSX is rendered for `deptToDelete` in this file).
  5. When `showAddModal` is `true`, renders the modal form with controlled inputs (`onChange` handlers at [L175](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L175), [L186](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L186), [L197](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L197), [L207](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L207)) and close/cancel buttons ([L166](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L166), [L212](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L212)).

##### Inner Function of `DepartmentListTab`: `handleCreateOrUpdate(e)` — [L20-L44](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L20-L44)
- **Kind**: Async Event Handler (`form` `onSubmit`)
- **Parameters / Props**: `e` (Form submit `Event`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Validates that both `form.name.trim()` and `form.code.trim()` are non-empty; otherwise calls `toast.error('Department name and code are required')` and returns early.
  3. Sets `loading(true)` and branches on `deptToEdit`:
     - If editing, calls `await api.updateDepartment(deptToEdit._id, form)` and `toast.success('Department updated successfully')`.
     - If creating, calls `await api.createDepartment(form)` and `toast.success('Department created successfully')`.
  4. Closes the modal (`setShowAddModal(false)`), resets `deptToEdit` to `null` and `form` to defaults, and invokes `onSuccess()` if defined.
  5. On error, displays `toast.error(err.message || 'Failed to save department')`. Always resets `loading(false)` in `finally`.

##### Inner Function of `DepartmentListTab`: `handleDelete(id)` — [L46-L58](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/DepartmentListTab.jsx#L46-L58)
- **Kind**: Async Event Handler / Helper Function (defined inside `DepartmentListTab`, though not currently wired to any JSX element)
- **Parameters / Props**: `id` (`string`): The `_id` of the department to delete.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading(true)`.
  2. Calls `await api.deleteDepartment(id)` and displays `toast.success('Department removed successfully')`.
  3. Clears `deptToDelete(null)` and calls `onSuccess()` if defined.
  4. On error, calls `toast.error(err.message || 'Failed to delete department')`. Always resets `loading(false)` in `finally`.

---

### `client/src/components/organization/EmployeeModals.jsx`
[EmployeeModals.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx) exports three modal dialog components for editing an employee's profile and ID (`AssignEmployeeIdModal`), registering a new employee (`AddEmployeeModal`), and confirming employee deletion (`DeleteEmployeeModal`).

#### `AssignEmployeeIdModal({ employee, departments = [], locations = [], onClose, onSuccess })` — [L9-L147](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L9-L147)
- **Kind**: React Functional Component (named export)
- **Parameters / Props**:
  - `employee` (`Object`): Existing employee record (`_id`, `employeeId`, `name`, `email`, `department`, `location`, `designation`, `phone`, `sapId`, `status`).
  - `departments` (`Array`, default `[]`): Accepted prop (select dropdown currently renders `COMPANY_DEPARTMENTS` constant).
  - `locations` (`Array`, default `[]`): Accepted prop (select dropdown currently renders `COMPANY_PLANTS` constant).
  - `onClose` (`Function`): Callback to close the modal.
  - `onSuccess` (`Function`, optional): Callback invoked after a successful update.
- **Returns / Output**: JSX rendering a modal overlay with an edit form for employee ID, full name, designation, email, phone, SAP User ID, department, location, and employment status.
- **Detailed Behavior**:
  1. Retrieves `user` from `useAuth()` and `toast` from `useToast()`, and initializes `loading` (`false`) and `formData` seeded from `employee` with fallbacks (`COMPANY_DEPARTMENTS[0]`, `'Vitromed'`, `'Staff'`, `'Active'`).
  2. Clicking the backdrop calls `onClose`, while clicking `.modal-content` stops event propagation ([L53-L54](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L53-L54)).
  3. Renders controlled inputs with inline `onChange` handlers updating `formData`, an "Auto-Generate ID" button calling `handleGenerateId`, and Cancel/Close buttons invoking `onClose`.

##### Inner Function of `AssignEmployeeIdModal`: `handleGenerateId()` — [L26-L29](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L26-L29)
- **Kind**: Event Handler (`button` `onClick`)
- **Parameters / Props**: None
- **Returns / Output**: `void`
- **Detailed Behavior**: Generates a random 4-digit integer between `1000` and `9999` (`Math.floor(1000 + Math.random() * 9000)`) and updates `formData.employeeId` to `` `VIT-${randomSuffix}` ``.

##### Inner Function of `AssignEmployeeIdModal`: `handleSubmit(e)` — [L31-L50](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L31-L50)
- **Kind**: Async Event Handler (`form` `onSubmit`)
- **Parameters / Props**: `e` (Form submit `Event`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Validates `formData.employeeId.trim()` and `formData.name.trim()`, returning early with `toast.error` (`'Missing ID'` / `'Missing Name'`) if either is empty.
  3. Sets `loading(true)` and calls `await api.updateEmployee(employee._id, { ...formData, actorName: user?.name || 'IT Admin' })`.
  4. Shows `toast.success` confirming the assigned ID, invokes `onSuccess()` if provided, and calls `onClose()`.
  5. On failure, displays `toast.error(err.message, 'Update Failed')`. Resets `loading(false)` in `finally`.

#### `AddEmployeeModal({ departments = [], locations = [], employees = [], onClose, onSuccess })` — [L150-L272](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L150-L272)
- **Kind**: React Functional Component (named export)
- **Parameters / Props**:
  - `departments` (`Array`, default `[]`): Accepted prop (dropdown renders `COMPANY_DEPARTMENTS`).
  - `locations` (`Array`, default `[]`): Accepted prop (dropdown renders `COMPANY_PLANTS`).
  - `employees` (`Array`, default `[]`): Existing employees used to compute the next suggested `VIT-` ID.
  - `onClose` (`Function`): Callback to close the modal.
  - `onSuccess` (`Function`, optional): Callback invoked after successful registration.
- **Returns / Output**: JSX rendering a registration modal form for a new employee.
- **Detailed Behavior**:
  1. Uses `useAuth()` and `useToast()`. Initializes `loading` (`false`) and `formData` with `employeeId` pre-populated via `suggestNextId()`, `department` set to `COMPANY_DEPARTMENTS[0]`, `location` to `'Vitromed'`, `designation` to `'Staff Associate'`, and `status` to `'Active'`.
  2. Renders controlled fields with inline `onChange` handlers and modal backdrop/close controls (`onClose`, `e.stopPropagation()`).

##### Inner Function of `AddEmployeeModal`: `suggestNextId()` — [L155-L164](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L155-L164)
- **Kind**: Helper Function
- **Parameters / Props**: None (reads `employees` prop from closure)
- **Returns / Output**: `string` (e.g., `'VIT-1001'`)
- **Detailed Behavior**: Initializes `maxNum = 1000`, iterates over `employees` to find any `employeeId` starting with `'VIT-'`, parses its numeric suffix with `parseInt(..., 10)`, updates `maxNum` when a higher valid integer is found, and returns `` `VIT-${maxNum + 1}` ``.

##### Inner Function of `AddEmployeeModal`: `handleSubmit(e)` — [L178-L197](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L178-L197)
- **Kind**: Async Event Handler (`form` `onSubmit`)
- **Parameters / Props**: `e` (Form submit `Event`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Validates `formData.name.trim()` and `formData.employeeId.trim()`; if either is empty, returns early with `toast.error('Name and Employee ID are required')`.
  3. Sets `loading(true)` and calls `await api.createEmployee({ ...formData, actorName: user?.name || 'IT Admin' })`.
  4. Displays `toast.success`, calls `onSuccess()` if provided, and calls `onClose()`.
  5. On failure, displays `toast.error(err.message, 'Registration Failed')`. Resets `loading(false)` in `finally`.

#### `DeleteEmployeeModal({ employee, assignedCount = 0, onClose, onSuccess })` — [L275-L321](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L275-L321)
- **Kind**: React Functional Component (named export)
- **Parameters / Props**:
  - `employee` (`Object`): Target employee record (`_id`, `name`, `employeeId`).
  - `assignedCount` (`number`, default `0`): Number of hardware devices currently assigned to the employee.
  - `onClose` (`Function`): Callback to close the modal.
  - `onSuccess` (`Function`, optional): Callback invoked after deletion succeeds.
- **Returns / Output**: JSX rendering a confirmation dialog displaying the employee's name and ID, an optional warning banner when `assignedCount > 0`, and Cancel/Delete action buttons.
- **Detailed Behavior**:
  1. Initializes `toast` via `useToast()` and `loading` state (`false`).
  2. Renders confirmation text and conditionally displays an `AlertCircle` warning if `assignedCount > 0`.
  3. Wires backdrop/Cancel/close buttons to `onClose` and the "Delete Employee" button to `handleDelete`.

##### Inner Function of `DeleteEmployeeModal`: `handleDelete()` — [L279-L291](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/EmployeeModals.jsx#L279-L291)
- **Kind**: Async Event Handler (`button` `onClick`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading(true)` and calls `await api.deleteEmployee(employee._id)`.
  2. Shows `toast.success` confirming removal, invokes `onSuccess()` if provided, and calls `onClose()`.
  3. On failure, displays `toast.error(err.message, 'Delete Failed')`. Always resets `loading(false)` in `finally`.

---

### `client/src/components/organization/LocationListTab.jsx`
[LocationListTab.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/LocationListTab.jsx) renders the Locations & Facilities Directory tab, displaying facility cards with stationed device counts and managing form state for adding or updating locations.

#### `LocationListTab({ locations = [], assets = [], onSuccess })` — [L6-L118](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/LocationListTab.jsx#L6-L118)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `locations` (`Array`, default `[]`): List of location objects (`_id`, `name`, `building`, `floor`, `room`, `address`).
  - `assets` (`Array`, default `[]`): Asset records matched against each location by `plant` or `location`.
  - `onSuccess` (`Function`, optional): Callback invoked after a location is created or updated.
- **Returns / Output**: JSX rendering the Locations & Facilities Directory header, an "Add Location" button, and a grid of location cards showing building/floor/room metadata, address, and stationed asset count.
- **Detailed Behavior**:
  1. Initializes `toast` via `useToast()` and state for `showModal`, `locToEdit`, `loading`, and `form` (`{ name: '', building: 'Tower A', floor: '1st Floor', room: 'Room 101', address: '' }`).
  2. Clicking "Add Location" ([L59-L63](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/LocationListTab.jsx#L59-L63)) resets `locToEdit` to `null`, resets `form`, and sets `showModal(true)` (note: no modal JSX for `showModal` is rendered in the component's return block).
  3. Maps over `locations` ([L72-L114](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/LocationListTab.jsx#L72-L114)), filtering `assets` where `a.plant === loc.name || a.location === loc.name` to display the `Stationed Devices` badge count.

##### Inner Function of `LocationListTab`: `handleSubmit(e)` — [L19-L43](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/LocationListTab.jsx#L19-L43)
- **Kind**: Async Event Handler (defined inside `LocationListTab`, though not currently bound to rendered modal JSX)
- **Parameters / Props**: `e` (Form submit `Event`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Checks that `form.name.trim()` is non-empty; otherwise calls `toast.error('Location name is required')` and returns early.
  3. Sets `loading(true)` and either calls `await api.updateLocation(locToEdit._id, form)` (when `locToEdit` is truthy) with `toast.success('Location updated successfully')` or `await api.createLocation(form)` with `toast.success('Location created successfully')`.
  4. Closes the modal (`setShowModal(false)`), clears `locToEdit(null)`, resets `form` to defaults, and invokes `onSuccess()` if provided.
  5. On failure, displays `toast.error(err.message || 'Failed to save location')`. Always resets `loading(false)` in `finally`.

---

### `client/src/components/organization/OrganizationView.jsx`
[OrganizationView.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx) acts as the top-level organization hub, rendering either the full Employees Directory (with KPI cards, search/filters, grid/table views, and employee modals) or delegating to the Departments, Locations, or Vendors tab components.

#### `OrganizationView({ type = 'employees', employees = [], departments = [], locations = [], vendors = [], assets = [], globalSearch = '', onSuccess, onViewAsset, onAssign, onTransfer, onReturn, initialOpenBulkModal = false })` — [L32-L358](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L32-L358)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `type` (`string`, default `'employees'`): Active section (`'employees'`, `'departments'`, `'locations'`, or `'vendors'`).
  - `employees` (`Array`, default `[]`): Staff records.
  - `departments` (`Array`, default `[]`): Department records.
  - `locations` (`Array`, default `[]`): Location records.
  - `vendors` (`Array`, default `[]`): Vendor records.
  - `assets` (`Array`, default `[]`): Hardware asset records used for matching employee custody and search.
  - `globalSearch` (`string`, default `''`): External search string synchronized into local `searchTerm`.
  - `onSuccess` (`Function`, optional): Refresh callback passed down to tabs and modals.
  - `onViewAsset` (`Function`, optional): Callback invoked when a user selects an asset inside `EmployeeProfileModal`.
  - `onAssign`, `onTransfer`, `onReturn` (`Function`, optional): Accepted props (unused inside component body).
  - `initialOpenBulkModal` (`boolean`, default `false`): Controls initial/synced opening of `BulkAddEmployeesModal`.
- **Returns / Output**: JSX rendering a `.page-container` with either the Employees Directory view (`type === 'employees'`), `DepartmentListTab` (`type === 'departments'`), `LocationListTab` (`type === 'locations'`), or `VendorListTab` (`type === 'vendors'`), plus conditional modals (`AssignEmployeeIdModal`, `AddEmployeeModal`, `BulkAddEmployeesModal`, `EmployeeProfileModal`, `DeleteEmployeeModal`).
- **Detailed Behavior**:
  1. **State & Effects**:
     - Manages filter/view state (`searchTerm`, `departmentFilter`, `statusFilter`, `fleetFilter`, `viewMode`) and modal states (`selectedEmpForId`, `selectedEmpForAssetList`, `showAddEmpModal`, `showBulkAddModal`, `empToDelete`).
     - `useEffect` ([L53-L55](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L53-L55)) updates `searchTerm` whenever `globalSearch` changes (if defined).
     - `useEffect` ([L64-L66](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L64-L66)) sets `showBulkAddModal(true)` when `initialOpenBulkModal` becomes truthy.
  2. **Memoized Computations**:
     - `filteredEmployees` (`useMemo`, [L69-L98](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L69-L98)): Filters `employees` by `searchTerm` (matching employee `name`, `employeeId`, `department`, `email`, `designation`, or assigned assets' `assetNo`, `sr`, `make`, `model` via `getEmployeeAssets(e, assets)`), `departmentFilter`, `statusFilter` (defaulting missing status to `'Active'`), and `fleetFilter` (`'With Hardware'` vs `'No Hardware'`).
     - `withHardwareCount` (`useMemo`, [L101](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L101)): Counts employees holding one or more assigned assets.
     - `withIdCount` (`useMemo`, [L102](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L102)): Counts employees with a non-empty `employeeId`.
     - `deptList` (`useMemo`, [L104-L108](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L104-L108)): Produces a sorted, deduplicated list combining `COMPANY_DEPARTMENTS`, `departments` names, and `employees` department values.
  3. **Directory UI & Inline Event Handlers**:
     - Renders KPI summary cards (Total Staff, IDs Assigned, Hardware Custody) and action buttons opening `BulkAddEmployeesModal` ([L127](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L127)) and `AddEmployeeModal` ([L130](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L130)).
     - Renders search input (`onChange` [L177](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L177), clear button [L182](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L182)), department/status/hardware `<select>` filters ([L189](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L189), [L194](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L194), [L201](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L201)), and grid/table toggle buttons ([L208](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L208), [L211](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L211)).
     - Renders `filteredEmployees` in either card grid ([L221-L265](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L221-L265)) or table ([L283-L303](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L283-L303)) mode, with per-employee handlers to view profile (`setSelectedEmpForAssetList(emp)`), edit ID/profile (`setSelectedEmpForId(emp)`), or delete (`setEmpToDelete(emp)`).
  4. **Modal Integration**:
     - Renders `AssignEmployeeIdModal`, `AddEmployeeModal`, `BulkAddEmployeesModal`, `EmployeeProfileModal`, and `DeleteEmployeeModal` when their respective states are active.
     - `EmployeeProfileModal`'s inline `onViewAsset` callback ([L345-L348](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/OrganizationView.jsx#L345-L348)) closes the profile modal (`setSelectedEmpForAssetList(null)`) and forwards the selected `asset` to `onViewAsset(asset)` if provided.

---

### `client/src/components/organization/VendorListTab.jsx`
[VendorListTab.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/VendorListTab.jsx) renders the Vendors & OEM Partners tab, displaying partner cards with contact details and managing form state for creating new vendors.

#### `VendorListTab({ vendors = [], assets = [], onSuccess })` — [L6-L95](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/VendorListTab.jsx#L6-L95)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `vendors` (`Array`, default `[]`): List of vendor objects (`_id`, `name`, `category`, `contactPerson`, `email`, `phone`).
  - `assets` (`Array`, default `[]`): Accepted prop (unused in component body).
  - `onSuccess` (`Function`, optional): Callback invoked after a vendor is added.
- **Returns / Output**: JSX rendering the Vendors & OEM Partners header (with vendor count), an "Add Vendor" button, and a grid of vendor cards displaying name, category, and optional contact person, email, and phone.
- **Detailed Behavior**:
  1. Initializes `toast` via `useToast()` and state for `showModal` (`false`), `loading` (`false`), and `form` (`{ name: '', contactPerson: '', email: '', phone: '', address: '', category: 'Hardware & IT Equipment' }`).
  2. Clicking "Add Vendor" ([L53](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/VendorListTab.jsx#L53)) calls `setShowModal(true)` (note: no modal JSX for `showModal` is rendered in the component's return block).
  3. Maps over `vendors` ([L62-L91](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/VendorListTab.jsx#L62-L91)) to render each vendor card with conditional contact person, email, and phone rows.

##### Inner Function of `VendorListTab`: `handleSubmit(e)` — [L19-L37](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/organization/VendorListTab.jsx#L19-L37)
- **Kind**: Async Event Handler (defined inside `VendorListTab`, though not currently bound to rendered modal JSX)
- **Parameters / Props**: `e` (Form submit `Event`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()`.
  2. Validates that `form.name.trim()` is non-empty; otherwise calls `toast.error('Vendor name is required')` and returns early.
  3. Sets `loading(true)` and calls `await api.createVendor(form)`.
  4. Displays `toast.success('Vendor added successfully')`, closes the modal (`setShowModal(false)`), resets `form` to defaults, and invokes `onSuccess()` if provided.
  5. On failure, displays `toast.error(err.message || 'Failed to add vendor')`. Always resets `loading(false)` in `finally`.

---

### `client/src/components/users/PermissionOverrideModal.jsx`

[PermissionOverrideModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/PermissionOverrideModal.jsx) — Modal component for viewing and editing granular per-module action permission overrides for a specific user. It fetches the user's effective and overridden permissions across predefined system modules and persists updated overrides via the API.

#### `PermissionOverrideModal({ user, onClose, onSuccess })` — [L48-L235](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/PermissionOverrideModal.jsx#L48-L235)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `user` (`object`): Target user object (uses `_id` or `id`, `name`, `canonicalRole`, `role`, `email`).
  - `onClose` (`function`): Callback invoked to close the modal.
  - `onSuccess` (`function`, optional): Callback invoked after permission overrides are successfully saved.
- **Returns / Output**: Renders a modal dialog containing a permission matrix table (`MODULES_LIST` rows × `ACTIONS_LIST` columns plus a per-module toggle column), a loading indicator while fetching, and Cancel/Save footer actions.
- **Detailed Behavior**:
  1. Initializes `toast` via `useToast()`, and component state: `loading` (`true`), `saving` (`false`), and `permissions` (`{}`).
  2. Runs a `useEffect` ([L54-L79](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/PermissionOverrideModal.jsx#L54-L79)) whenever `user` changes; if `user` is truthy, calls `fetchPerms()`.
  3. Renders a backdrop (`onClick={onClose}`) and stop-propagation modal container (`onClick={(e) => e.stopPropagation()}`).
  4. When `loading` is `false`, maps over `MODULES_LIST` (20 modules) and `ACTIONS_LIST` (`VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXPORT`, `IMPORT`, `APPROVE`, `MANAGE`), checking each box if `activeActions.includes(action) || activeActions.includes('MANAGE')` and wiring `onChange={() => toggleAction(mod, action)}` and `onClick={() => toggleAllForModule(mod)}`.
  5. Disables the save button while `saving || loading` and triggers `handleSave` on click.

##### Inner Function: `fetchPerms()` (inside `useEffect`) — [L55-L74](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/PermissionOverrideModal.jsx#L55-L74)
- **Kind**: Async Inner Helper Function (inside `useEffect`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Calls `api.getUserPermissions(user._id || user.id)`.
  3. If `res && res.data` is present, extracts `effective = res.data.effective || {}` and `overrides = res.data.overrides || {}`.
  4. Builds `initial` across every module in `MODULES_LIST`: prefers `overrides[mod]` if it is an array, otherwise falls back to `effective[mod]` if it is an array, otherwise `[]` (cloning arrays with spread syntax).
  5. Updates `permissions` state with `initial`.
  6. Catches errors and displays `toast.error('Failed to load user permissions: ' + err.message)`.
  7. Resets `loading` to `false` in `finally`.

##### Inner Function: `toggleAction(mod, action)` — [L81-L92](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/PermissionOverrideModal.jsx#L81-L92)
- **Kind**: Inner State Helper / Event Handler
- **Parameters / Props**:
  - `mod` (`string`): Module name from `MODULES_LIST`.
  - `action` (`string`): Action name from `ACTIONS_LIST`.
- **Returns / Output**: `void` (updates `permissions` state).
- **Detailed Behavior**:
  1. Uses functional state update `setPermissions((prev) => ...)`.
  2. Reads `current = prev[mod] || []`.
  3. If `current` includes `action`, removes it via `.filter()`; otherwise appends `action`.
  4. Returns `{ ...prev, [mod]: updated }`.

##### Inner Function: `toggleAllForModule(mod)` — [L94-L103](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/PermissionOverrideModal.jsx#L94-L103)
- **Kind**: Inner State Helper / Event Handler
- **Parameters / Props**:
  - `mod` (`string`): Module name from `MODULES_LIST`.
- **Returns / Output**: `void` (updates `permissions` state).
- **Detailed Behavior**:
  1. Uses functional state update `setPermissions((prev) => ...)`.
  2. Reads `current = prev[mod] || []` and checks `hasAll = ACTIONS_LIST.every((a) => current.includes(a))`.
  3. Sets `prev[mod]` to `[]` if `hasAll` is `true`, or `[...ACTIONS_LIST]` otherwise.

##### Inner Function: `handleSave()` — [L105-L117](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/PermissionOverrideModal.jsx#L105-L117)
- **Kind**: Async Event Handler
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `saving` to `true`.
  2. Calls `api.updateUserPermissions(user._id || user.id, permissions)`.
  3. Shows `toast.success(\`Permission overrides saved for ${user.name}!\`)`.
  4. Invokes `onSuccess()` if provided, then calls `onClose()`.
  5. Catches errors and displays `toast.error(err.message || 'Failed to save permissions')`.
  6. Resets `saving` to `false` in `finally`.

---

### `client/src/components/users/UserActivityModal.jsx`

[UserActivityModal.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserActivityModal.jsx) — Modal component that fetches and displays a user's audit activity summary metrics and filterable event log table. Supports searching by keyword/IP and filtering by action type with manual refresh.

#### `UserActivityModal({ user, onClose })` — [L20-L301](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserActivityModal.jsx#L20-L301)
- **Kind**: React Functional Component
- **Parameters / Props**:
  - `user` (`object`): Target user object (uses `_id` or `id`, `name`, `canonicalRole`, `role`, `email`).
  - `onClose` (`function`): Callback invoked to close the modal.
- **Returns / Output**: Renders a modal dialog displaying summary KPI cards (Total Operations, Total Logins, Last Login IP/timestamp formatted with `formatDateTimeIST`, Hardware Mutations), search/action filter controls, a refresh button, and a table of filtered audit log entries (or an empty/loading state).
- **Detailed Behavior**:
  1. Initializes `toast` via `useToast()`, and state: `loading` (`true`), `activityData` (`null`), `actionFilter` (`'All'`), and `searchTerm` (`''`).
  2. Runs a `useEffect` ([L41-L45](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserActivityModal.jsx#L41-L45)) when `user` changes; if `user` is truthy, calls `loadActivity()`.
  3. Derives `recentLogs = activityData?.recentActivity || []` and computes `filteredLogs` ([L49-L58](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserActivityModal.jsx#L49-L58)) by matching `actionFilter` against `log.action` and case-insensitively matching `searchTerm` against `log.module`, `log.description`, `log.details`, or `log.ipAddress`.
  4. Renders inline input/button handlers: search input `onChange={(e) => setSearchTerm(e.target.value)}`, action `<select>` `onChange={(e) => setActionFilter(e.target.value)}`, refresh button `onClick={loadActivity}`, and modal backdrop/close `onClick={onClose}` with `onClick={(e) => e.stopPropagation()}` on the dialog container.

##### Inner Function: `loadActivity()` — [L27-L39](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserActivityModal.jsx#L27-L39)
- **Kind**: Async Inner Helper / Event Handler
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Calls `api.getUserActivity(user._id || user.id)`.
  3. If `res && res.data` is returned, stores it via `setActivityData(res.data)`.
  4. Catches errors and displays `toast.error('Failed to load user activity history: ' + err.message)`.
  5. Resets `loading` to `false` in `finally`.

---

### `client/src/components/users/UserManagement.jsx`

[UserManagement.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx) — Primary Enterprise Role & User Access Management page component. Handles listing, searching, filtering, creating, editing, activating/deactivating, resetting passwords, deleting users, and launching permission override and activity audit modals with role-based access enforcement.

#### `UserManagement()` — [L33-L1081](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L33-L1081)
- **Kind**: React Functional Component
- **Parameters / Props**: None
- **Returns / Output**: Renders the full User Management dashboard including header actions, KPI summary cards, search and role/status filter controls, the users table with per-row action buttons, inline Create/Edit/Reset Password/Delete confirmation modals, and child modals `PermissionOverrideModal` and `UserActivityModal`.
- **Detailed Behavior**:
  1. Reads `{ user: currentUser, isSuperAdmin, isAdmin }` from `useAuth()` and `toast` from `useToast()`.
  2. Initializes state for `users`, `loading`, `searchTerm`, `roleFilter`, `statusFilter`, modal targets (`showCreateModal`, `editingUser`, `deletingUser`, `selectedUserForPermissions`, `selectedUserForActivity`, `selectedUserForResetPassword`), `resetNewPassword`, `submitting`, `createForm`, and `editForm`.
  3. Runs a `useEffect` on mount ([L85-L87](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L85-L87)) to call `loadUsers()`.
  4. Computes summary counts (`totalUsers`, `superAdminCount`, `adminCount`, `regularUserCount`, `activeCount`) ([L90-L94](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L90-L94)) and filters `users` into `filteredUsers` ([L97-L118](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L97-L118)) based on `searchTerm` (name, email, department, role, username), `roleFilter` (matching `Admin` or `IT Admin` when `'Admin'` is selected), and `statusFilter`.
  5. Enforces UI-level permissions per row (`canEditThis = isSuperAdmin || (!isTargetSuper && !isTargetAdmin)`) and conditionally renders action buttons (Activity History, Permission Overrides for `isSuperAdmin`, Reset Password, Activate/Deactivate, Edit, Delete for `isSuperAdmin`).
  6. Wires inline callbacks for search/filter controls, modal open/close buttons, form input `onChange` updates, `PermissionOverrideModal` (`onClose`, `onSuccess={loadUsers}`), and `UserActivityModal` (`onClose`).

##### Inner Function: `loadUsers()` — [L72-L83](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L72-L83)
- **Kind**: Async Inner Helper / Event Handler
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. Calls `api.getUsers()`, extracts `res?.data || (Array.isArray(res) ? res : [])`, and updates `users` state.
  3. Catches errors and displays `toast.error(err.message || 'Failed to load user list')`.
  4. Resets `loading` to `false` in `finally`.

##### Inner Function: `getRoleBadge(roleName)` — [L120-L183](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L120-L183)
- **Kind**: Inner Render Helper Function
- **Parameters / Props**:
  - `roleName` (`string`): User role or canonical role name.
- **Returns / Output**: JSX `<span>` pill badge with icon and role label (`Super Admin`, `Admin`, or `User`).
- **Detailed Behavior**:
  1. Normalizes `roleName` into `'Super Admin'`, `'Admin'` (for `'Admin'` or `'IT Admin'`), or `'User'`.
  2. Returns a styled purple badge with `ShieldCheck` for `'Super Admin'`, a blue badge with `Shield` for `'Admin'`, or a slate badge with `Users` for `'User'`.

##### Inner Function: `handleCreateSubmit(e)` — [L185-L213](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L185-L213)
- **Kind**: Async Form Submit Event Handler
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event.
- **Returns / Output**: `Promise<void>` (or toast error return early).
- **Detailed Behavior**:
  1. Prevents default form submission.
  2. Validates `createForm.name`, `createForm.email`, and `createForm.password` are non-empty; otherwise shows `toast.error`.
  3. Enforces role restriction: if `!isSuperAdmin && createForm.role !== 'User'`, aborts with `toast.error`.
  4. Sets `submitting` to `true`, calls `api.createUser(createForm)`, shows success toast, closes `showCreateModal`, resets `createForm` to defaults, and awaits `loadUsers()`.
  5. Catches errors and shows `toast.error(err.message || 'Failed to create user')`; resets `submitting` to `false` in `finally`.

##### Inner Function: `handleOpenEdit(targetUser)` — [L215-L229](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L215-L229)
- **Kind**: Event Handler
- **Parameters / Props**:
  - `targetUser` (`object`): User record selected for editing.
- **Returns / Output**: `void` (or toast error return early).
- **Detailed Behavior**:
  1. Checks authorization: if `!isSuperAdmin` and `targetUser.canonicalRole` is `'Super Admin'` or `'Admin'`, aborts with `toast.error('Forbidden: You can only edit normal User accounts.')`.
  2. Sets `editingUser` to `targetUser`.
  3. Populates `editForm` from `targetUser` (`name`, `email`, `role` defaulting via `canonicalRole || role || 'User'`, `department` defaulting to `'IT Infrastructure'`, blank `password`, and `active: targetUser.active !== false`).

##### Inner Function: `handleEditSubmit(e)` — [L231-L254](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L231-L254)
- **Kind**: Async Form Submit Event Handler
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Prevents default form submission and returns early if `!editingUser`.
  2. Rejects elevation if `!isSuperAdmin && editForm.role !== 'User'` with a `toast.error`.
  3. Sets `submitting` to `true`, clones `editForm` into `payload`, and deletes `payload.password` if blank/whitespace-only so the existing password is preserved.
  4. Calls `api.updateUser(editingUser._id || editingUser.id, payload)`, shows success toast, clears `editingUser`, and awaits `loadUsers()`.
  5. Catches errors with `toast.error(err.message || 'Failed to update user')` and resets `submitting` to `false` in `finally`.

##### Inner Function: `handleToggleActive(targetUser)` — [L256-L279](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L256-L279)
- **Kind**: Async Event Handler
- **Parameters / Props**:
  - `targetUser` (`object`): User record whose active status is being toggled.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Blocks non-Super Admins from modifying `'Super Admin'` or `'Admin'` accounts (`toast.error`).
  2. Computes `newActiveState = targetUser.active === false`.
  3. Prevents deactivating the last Super Admin (`targetUser.role === 'Super Admin' && !newActiveState && superAdminCount <= 1`).
  4. Prevents deactivating the currently logged-in user (`String(targetUser._id || targetUser.id) === String(currentUser?._id || currentUser?.id) && !newActiveState`).
  5. Calls `api.updateUser(targetUser._id || targetUser.id, { active: newActiveState })`, shows success toast, and awaits `loadUsers()`.
  6. Catches errors and displays `toast.error(err.message || 'Failed to change status')`.

##### Inner Function: `handleResetPasswordSubmit(e)` — [L281-L298](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L281-L298)
- **Kind**: Async Form Submit Event Handler
- **Parameters / Props**:
  - `e` (`React.FormEvent`): Form submission event.
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Prevents default submission.
  2. Validates `selectedUserForResetPassword` is set and `resetNewPassword` is at least 6 characters long; otherwise shows `toast.error`.
  3. Sets `submitting` to `true`, calls `api.resetPassword(selectedUserForResetPassword._id || selectedUserForResetPassword.id, resetNewPassword)`.
  4. Displays success toast, clears `selectedUserForResetPassword` (`null`) and `resetNewPassword` (`''`).
  5. Catches errors with `toast.error(err.message || 'Failed to reset password')` and resets `submitting` to `false` in `finally`.

##### Inner Function: `handleDeleteUser()` — [L300-L328](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/users/UserManagement.jsx#L300-L328)
- **Kind**: Async Event Handler
- **Parameters / Props**: None (uses `deletingUser` state)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Returns early if `!deletingUser`.
  2. Blocks non-Super Admins (`!isSuperAdmin`) with a forbidden toast error.
  3. Blocks deleting the last Super Admin (`deletingUser.role === 'Super Admin' && superAdminCount <= 1`), clearing `deletingUser` and showing a security toast error.
  4. Blocks self-deletion (`String(deletingUser._id || deletingUser.id) === String(currentUser?._id || currentUser?.id)`), clearing `deletingUser` and showing a security toast error.
  5. Sets `submitting` to `true`, calls `api.deleteUser(deletingUser._id || deletingUser.id)`, shows success toast, clears `deletingUser`, and awaits `loadUsers()`.
  6. Catches errors with `toast.error(err.message || 'Failed to delete user')` and resets `submitting` to `false` in `finally`.

---

### `client/src/components/audit/AuditLogView.jsx`

[AuditLogView.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx) implements the enterprise system audit trail viewer, providing filtered/paginated log querying, optional live background polling, Super Admin CSV export, and a field-level diff inspection modal. It enforces role-based access control via `AuthContext` so unauthorized users receive a 403 restriction screen and standard users see their personal activity stream notice.

#### `AuditLogView()` — [L34-L983](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L34-L983)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**: None
- **Returns / Output**: JSX UI rendering either a 403 "Access Restricted" card (when `!canViewAuditLogs && !isUserOnly`) or the full audit log dashboard (header controls, personal stream banner for `isUserOnly`, KPI cards, search/filter bar, paginated audit table, and an inspection modal when `selectedLog` is set).
- **Detailed Behavior**:
  - Reads `{ user, isSuperAdmin, isUserOnly, canViewAuditLogs, canExportAuditLogs }` from `useAuth()` and `toast` from `useToast()`.
  - Manages state for `logs`, `loading`, `exporting`, `livePolling`, filters (`searchTerm`, `roleFilter`, `actionFilter`, `moduleFilter`, `statusFilter`, `startDate`, `endDate`, `sortOrder`), pagination (`page`, `limit` initialized to `25`, `totalPages`, `totalCount`), and `selectedLog`.
  - Executes two `useEffect` hooks:
    - **Initial / Filter-Driven Fetch (`useEffect`, [L99-L101](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L99-L101))**: Calls `fetchLogs()` whenever `page`, `limit`, `sortOrder`, `roleFilter`, `actionFilter`, `moduleFilter`, or `statusFilter` changes.
    - **Live Stream Polling (`useEffect`, [L104-L110](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L104-L110))**: When `livePolling` is `true`, creates a `7000` ms `setInterval` calling `fetchLogs(true)` in the background and clears the interval on cleanup or when polling/filter/pagination dependencies change.
  - Inline UI handlers toggle `livePolling`, trigger manual refresh via `fetchLogs()`, update filter/date/sort state, change `page` (`Previous`/`Next` buttons clamped/guarded against `1` and `totalPages`), and open/close `selectedLog` for the detail modal.

##### Inner Functions of `AuditLogView`

###### `fetchLogs(isBackground = false)` — [L62-L97](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L62-L97)
- **Kind**: Async Inner Helper Function
- **Parameters / Props**: `isBackground` (`boolean`, default `false`) — suppresses loading spinner and error toasts during background polling.
- **Returns / Output**: `Promise<void>` (updates `logs`, `totalPages`, `totalCount`, and `loading` state).
- **Detailed Behavior**:
  - Sets `loading` to `true` if `!isBackground`.
  - Builds a `params` object containing `page`, `limit`, and `sort: sortOrder`, plus optional `search` (trimmed `searchTerm`), `role`, `action`, `module`, `status` (when not `'All'`), `startDate`, and `endDate` (when truthy).
  - Calls `await api.getAuditLogs(params)` and normalizes `res?.data` or array `res` into `list`, updating `logs`.
  - If `res?.pagination` is present, updates `totalPages` (`res.pagination.totalPages || 1`) and `totalCount` (`res.pagination.total || list.length`); otherwise sets `totalPages` to `1` and `totalCount` to `list.length`.
  - On failure, if `!isBackground`, logs a warning to the console and displays `toast.error(err.message || 'Failed to load audit logs')`.
  - Resets `loading` to `false` in `finally` if `!isBackground`.

###### `handleSearchSubmit(e)` — [L112-L116](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L112-L116)
- **Kind**: Event Handler (Form `onSubmit`)
- **Parameters / Props**: `e` (React Synthetic FormEvent)
- **Returns / Output**: `void`
- **Detailed Behavior**: Calls `e.preventDefault()`, resets `page` to `1`, and invokes `fetchLogs()` to apply the current search/date filters.

###### `handleResetFilters()` — [L118-L128](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L118-L128)
- **Kind**: Event Handler (`onClick`)
- **Parameters / Props**: None
- **Returns / Output**: `void`
- **Detailed Behavior**: Resets `searchTerm`, `startDate`, and `endDate` to `''`; resets `roleFilter`, `actionFilter`, `moduleFilter`, and `statusFilter` to `'All'`; resets `sortOrder` to `'newest'`; and resets `page` to `1`.

###### `handleExportCSV()` — [L130-L154](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L130-L154)
- **Kind**: Async Event Handler (`onClick`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void | string>` (shows toast notifications and triggers CSV download).
- **Detailed Behavior**:
  - Verifies `!canExportAuditLogs && !isSuperAdmin`; if unauthorized, returns `toast.error('Permission Denied: Only Super Administrators can export the audit trail.')`.
  - Sets `exporting` to `true`, collects active filter parameters (`search`, `role`, `action`, `module`, `status`, `startDate`, `endDate`, `sort: sortOrder`), and calls `await api.exportAuditLogsCsv(params)`.
  - Displays `toast.success('Audit trail successfully exported to CSV!')` on success, `toast.error(err.message || 'Export failed')` on error, and resets `exporting` to `false` in `finally`.

###### `getActionBadge(action = '')` — [L175-L205](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L175-L205)
- **Kind**: Inner Presentation Helper Function
- **Parameters / Props**: `action` (`string`, default `''`)
- **Returns / Output**: `{ bg: string, color: string, icon: ReactComponent, label: string }`
- **Detailed Behavior**:
  - Uppercases `action` and maps it to color-coded badge styling and a `lucide-react` icon:
    - `CREATE`, `*INWARD*`, `*ADD*` → green (`#10b981`, `PlusCircle`)
    - `UPDATE`, `*EDIT*`, `*ALLOCATE*`, `*ASSIGN*`, `*RETURN*` → blue (`#3b82f6`, `ArrowRightLeft`)
    - `DELETE`, `*REMOVE*`, `*RETIRE*` → red (`#ef4444`, `AlertTriangle`)
    - `FAILED_LOGIN`, `*DENIED*`, `*BLOCKED*`, `*UNAUTHORIZED*` → orange (`#f97316`, `AlertTriangle`)
    - `ROLE_CHANGE` → purple (`#a855f7`, `Shield`)
    - `PERMISSION_CHANGE` → indigo (`#6366f1`, `ShieldCheck`)
    - `PASSWORD_CHANGE`, `PASSWORD_RESET` → teal (`#14b8a6`, `ShieldCheck`)
    - `LOGIN`, `LOGOUT` → slate (`#94a3b8`, `ShieldCheck`)
    - `DATA_EXPORT` → emerald (`#059669`, `Download`)
    - Fallback → muted slate (`#94a3b8`, `Clock`).

###### `formatVal(val)` — [L939-L943](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/audit/AuditLogView.jsx#L939-L943)
- **Kind**: Inner Formatting Helper Function (defined inside the `oldValues`/`newValues` diff renderer)
- **Parameters / Props**: `val` (`any`)
- **Returns / Output**: JSX element (`<span>null</span>`) or `string`
- **Detailed Behavior**: Returns an italicized muted `null` `<span>` if `val` is `undefined` or `null`, `JSON.stringify(val)` if `typeof val === 'object'`, or `String(val)` otherwise.

---

### `client/src/components/inventory/InventoryView.jsx`

[InventoryView.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx) renders the central hardware inventory and lifecycle management ledger with status KPI tabs, multi-faceted filtering (status, category, plant, department, search), client-side pagination, CSV export, and row-level lifecycle action triggers.

#### `InventoryView({ assets, departments, locations, onViewDetails, onAssign, onTransfer, onReturn, onMaintenance, onMaintenanceReturn, onRetire, onInwardNew, onRefresh })` — [L50-L838](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L50-L838)
- **Kind**: React Functional Component (Default Export)
- **Parameters / Props**:
  - `assets` (`Array`, default `[]`) — list of hardware asset records.
  - `departments` (`Array`, default `[]`) — department records used to populate filter options.
  - `locations` (`Array`, default `[]`) — facility/plant records used to populate filter options.
  - `onViewDetails` (`Function`) — callback invoked as `onViewDetails(asset, 'overview')` when clicking an asset tag or View button.
  - `onAssign` (`Function`) — callback invoked with `asset` for `Available`/`In Stock` assets.
  - `onTransfer` (`Function`) — callback invoked with `asset` for `Assigned` assets.
  - `onReturn` (`Function`) — callback invoked with `asset` for `Assigned` assets.
  - `onMaintenance` (`Function`) — callback invoked with `asset` when status is not `'Under Maintenance'`.
  - `onMaintenanceReturn` (`Function`) — callback invoked with `asset` when status is `'Under Maintenance'`.
  - `onRetire` (`Function`) — accepted in props signature (not directly invoked in the component body).
  - `onInwardNew` (`Function`) — callback invoked by the `+ Inward Asset` header button when provided.
  - `onRefresh` (`Function`) — accepted in props signature (not directly invoked in the component body).
- **Returns / Output**: JSX UI containing the header with CSV export and inward actions, clickable status KPI cards (`INVENTORY_STATUSES`), filter toolbar (search input, Plant/Dept dropdowns, Reset Filters button, `CATEGORIES` filter chips), paginated asset table, and pagination controls.
- **Detailed Behavior**:
  - Maintains state for `selectedStatus` (`'all'`), `selectedCategory` (`'All'`), `selectedPlant` (`'All'`), `selectedDept` (`'All'`), `searchTerm` (`''`), and `currentPage` (`1`), with fixed `itemsPerPage = 15`.
  - Computes derived datasets via five `useMemo` hooks:
    - **`statusCounts` (`useMemo`, [L74-L87](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L74-L87))**: Counts total `assets` under `'all'` and per status in `INVENTORY_STATUSES` (treating both `'Available'` and `'In Stock'` as `'Available'`, and matching all other statuses case-insensitively).
    - **`plantOptions` (`useMemo`, [L90-L99](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L90-L99))**: Collects unique, sorted plant names from `asset.plant` and `location.name`.
    - **`deptOptions` (`useMemo`, [L102-L111](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L102-L111))**: Collects unique, sorted department names from `asset.department` and `department.name`.
    - **`filteredAssets` (`useMemo`, [L114-L173](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L114-L173))**: Filters `assets` by `selectedStatus`, `selectedCategory` (matching `asset.category || asset.deviceType`, with special handling for `'Power / UPS'` checking `'Power'` or `'UPS'`), `selectedPlant`, `selectedDept`, and `searchTerm` (case-insensitive substring match against `assetNo`, `sr`, `make`, `model`, `userName`, `empCode`, `ipAddress`, `hostName`).
    - **`paginatedAssets` (`useMemo`, [L177-L180](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L177-L180))**: Slices `filteredAssets` for the active `currentPage` (`15` items per page), paired with `totalPages = Math.max(1, Math.ceil(filteredAssets.length / itemsPerPage))`.
  - Inline UI handlers reset `currentPage` to `1` whenever status tabs, search text, Plant/Dept dropdowns, category chips, or "Reset Filters" are changed, and paginate between `1` and `totalPages`.

##### Inner Functions of `InventoryView`

###### `handleExportCSV()` — [L182-L227](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L182-L227)
- **Kind**: Event Handler (`onClick`)
- **Parameters / Props**: None
- **Returns / Output**: `void | string` (triggers browser CSV download and displays toast notification).
- **Detailed Behavior**:
  - Checks if `filteredAssets.length === 0`; if empty, exits early with `toast.warning('No assets match current filters to export.')`.
  - Maps `filteredAssets` into 14 columns (`Asset Tag`, `Serial Number`, `Category`, `Device Type`, `Make`, `Model`, `Status`, `Condition`, `Plant`, `Department`, `Custodian`, `Employee Code`, `Purchase Date`, `Warranty End Date`), formatting date fields with `new Date(...).toLocaleDateString()` and quoting every cell.
  - Builds a `data:text/csv;charset=utf-8,` URI, creates a temporary `<a>` element with `download` set to ``Inventory_${selectedStatus}_${Date.now()}.csv``, programmatically clicks it, and calls `toast.success(`Exported ${filteredAssets.length} assets to CSV`)`.

###### `getStatusBadge(status)` — [L229-L256](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/inventory/InventoryView.jsx#L229-L256)
- **Kind**: Inner Presentation Helper Function
- **Parameters / Props**: `status` (`string`)
- **Returns / Output**: `{ bg: string, color: string, text: string }`
- **Detailed Behavior**:
  - Lowercases `status` and returns `{ bg, color, text }` badge styles for `'available'` / `'in stock'` (`#34d399`, `'Available'`), `'assigned'` (`#38bdf8`, `'Assigned'`), `'reserved'` (`#60a5fa`, `'Reserved'`), substrings `'maintenance'` / `'repair'` (`#fbbf24`, `'Maintenance'`), `'qc'` (`#f97316`, `'Under QC'`), `'damaged'` (`#ef4444`, `'Damaged'`), `'retired'` (`#94a3b8`, `'Retired'`), `'disposed'` / `'scrapped'` (`#64748b`, `'Disposed'`), or a neutral fallback (`#94a3b8`, `status || 'Unknown'`).

---

### `client/src/components/settings/SettingsView.jsx`

[SettingsView.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx) provides the Enterprise Master Data & Dropdown Settings interface along with SMTP email configuration for OTP delivery. It manages client-side state for plants, departments, asset categories, hardware manufacturers/brands, asset lifecycle statuses, and encrypted SMTP settings, syncing them with backend API endpoints.

#### `SettingsView({ onRefreshMaster })` — [L25-L977](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L25-L977)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `onRefreshMaster` (`Function`, optional): Callback invoked after master settings are successfully saved to refresh master data across the parent application.
- **Returns / Output**: Renders a tabbed settings page (`plants`, `departments`, `categories`, `makes`, `statuses`, and `smtp`) with a top "Save Changes" action bar (hidden on the `smtp` tab), forms to add new master entries, tabular/pill lists with inline deletion controls, a read-only status reference table, and an SMTP configuration + test-email panel.
- **Detailed Behavior**:
  1. Initializes toast notifications via `useToast()` and manages UI state (`activeTab` defaulting to `'plants'`, `loading`, `saving`).
  2. Initializes default master data arrays in component state for `plants`, `departments`, `categories`, `makes`, and `statuses`, alongside form input states (`newPlant`, `newDept`, `newCat`, `newMake`).
  3. Initializes SMTP configuration state (`smtpConfig`), `smtpTestEmail`, `showSmtpPass`, `savingSmtp`, and `testingSmtp`.
  4. Fetches persisted master and SMTP settings on mount via `useEffect` calling `loadSettings()`.
  5. Renders inline JSX handlers for:
     - Switching tabs (`setActiveTab(tab.id)` at [L339](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L339)).
     - Deleting a plant ([L442-L445](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L442-L445)), department ([L516-L519](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L516-L519)), category ([L622-L625](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L622-L625)), or brand ([L693-L696](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L693-L696)) from local state with an informational toast (`toast.info(...)`).
     - Updating controlled inputs (uppercasing `newPlant.code` at [L401](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L401) and `newDept.code` at [L487](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L487)).
     - Applying SMTP quick presets for Gmail, Office 365/Outlook, and Zoho Mail ([L795](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L795), [L802](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L802), [L809](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L809)), synchronizing `secure` to `portVal === 465` on port change ([L833-L836](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L833-L836)), and toggling password visibility ([L867](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L867)).

##### Inner Function: `loadSettings()` — [L123-L160](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L123-L160)
- **Kind**: Async Inner Helper Function (of `SettingsView`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>` (updates component state)
- **Detailed Behavior**:
  1. Sets `loading` to `true`.
  2. If `api.getMasterSettings` exists, awaits `api.getMasterSettings()` and replaces `plants`, `departments`, `statuses`, `categories`, and `makes` when each returned array is non-empty.
  3. If `api.getSmtpSettings` exists, awaits `api.getSmtpSettings()` inside a nested `try/catch` (silently ignoring authorization errors for non-Super Admin users). Updates `smtpConfig` with normalized values, masking any existing password as `'••••••••'` when `smtp.hasPassword` is truthy, and pre-populates `smtpTestEmail` with `smtp.user` if present.
  4. On outer error, logs a warning (`console.warn('Using default master settings:', err)`).
  5. In `finally`, resets `loading` to `false`.

##### Hook: `useEffect` (Initial Settings Fetch) — [L162-L164](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L162-L164)
- **Kind**: React Effect Hook (inside `SettingsView`)
- **Parameters / Props**: Dependency array `[]`
- **Returns / Output**: None
- **Detailed Behavior**: Invokes `loadSettings()` once on component mount.

##### Inner Function: `handleSaveAll()` — [L167-L187](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L167-L187)
- **Kind**: Async Event Handler (inner function of `SettingsView`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `saving` to `true`.
  2. Builds `payload` containing `{ plants, departments, statuses, categories, makes }`.
  3. If `api.updateMasterSettings` is defined, awaits `api.updateMasterSettings(payload)`.
  4. Shows a success toast via `toast.success(...)` and invokes `onRefreshMaster()` if provided.
  5. On failure, displays `toast.error(err.message, 'Failed to save settings')`.
  6. Resets `saving` to `false` in `finally`.

##### Inner Function: `handleAddPlant(e)` — [L190-L196](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L190-L196)
- **Kind**: Form Submit Event Handler (inner function of `SettingsView`)
- **Parameters / Props**: `e` (`Event`)
- **Returns / Output**: `void`
- **Detailed Behavior**: Prevents default form submission, returns early if `newPlant.name.trim()` is empty, appends a shallow copy of `newPlant` to `plants`, resets `newPlant` to empty strings, and triggers `toast.success(...)` reminding the user to click "Save Changes".

##### Inner Function: `handleAddDept(e)` — [L198-L204](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L198-L204)
- **Kind**: Form Submit Event Handler (inner function of `SettingsView`)
- **Parameters / Props**: `e` (`Event`)
- **Returns / Output**: `void`
- **Detailed Behavior**: Prevents default form submission, returns early if `newDept.name.trim()` is empty, appends a shallow copy of `newDept` to `departments`, resets `newDept` to `{ name: '', code: '' }`, and shows a success toast.

##### Inner Function: `handleAddCat(e)` — [L206-L212](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L206-L212)
- **Kind**: Form Submit Event Handler (inner function of `SettingsView`)
- **Parameters / Props**: `e` (`Event`)
- **Returns / Output**: `void`
- **Detailed Behavior**: Prevents default form submission, returns early if `newCat.name.trim()` is empty, appends a shallow copy of `newCat` to `categories`, resets `newCat` to `{ name: '', group: 'Computing', description: '' }`, and shows a success toast.

##### Inner Function: `handleAddMake(e)` — [L214-L221](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L214-L221)
- **Kind**: Form Submit Event Handler (inner function of `SettingsView`)
- **Parameters / Props**: `e` (`Event`)
- **Returns / Output**: `void` (or toast ID when duplicate warning is returned)
- **Detailed Behavior**: Prevents default form submission, returns early if `newMake.trim()` is empty, checks `makes.includes(newMake.trim())` and returns `toast.warning('Brand already exists in list')` if duplicated, otherwise appends the trimmed string to `makes`, clears `newMake`, and displays a success toast.

##### Inner Function: `handleSaveSmtp(e)` — [L223-L248](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L223-L248)
- **Kind**: Async Form Submit Event Handler (inner function of `SettingsView`)
- **Parameters / Props**: `e` (`Event`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Prevents default form submission and sets `savingSmtp` to `true`.
  2. Calls `api.updateSmtpSettings` with `host`, `port` (`Number(smtpConfig.port) || 587`), `secure` (`Boolean(...)`), `user`, `pass`, `from` (falling back to `smtpConfig.user`), and `enabled`.
  3. Merges `res.data` into `smtpConfig`, replacing `pass` with `'••••••••'` if `saved.hasPassword` is truthy (or `''` otherwise).
  4. Displays `toast.success(res.message || 'SMTP settings saved!')`; on error, displays `toast.error(err.message || 'Failed to save SMTP settings')`.
  5. Resets `savingSmtp` to `false` in `finally`.

##### Inner Function: `handleTestSmtp()` — [L250-L268](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/settings/SettingsView.jsx#L250-L268)
- **Kind**: Async Click Event Handler (inner function of `SettingsView`)
- **Parameters / Props**: None
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Sets `testingSmtp` to `true`.
  2. Calls `api.testSmtpSettings` with current `smtpConfig` fields (`host`, `port`, `secure`, `user`, `pass`, `from` defaulting to `smtpConfig.user`) and `testEmail` (`smtpTestEmail || smtpConfig.user`).
  3. Displays `toast.success(res.message || 'SMTP verified and test email sent!')`; on failure, displays `toast.error(err.message || 'SMTP test failed')`.
  4. Resets `testingSmtp` to `false` in `finally`.

---

### `client/src/components/warranty/WarrantyView.jsx`

[WarrantyView.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx) implements the OEM Warranty & AMC Expiration Monitor dashboard. It categorizes assets into warranty expiration buckets (expired, `<= 30d`, `31–60d`, `61–90d`, `> 90d` active), provides multi-faceted filtering, pagination, CSV export, and row-level inspection/extension triggers.

#### `WarrantyView({ assets = [], onViewDetails, onEditAsset })` — [L20-L626](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L20-L626)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `assets` (`Array<Object>`, default `[]`): List of asset objects inspected for warranty fields (`warrantyEndDate`, `warrantyStartDate`, `warrantyDetails`, `assetNo`, `sr`, `make`, `model`, `category`, `deviceType`, `plant`, `userName`, `vendor`, `vendorName`).
  - `onViewDetails` (`Function`, optional): Callback invoked with `(asset, 'warranty')` when clicking an asset tag or the view icon button.
  - `onEditAsset` (`Function`, optional): Callback invoked with `(asset)` when clicking the "Extend" button (rendered only when `onEditAsset` is truthy).
- **Returns / Output**: Renders the warranty header with an "Export Schedule" button, 6 interactive KPI bucket cards, a search/category/plant filter bar with a conditional "Reset Filters" button, a paginated 15-rows-per-page warranty table, and Previous/Next pagination controls.
- **Detailed Behavior**:
  1. Initializes toast helper (`useToast()`), filter states (`selectedBucket`, `selectedCategory`, `selectedPlant`, `searchTerm`), `currentPage` (`1`), constant `itemsPerPage` (`15`), and current timestamp `now = new Date()`.
  2. Computes summary counts, dropdown filter options, filtered records, and paginated slice using `useMemo`.
  3. Renders inline JSX event handlers for:
     - Clicking any KPI card to set `selectedBucket` and reset `currentPage` to `1` ([L281-L284](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L281-L284)).
     - Updating or clearing `searchTerm` ([L338-L341](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L338-L341), [L348-L351](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L348-L351)), changing `selectedCategory` ([L377-L380](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L377-L380)), changing `selectedPlant` ([L397-L400](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L397-L400)), and resetting all filters ([L416-L422](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L416-L422)).
     - Triggering `onViewDetails(asset, 'warranty')` from the Asset Tag button ([L473](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L473)) and Eye icon button ([L546](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L546)), and `onEditAsset(asset)` from the Extend button ([L555](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L555)).
     - Stepping `currentPage` via Previous ([L603](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L603)) and Next ([L615](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L615)) pagination buttons.

##### Inner Function: `getWarrantyInfo(asset)` — [L36-L57](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L36-L57)
- **Kind**: Arrow-Function Helper (inner function of `WarrantyView`)
- **Parameters / Props**: `asset` (`Object`)
- **Returns / Output**: `{ status: string, days: number | null, label: string }`
- **Detailed Behavior**:
  1. Returns `{ status: 'none', days: null, label: 'No Warranty Record' }` if `asset.warrantyEndDate` is falsy.
  2. Parses `asset.warrantyEndDate` into a `Date`; if invalid (`isNaN(end.getTime())`), returns `{ status: 'none', days: null, label: 'Invalid Date' }`.
  3. Computes `diffDays = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))`.
  4. Maps `diffDays` into status buckets: `< 0` -> `'expired'`, `<= 30` -> `'30d'` (`Critical`), `<= 60` -> `'60d'`, `<= 90` -> `'90d'`, and `> 90` -> `'active'`.

##### Hook: `metrics` (`useMemo`) — [L60-L81](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L60-L81)
- **Kind**: Memoized Computation Hook (`useMemo`, inside `WarrantyView`)
- **Parameters / Props**: Depends on `[assets]`
- **Returns / Output**: `{ totalRecorded, expired, in30, in60, in90, active }` (numeric counts)
- **Detailed Behavior**: Iterates through `assets`, evaluates `getWarrantyInfo(a)` for each asset, and aggregates counts for every asset whose `status !== 'none'`.

##### Hook: `plantOptions` (`useMemo`) — [L84-L90](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L84-L90)
- **Kind**: Memoized Computation Hook (`useMemo`, inside `WarrantyView`)
- **Parameters / Props**: Depends on `[assets]`
- **Returns / Output**: `Array<string>` (sorted unique plant names)
- **Detailed Behavior**: Collects all truthy `a.plant` values into a `Set` and returns them as a sorted array.

##### Hook: `categoryOptions` (`useMemo`) — [L93-L100](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L93-L100)
- **Kind**: Memoized Computation Hook (`useMemo`, inside `WarrantyView`)
- **Parameters / Props**: Depends on `[assets]`
- **Returns / Output**: `Array<string>` (sorted unique category/deviceType names)
- **Detailed Behavior**: Collects truthy `a.category || a.deviceType` values into a `Set` and returns them as a sorted array.

##### Hook: `filteredAssets` (`useMemo`) — [L103-L150](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L103-L150)
- **Kind**: Memoized Computation Hook (`useMemo`, inside `WarrantyView`)
- **Parameters / Props**: Depends on `[assets, selectedBucket, selectedCategory, selectedPlant, searchTerm]`
- **Returns / Output**: `Array<Object>` (filtered assets matching active bucket, category, plant, and search query)
- **Detailed Behavior**:
  1. Computes `info = getWarrantyInfo(asset)`.
  2. Filters by `selectedBucket` (matching exact bucket `'30d'`, `'60d'`, `'90d'`, `'expired'`, `'active'`, or excluding `'none'` when `selectedBucket === 'all'`).
  3. Filters by `selectedCategory` (matching `asset.category || asset.deviceType || ''` when not `'All'`) and `selectedPlant` (when not `'All'`).
  4. When `searchTerm.trim()` is non-empty, performs a case-insensitive substring match against `assetNo`, `sr`, `make`, `model`, `vendor || vendorName`, and `userName`.

##### Hook: `paginatedAssets` (`useMemo`) — [L154-L157](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L154-L157)
- **Kind**: Memoized Computation Hook (`useMemo`, inside `WarrantyView`)
- **Parameters / Props**: Depends on `[filteredAssets, currentPage]`
- **Returns / Output**: `Array<Object>` (current page slice of up to 15 assets)
- **Detailed Behavior**: Calculates `start = (currentPage - 1) * itemsPerPage` and returns `filteredAssets.slice(start, start + itemsPerPage)`.

##### Inner Function: `handleExportCSV()` — [L159-L205](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L159-L205)
- **Kind**: Click Event Handler (inner function of `WarrantyView`)
- **Parameters / Props**: None
- **Returns / Output**: `void` (or toast ID on empty export warning)
- **Detailed Behavior**:
  1. Checks if `filteredAssets.length === 0`; if empty, returns `toast.warning('No warranty records match current filters')`.
  2. Defines 13 CSV headers (`Asset Tag` through `Warranty Details`) and maps each filtered asset with `getWarrantyInfo(a)` to a row array (formatting start/end dates via `toLocaleDateString()` and defaulting custodian to `'Unassigned'` and remaining days to `'N/A'`).
  3. Wraps each cell value in double quotes, joins rows into a `data:text/csv;charset=utf-8,` URI, creates a temporary `<a>` element with `download = \`Warranty_Schedule_${selectedBucket}_${Date.now()}.csv\``, clicks it programmatically to trigger download, and shows `toast.success(...)`.

##### Inner Function: `getBadgeForStatus(info)` — [L207-L224](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/warranty/WarrantyView.jsx#L207-L224)
- **Kind**: Arrow-Function Helper (inner function of `WarrantyView`)
- **Parameters / Props**: `info` (`{ status: string, days: number | null, label: string }`)
- **Returns / Output**: `{ bg: string, color: string, border: string }`
- **Detailed Behavior**: Maps `info.status` (`'expired'`, `'30d'`, `'60d'`, `'90d'`, `'active'`, or fallback default) to an object of translucent background, foreground text, and border hex/rgba color tokens for the table status badge.

---

### `client/src/components/network/NetworkManagement.jsx`

[NetworkManagement.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/network/NetworkManagement.jsx) renders the infrastructure hardware and network rack inventory view, displaying registered network devices in a table and providing a modal form to register new nodes via the API.

#### `NetworkManagement({ devices = [], onRefresh })` — [L15-L355](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/network/NetworkManagement.jsx#L15-L355)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `devices` (`Array<Object>`, default `[]`): List of network device objects containing fields such as `_id`, `hostname`, `deviceType`, `ipAddress`, `managementIp`, `macAddress`, `vendor`, `model`, `firmwareVersion`, `location`, `rack`, `uPosition`, and `status`.
  - `onRefresh` (`Function | undefined`): Optional callback invoked after a new device is successfully created.
- **Returns / Output**: JSX rendering a page header with an "Add Network Node" button, a 9-column inventory table (or an empty-state placeholder when `devices.length === 0`), and a conditional modal dialog for registering a new network node.
- **Detailed Behavior**:
  1. Initializes toast notifications via `useToast()` and manages three pieces of local state with `useState`: `showAddModal` (`false`), `newDev` (pre-populated defaults: `deviceType: 'Switch'`, `vendor: 'Cisco'`, `model: 'Catalyst 9300'`, `firmwareVersion: 'v17.9'`, `location: 'Vitromed HQ - Delhi NCR'`, `rack: 'Rack-A01'`, `uPosition: 'U40'`, `status: 'Online'`, and empty strings for `hostname`, `ipAddress`, `managementIp`, `macAddress`, `serialNumber`), and `submitting` (`false`).
  2. Renders the header and an "Add Network Node" button whose `onClick` handler sets `showAddModal` to `true`.
  3. Renders the devices table: displays an empty-state row when `devices.length === 0`, or maps over `devices` to render each node's hostname, device type badge, production IP, management IP (fallback `'—'`), MAC address (fallback `'—'`), vendor/model with firmware version (fallback `'Latest'`), facility location, rack/U-position badge, and `Online`/offline status badge.
  4. When `showAddModal` is `true`, renders a modal overlay (`onClick={() => setShowAddModal(false)}`) and modal dialog (`onClick={(e) => e.stopPropagation()}`), a close button, and a form bound to `handleCreate` with controlled inputs (`onChange` handlers updating `newDev`) for `hostname` (required), `deviceType`, `ipAddress` (required), `managementIp`, `vendor`, `model`, `rack`, and `uPosition`, plus Cancel (`onClick={() => setShowAddModal(false)}`) and submit buttons disabled while `submitting` is `true`.

##### Inner Function: `handleCreate(e)` — [L35-L63](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/network/NetworkManagement.jsx#L35-L63)
- **Kind**: Async Event Handler (inner function of `NetworkManagement`)
- **Parameters / Props**: `e` (React `FormEvent` from `<form onSubmit={handleCreate}>`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` to prevent page reload and sets `submitting` to `true`.
  2. Calls `await api.createNetworkDevice(newDev)` to persist the new network node.
  3. On success, triggers `toast.success(\`Network node "${newDev.hostname}" registered!\`, 'Network Device Added')`, closes the modal (`setShowAddModal(false)`), resets `newDev` to its initial default object, and calls `onRefresh()` if provided.
  4. On error, triggers `toast.error(err.message, 'Registration Failed')`.
  5. In the `finally` block, resets `submitting` to `false`.

---

### `client/src/components/software/SoftwareManagement.jsx`

[SoftwareManagement.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/software/SoftwareManagement.jsx) provides the Software Asset Management (SAM) dashboard, summarizing license seat metrics, listing registered software packages with utilization bars and renewal warnings, and offering a modal to register new licenses.

#### `SoftwareManagement({ software = [], onRefresh })` — [L15-L376](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/software/SoftwareManagement.jsx#L15-L376)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `software` (`Array<Object>`, default `[]`): List of software license objects containing fields such as `_id`, `softwareName`, `version`, `vendor`, `licenseType`, `licenseKey`, `licenseCount`, `usedLicenses`, `cost`, and `expiryDate`.
  - `onRefresh` (`Function | undefined`): Optional callback invoked after a new software license is registered.
- **Returns / Output**: JSX rendering a page header with an "Add License" button, three summary metric cards, a 9-column software inventory table (or empty-state message), and a conditional "Register Software License" modal.
- **Detailed Behavior**:
  1. Initializes `toast = useToast()` and local state via `useState`: `showAddModal` (`false`), `newSoft` (defaults: `softwareName: ''`, `version: '1.0'`, `vendor: ''`, `licenseType: 'Subscription / Cloud'`, `licenseKey: ''`, `licenseCount: 10`, `usedLicenses: 0`, `cost: 0`, `expiryDate: ''`), and `submitting` (`false`).
  2. Computes portfolio totals via `.reduce()` over `software`: `totalPurchased` (sum of `licenseCount || 0`), `totalAllocated` (sum of `usedLicenses || 0`), and `totalInvestment` (sum of `cost || 0`).
  3. Renders three metric cards showing `totalPurchased` seats across `software.length` packages, `totalAllocated` active seats with rounded utilization percentage (`0%` if `totalPurchased === 0`), and active package count (`software.length`).
  4. Renders the software table: shows an empty-state row when `software.length === 0`, or maps over `software` calculating `used`, `total` (`s.licenseCount || 1`), `available` (`Math.max(0, total - used)`), `pct` (`Math.min(100, Math.round((used / total) * 100))`), and `isExpiringSoon` (`true` when `expiryDate` is between 0 and 30 days from now). Displays truncated `licenseKey` (`first 8 chars + '...'` or `'Pre-Activated'`), utilization progress bar (amber if `pct > 85`, green otherwise), and formatted `expiryDate` or `'Perpetual'`.
  5. When `showAddModal` is `true`, renders the backdrop (`onClick={() => setShowAddModal(false)}`), modal container (`onClick={(e) => e.stopPropagation()}`), close button, and form bound to `handleCreate` with controlled `onChange` handlers updating `newSoft` (`licenseCount` parsed via `parseInt(e.target.value) || 1`) for `softwareName` (required), `vendor`, `version`, `licenseCount` (required, `min={1}`), `expiryDate`, and `licenseKey`.

##### Inner Function: `handleCreate(e)` — [L31-L55](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/software/SoftwareManagement.jsx#L31-L55)
- **Kind**: Async Event Handler (inner function of `SoftwareManagement`)
- **Parameters / Props**: `e` (React `FormEvent` from `<form onSubmit={handleCreate}>`)
- **Returns / Output**: `Promise<void>`
- **Detailed Behavior**:
  1. Calls `e.preventDefault()` and sets `submitting` to `true`.
  2. Calls `await api.createSoftware(newSoft)` to create the software license record.
  3. On success, displays `toast.success(\`License for "${newSoft.softwareName}" registered!\`, 'Software Registered')`, closes the modal (`setShowAddModal(false)`), resets `newSoft` to its default values, and invokes `onRefresh()` if provided.
  4. On error, displays `toast.error(err.message, 'Registration Failed')`.
  5. In `finally`, sets `submitting` back to `false`.

---

### `client/src/components/reports/ReportsView.jsx`

[ReportsView.jsx](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/reports/ReportsView.jsx) exports the `REPORT_TYPES` configuration array (12 report definitions) and the `ReportsView` component, which allows users to switch between ITAM compliance report categories, preview matching hardware asset records, print the view, or export the filtered dataset to CSV.

#### `ReportsView({ assets = [], software = [], maintenance = [] })` — [L27-L279](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/reports/ReportsView.jsx#L27-L279)
- **Kind**: React Functional Component (default export)
- **Parameters / Props**:
  - `assets` (`Array<Object>`, default `[]`): Hardware asset records used to populate and filter report rows (`_id`, `assetNo`, `sr`, `make`, `model`, `deviceType`, `status`, `userName`, `department`, `plant`, `purchaseDate`, `warrantyEndDate`).
  - `software` (`Array<Object>`, default `[]`): Accepted prop (not referenced in component logic).
  - `maintenance` (`Array<Object>`, default `[]`): Accepted prop (not referenced in component logic).
- **Returns / Output**: JSX rendering the reports header with Print and Export CSV action buttons, a clickable grid of `REPORT_TYPES` cards, and a data table displaying the filtered `reportData` records.
- **Detailed Behavior**:
  1. Initializes `toast = useToast()` and `selectedReport` state via `useState('all-inventory')`.
  2. Computes `reportData = getReportData()` and resolves the active metadata object `currentRep` from `REPORT_TYPES.find((r) => r.id === selectedReport) || REPORT_TYPES[0]`.
  3. Renders the header with "Print Report" (`onClick={handlePrint}`) and "Export CSV" (`onClick={handleExportCSV}`) buttons.
  4. Maps over `REPORT_TYPES` to render selectable category cards; clicking any card invokes `onClick={() => setSelectedReport(rep.id)}` and highlights the active selection with focus border styling and a checkmark icon.
  5. Renders the report header showing `currentRep.title` and record count (`reportData.length`), followed by an 8-column table (or an empty-state placeholder if `reportData.length === 0`) mapping each asset in `reportData` to its tag (`a.assetNo || 'AST-N/A'`), serial number, make/model, device type, status badge, custodian (`a.userName || 'Unassigned'`), department, and plant facility.

##### Inner Function: `getReportData()` — [L31-L49](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/reports/ReportsView.jsx#L31-L49)
- **Kind**: Helper Function (inner function of `ReportsView`)
- **Parameters / Props**: None (reads `selectedReport` and `assets` from component scope)
- **Returns / Output**: `Array<Object>` — filtered subset of `assets` matching `selectedReport`.
- **Detailed Behavior**:
  1. Switches on `selectedReport`:
     - `'available'`: filters `assets` where `status` is `'Available'` or `'In Stock'`.
     - `'assigned'`: filters `assets` where `status` is `'Assigned'`.
     - `'retired'`: filters `assets` where `status` is `'Retired'` or `'Disposed'`.
     - `'lost'`: filters `assets` where `status` is `'Lost'` or `'Stolen'`.
     - `'warranty'`: computes a cutoff date 60 days from now and filters `assets` that have `warrantyEndDate` on or before that date (`new Date(a.warrantyEndDate) <= in60Days`).
     - `default`: returns the full `assets` array unfiltered.

##### Inner Function: `handleExportCSV()` — [L54-L89](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/reports/ReportsView.jsx#L54-L89)
- **Kind**: Event Handler (inner function of `ReportsView`)
- **Parameters / Props**: None
- **Returns / Output**: `void` (returns early with a toast ID if `reportData.length === 0`)
- **Detailed Behavior**:
  1. Checks if `reportData.length === 0`; if empty, calls `toast.warning('No data entries to export in this report')` and exits.
  2. Defines CSV column headers (`Asset Tag`, `Serial No`, `Type`, `Make`, `Model`, `Status`, `Custodian`, `Department`, `Location`, `Purchase Date`) and maps each item in `reportData` to a corresponding row array (defaulting custodian to `'Unassigned'` and formatting `purchaseDate` via `toLocaleDateString()` when present).
  3. Wraps each cell value in double quotes, joins rows with commas and newlines, prepends `'data:text/csv;charset=utf-8,'`, and encodes the URI.
  4. Dynamically creates an `<a>` element, sets `download` to ``Vitromed_${selectedReport}_Report_${Date.now()}.csv``, triggers `link.click()`, and shows `toast.success('Report CSV exported successfully')`.

##### Inner Function: `handlePrint()` — [L91-L93](file:///D:/User%20Data/Desktop/asset-mgmt/client/src/components/reports/ReportsView.jsx#L91-L93)
- **Kind**: Event Handler (inner function of `ReportsView`)
- **Parameters / Props**: None
- **Returns / Output**: `void`
- **Detailed Behavior**:
  1. Invokes `window.print()` to open the browser print dialog for the current report view.
