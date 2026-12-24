import crypto from 'crypto';
import nodemailer from 'nodemailer';
import MasterSetting from '../models/MasterSetting.js';
import { getJwtSecret } from '../middleware/auth.js';

const SMTP_SETTING_KEY = 'smtp_config';

function resolveSmtpSecure(port, secure) {
  const parsedPort = parseInt(port, 10) || 587;
  if (parsedPort === 465) return true;
  if (parsedPort === 587) return false;
  return secure !== undefined ? Boolean(secure) : false;
}

function getEncryptionKey() {
  return crypto.createHash('sha256').update(getJwtSecret()).digest();
}

function encryptSecret(plainText) {
  if (!plainText) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptSecret(payload) {
  if (!payload || typeof payload !== 'string') return '';
  const parts = payload.split(':');
  if (parts.length !== 3) return '';
  try {
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getEncryptionKey(),
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
}

function readEnvSmtpConfig() {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = parseInt(process.env.SMTP_PORT || '587', 10) || 587;
  const secure = resolveSmtpSecure(port, String(process.env.SMTP_SECURE || '').toLowerCase() === 'true');
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.SMTP_FROM || user || '').trim();
  const enabled = Boolean(host && user && pass);
  return { host, port, secure, user, pass, from, enabled, source: enabled ? 'env' : 'none' };
}

/**
 * Resolves active SMTP configuration from DB (priority) or environment variables.
 */
export async function getSmtpConfig() {
  try {
    const doc = await MasterSetting.findOne({ key: SMTP_SETTING_KEY });
    const raw = doc?.categories;
    if (raw && typeof raw === 'object' && !Array.isArray(raw) && raw.host) {
      const port = parseInt(raw.port, 10) || 587;
      const pass = raw.passEncrypted ? decryptSecret(raw.passEncrypted) : '';
      return {
        host: String(raw.host || '').trim(),
        port,
        secure: resolveSmtpSecure(port, raw.secure),
        user: String(raw.user || '').trim(),
        pass,
        from: String(raw.from || raw.user || '').trim(),
        enabled: raw.enabled !== false,
        source: 'database',
      };
    }
  } catch {
    // Fall back to environment variables if DB read fails
  }
  return readEnvSmtpConfig();
}

/**
 * Returns sanitized SMTP configuration safe to send to Super Admin UI.
 */
export async function getPublicSmtpConfig() {
  const cfg = await getSmtpConfig();
  return {
    host: cfg.host || '',
    port: cfg.port || 587,
    secure: Boolean(cfg.secure),
    user: cfg.user || '',
    hasPassword: Boolean(cfg.pass),
    from: cfg.from || '',
    enabled: Boolean(cfg.enabled),
    configured: Boolean(cfg.enabled && cfg.host && cfg.user && cfg.pass),
    source: cfg.source,
  };
}

/**
 * Persists SMTP configuration into PostgreSQL MasterSetting with encrypted password.
 */
export async function saveSmtpConfig({ host, port, secure, user, pass, from, enabled = true }) {
  const existing = await getSmtpConfig();
  const cleanHost = String(host || '').trim();
  const cleanUser = String(user || '').trim();
  const parsedPort = parseInt(port, 10) || 587;
  const cleanFrom = String(from || cleanUser || '').trim();

  const resolvedPass =
    pass && pass !== '••••••••' ? String(pass) : existing.source === 'database' ? existing.pass : '';

  const storedPayload = {
    host: cleanHost,
    port: parsedPort,
    secure: resolveSmtpSecure(parsedPort, secure),
    user: cleanUser,
    passEncrypted: resolvedPass ? encryptSecret(resolvedPass) : '',
    from: cleanFrom,
    enabled: Boolean(enabled),
    updatedAt: new Date().toISOString(),
  };

  await MasterSetting.findOneAndUpdate(
    { key: SMTP_SETTING_KEY },
    { $set: { key: SMTP_SETTING_KEY, categories: storedPayload } },
    { upsert: true, new: true }
  );

  return getPublicSmtpConfig();
}

const TRANSIENT_SMTP_CODES = new Set(['ETIMEDOUT', 'ECONNRESET', 'ESOCKET', 'ECONNABORTED']);

function isTransientConnError(err) {
  if (!err) return false;
  if (err.command && err.command !== 'CONN') return false;
  return TRANSIENT_SMTP_CODES.has(err.code);
}

function formatSmtpError(err, cfg) {
  if (err && isTransientConnError(err)) {
    const port = parseInt(cfg?.port, 10) || 587;
    if (port === 465) {
      const wrapped = new Error(
        `${err.message} — Outbound SSL/TLS on port 465 to ${cfg?.host} was reset or blocked by your network/firewall/antivirus (e.g. eScan EDR). Switch to port 587 with STARTTLS (implicit SSL/TLS unchecked) and allowlist node.exe on port 587.`
      );
      wrapped.code = err.code;
      return wrapped;
    }
    const wrapped = new Error(
      `${err.message} — Connection to ${cfg?.host}:${port} was dropped or timed out after multiple attempts. Check that your firewall/antivirus (e.g. eScan EDR) allows node.exe outbound on port ${port}.`
    );
    wrapped.code = err.code;
    return wrapped;
  }
  return err;
}

async function runWithConnRetry(cfg, operation, maxAttempts = 4) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const transporter = createTransporter(cfg);
      return await operation(transporter);
    } catch (err) {
      lastErr = err;
      if (!isTransientConnError(err) || attempt === maxAttempts) {
        throw formatSmtpError(err, cfg);
      }
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
    }
  }
  throw formatSmtpError(lastErr, cfg);
}

function createTransporter(cfg) {
  if (!cfg?.host || !cfg?.user || !cfg?.pass) {
    const err = new Error(
      'SMTP email server is not configured. Please configure SMTP settings in Settings or server/.env.'
    );
    err.code = 'SMTP_NOT_CONFIGURED';
    throw err;
  }

  const port = parseInt(cfg.port, 10) || 587;
  return nodemailer.createTransport({
    host: cfg.host,
    port,
    secure: resolveSmtpSecure(port, cfg.secure),
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    connectionTimeout: 5000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
}

/**
 * Verifies SMTP connectivity and optionally sends a test email.
 */
export async function verifyAndTestSmtp({ overrideConfig = null, testEmail = '' } = {}) {
  const saved = await getSmtpConfig();
  const cfg = overrideConfig
    ? (() => {
        const port = parseInt(overrideConfig.port, 10) || saved.port || 587;
        return {
          host: String(overrideConfig.host || saved.host || '').trim(),
          port,
          secure: resolveSmtpSecure(
            port,
            overrideConfig.secure !== undefined ? overrideConfig.secure : saved.secure
          ),
          user: String(overrideConfig.user || saved.user || '').trim(),
          pass:
            overrideConfig.pass && overrideConfig.pass !== '••••••••'
              ? String(overrideConfig.pass)
              : saved.pass,
          from: String(overrideConfig.from || overrideConfig.user || saved.from || '').trim(),
          enabled: true,
        };
      })()
    : saved;

  await runWithConnRetry(cfg, (transporter) => transporter.verify());

  if (testEmail && String(testEmail).trim()) {
    const to = String(testEmail).trim();
    await runWithConnRetry(cfg, (transporter) =>
      transporter.sendMail({
        from: cfg.from || cfg.user,
        to,
        subject: 'Vitromed ITAM — SMTP Configuration Test',
        text: `SMTP test succeeded.\n\nHost: ${cfg.host}:${cfg.port}\nSent at: ${new Date().toISOString()}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px;">
            <h2 style="margin: 0 0 12px; color: #0f172a;">Vitromed ITAM — SMTP Test</h2>
            <p style="color: #334155; font-size: 14px; line-height: 1.5;">
              Your SMTP server is configured and working properly for password reset OTP delivery.
            </p>
            <p style="color: #64748b; font-size: 12px; margin-top: 16px;">
              Server: <strong>${cfg.host}:${cfg.port}</strong>
            </p>
          </div>
        `,
      })
    );
  }

  return { verified: true, testSentTo: testEmail ? String(testEmail).trim() : null };
}

/**
 * Sends a 6-digit password reset OTP email to the user.
 */
export async function sendPasswordResetOtpEmail({ to, name, otp, expiresMinutes = 10 }) {
  const cfg = await getSmtpConfig();
  if (!cfg.enabled) {
    const err = new Error('SMTP email delivery is disabled by administrator.');
    err.code = 'SMTP_NOT_CONFIGURED';
    throw err;
  }

  const safeName = name || 'User';

  await runWithConnRetry(cfg, (transporter) =>
    transporter.sendMail({
      from: cfg.from || cfg.user,
      to,
      subject: 'Password Reset OTP — Vitromed IT Asset Management',
      text: `Hello ${safeName},\n\nYour One-Time Password (OTP) to reset your Vitromed ITAM account password is: ${otp}\n\nThis OTP is valid for ${expiresMinutes} minutes. If you did not request a password reset, please ignore this email or contact IT Administration.\n`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff;">
          <h2 style="margin: 0 0 8px; color: #0f172a;">Password Reset Verification</h2>
          <p style="color: #475569; font-size: 14px; margin: 0 0 18px;">
            Hello <strong>${safeName}</strong>, use the OTP below to reset your Vitromed IT Asset Management password:
          </p>
          <div style="text-align: center; padding: 16px; background: #f8fafc; border: 1px dashed #94a3b8; border-radius: 8px; margin-bottom: 18px;">
            <span style="font-size: 28px; font-weight: 800; letter-spacing: 8px; color: #2563eb; font-family: monospace;">
              ${otp}
            </span>
          </div>
          <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin: 0;">
            This OTP expires in <strong>${expiresMinutes} minutes</strong>. Never share this code with anyone. If you did not request this reset, you can safely ignore this message.
          </p>
        </div>
      `,
    })
  );
}
