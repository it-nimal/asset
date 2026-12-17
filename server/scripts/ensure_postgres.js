import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PG_CTL_PATH =
  process.env.PG_CTL_PATH || 'C:\\Program Files\\PostgreSQL\\18\\bin\\pg_ctl.exe';
const PG_DATA_DIR = process.env.PG_DATA_DIR || 'C:\\Users\\IT\\datbase\\pg5434';
const PG_LOG_FILE = process.env.PG_LOG_FILE || 'C:\\Users\\IT\\datbase\\pg5434.log';
const EXPECTED_PORT = '5434';

/**
 * Check whether DATABASE_URL targets the local pg5434 PostgreSQL instance.
 */
function shouldManageLocalPg5434() {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) return true;

  try {
    const parsed = new URL(rawUrl);
    const localHosts = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
    const port = parsed.port || '5432';
    return localHosts.has(parsed.hostname) && port === EXPECTED_PORT;
  } catch {
    return true;
  }
}

/**
 * Ensure the local pg5434 PostgreSQL cluster is running before server startup.
 */
function ensurePostgres() {
  if (!shouldManageLocalPg5434()) {
    console.log('[PostgreSQL] DATABASE_URL does not target local port 5434; skipping local pg5434 startup.');
    return;
  }

  if (process.platform !== 'win32') {
    console.log('[PostgreSQL] Non-Windows environment detected; skipping local pg5434 startup.');
    return;
  }

  if (!fs.existsSync(PG_CTL_PATH) || !fs.existsSync(PG_DATA_DIR)) {
    console.warn(
      `[PostgreSQL] Skipping auto-start (missing ${!fs.existsSync(PG_CTL_PATH) ? PG_CTL_PATH : PG_DATA_DIR}).`
    );
    return;
  }

  const statusResult = spawnSync(PG_CTL_PATH, ['-D', PG_DATA_DIR, 'status'], {
    encoding: 'utf8',
    windowsHide: true,
  });

  if (statusResult.status === 0) {
    console.log('[PostgreSQL] Local cluster (pg5434) is already running.');
    return;
  }

  console.log('[PostgreSQL] Starting local cluster (pg5434)...');
  // Use stdio: 'ignore' so spawnSync does not hang on pipe handles inherited by the background postgres daemon.
  const startResult = spawnSync(
    PG_CTL_PATH,
    ['-D', PG_DATA_DIR, '-l', PG_LOG_FILE, 'start'],
    {
      stdio: 'ignore',
      windowsHide: true,
    }
  );

  if (startResult.status === 0) {
    console.log('[PostgreSQL] Local cluster (pg5434) started.');
    return;
  }

  const details = [
    startResult.error?.message,
    startResult.status !== null ? `pg_ctl exited with code ${startResult.status}` : null,
    fs.existsSync(PG_LOG_FILE) ? `Check PostgreSQL log: ${PG_LOG_FILE}` : null,
  ]
    .filter(Boolean)
    .join('\n')
    .trim();
  console.error(`[PostgreSQL] Failed to start local cluster (pg5434): ${details}`);
  process.exit(1);
}

ensurePostgres();
