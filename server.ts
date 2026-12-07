import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs/promises';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const APPLICATIONS_FILE = path.resolve(DATA_DIR, 'applications.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');
const CONTACT_FILE = path.resolve(DATA_DIR, 'contact.json');

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const ALLOWED_WEBSITE_TYPES = new Set([
  'Business',
  'Portfolio',
  'Restaurant',
  'Coaching institute',
  'Personal',
  'Other',
  'Direct Enquiry',
]);

const ALLOWED_CONTACT_METHODS = new Set(['WhatsApp', 'Email', 'Instagram', 'Telegram']);
const ALLOWED_STATUSES = new Set(['New', 'Contacted', 'In Progress', 'Completed']);

export interface StoredApplication {
  id: string;
  customerName: string;
  projectName: string;
  websiteType: string;
  requirements: string;
  contactMethod: string;
  customerEmail: string;
  contactHandle: string;
  referenceUrl: string;
  status: string;
  createdAt: string;
}

interface AdminRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface ContactOverrides {
  whatsappNumber?: string;
  businessEmail?: string;
  telegramUsername?: string;
  businessPhone?: string;
}

function assertDataPath(targetFile: string): void {
  if (!targetFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Path escapes data directory');
  }
}

async function atomicWriteJson(targetFile: string, payload: unknown): Promise<void> {
  assertDataPath(targetFile);
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = path.resolve(DATA_DIR, `${path.basename(targetFile)}.${crypto.randomUUID()}.tmp`);
  assertDataPath(tempFile);
  await fs.writeFile(tempFile, JSON.stringify(payload, null, 2), 'utf8');
  await fs.rename(tempFile, targetFile);
}

async function readJsonSafe<T>(targetFile: string, fallback: T): Promise<T> {
  assertDataPath(targetFile);
  try {
    const raw = await fs.readFile(targetFile, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isSafeReferenceInput(value: string): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return false;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }
  return true;
}

function hashPasscode(passcode: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false;
  return crypto.timingSafeEqual(Buffer.from(aHex, 'hex'), Buffer.from(bHex, 'hex'));
}

function signSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'studio-admin',
      exp: Date.now() + 1000 * 60 * 60 * 12,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expectedSig.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'studio-admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = auth.slice(7).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  next();
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  return {
    configured: Boolean(host && user && pass),
    host,
    port,
    user,
    pass,
  };
}

async function getResolvedStudioContact(): Promise<{
  whatsappNumber: string;
  businessEmail: string;
  telegramUsername: string;
  businessPhone: string;
  instagramHandle: string;
}> {
  const overrides = await readJsonSafe<ContactOverrides>(CONTACT_FILE, {});
  const rawInstagram =
    process.env.VITE_INSTAGRAM_HANDLE?.trim() || 'hellfire-bloxfruit003';
  return {
    whatsappNumber: (overrides.whatsappNumber ?? process.env.VITE_WHATSAPP_NUMBER ?? '')
      .replace(/[^\d]/g, ''),
    businessEmail: (
      overrides.businessEmail ??
      process.env.VITE_BUSINESS_EMAIL ??
      process.env.BUSINESS_EMAIL ??
      'hirokamik4@gmail.com'
    ).trim(),
    telegramUsername: (overrides.telegramUsername ?? process.env.VITE_TELEGRAM_USERNAME ?? '')
      .replace(/^@+/, '')
      .trim(),
    businessPhone: (overrides.businessPhone ?? process.env.VITE_BUSINESS_PHONE ?? '').trim(),
    instagramHandle: `@${rawInstagram.replace(/^@+/, '')}`,
  };
}

async function trySendEmail(options: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const smtp = getSmtpConfig();
  if (!smtp.configured || !isValidEmail(options.to)) {
    return false;
  }
  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: { user: smtp.user, pass: smtp.pass },
    });
    await transporter.sendMail({
      from: smtp.user,
      to: options.to,
      replyTo: options.replyTo,
      subject: options.subject,
      text: options.text,
    });
    return true;
  } catch (err) {
    console.error('SMTP delivery error:', err);
    return false;
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '48kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/studio-contact', async (_req, res) => {
    try {
      const contact = await getResolvedStudioContact();
      res.json(contact);
    } catch {
      res.status(500).json({ error: 'Unable to load contact configuration.' });
    }
  });

  app.post('/api/applications', async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ error: 'Invalid request payload.' });
      }

      const customerName = sanitizeText(body.customerName, 120);
      const projectName = sanitizeText(body.projectName, 140);
      const websiteType = sanitizeText(body.websiteType, 60);
      const requirements = sanitizeText(body.requirements, 2000);
      const contactMethod = sanitizeText(body.contactMethod, 40);
      const customerEmail = sanitizeText(body.customerEmail, 160).toLowerCase();
      const contactHandle = sanitizeText(body.contactHandle, 120);
      const referenceUrl = sanitizeText(body.referenceUrl, 500);

      if (customerName.length < 2) {
        return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      }
      if (projectName.length < 2) {
        return res.status(400).json({ error: 'Please enter your business or project name.' });
      }
      if (!ALLOWED_WEBSITE_TYPES.has(websiteType)) {
        return res.status(400).json({ error: 'Please select a valid website type.' });
      }
      if (requirements.length < 10) {
        return res.status(400).json({ error: 'Please describe your website requirements (at least 10 characters).' });
      }
      if (!ALLOWED_CONTACT_METHODS.has(contactMethod)) {
        return res.status(400).json({ error: 'Please choose a preferred contact method.' });
      }
      if (!isValidEmail(customerEmail)) {
        return res.status(400).json({ error: 'Please enter a valid email address so we can reach you.' });
      }
      if (contactHandle.length < 2) {
        return res.status(400).json({ error: 'Please provide your WhatsApp number or social handle.' });
      }
      if (!isSafeReferenceInput(referenceUrl)) {
        return res.status(400).json({ error: 'Reference link must be plain notes or a valid http/https URL.' });
      }

      const id = `FB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const createdAt = new Date().toISOString();

      const record: StoredApplication = {
        id,
        customerName,
        projectName,
        websiteType,
        requirements,
        contactMethod,
        customerEmail,
        contactHandle,
        referenceUrl,
        status: 'New',
        createdAt,
      };

      const existing = await readJsonSafe<StoredApplication[]>(APPLICATIONS_FILE, []);
      const list = Array.isArray(existing) ? existing : [];
      list.unshift(record);
      await atomicWriteJson(APPLICATIONS_FILE, list);

      const contact = await getResolvedStudioContact();
      const ownerTargetEmail = process.env.BUSINESS_EMAIL?.trim() || contact.businessEmail;
      let emailNotified = false;
      if (ownerTargetEmail) {
        emailNotified = await trySendEmail({
          to: ownerTargetEmail,
          replyTo: customerEmail,
          subject: `New ₹450 Website Request (${id}) — ${projectName}`,
          text: [
            `Reference ID: ${id}`,
            `Customer: ${customerName}`,
            `Project: ${projectName}`,
            `Type: ${websiteType}`,
            `Email: ${customerEmail}`,
            `WhatsApp / Handle: ${contactHandle}`,
            `Preferred Contact: ${contactMethod}`,
            `Requirements:\n${requirements}`,
            referenceUrl ? `Reference: ${referenceUrl}` : '',
          ]
            .filter(Boolean)
            .join('\n\n'),
        });
      }

      return res.status(201).json({
        ok: true,
        id,
        createdAt,
        emailNotified,
        message: 'Your website request has been saved.',
      });
    } catch (error) {
      console.error('Failed to process application:', error);
      return res.status(500).json({
        error: 'Unable to save your request right now. Please use the WhatsApp or Email option below.',
      });
    }
  });

  // Admin Status
  app.get('/api/admin/status', async (_req, res) => {
    const envPasscode = process.env.STUDIO_ADMIN_PASSCODE?.trim();
    const adminRecord = await readJsonSafe<AdminRecord | null>(ADMIN_FILE, null);
    const smtp = getSmtpConfig();
    res.json({
      hasPasscode: Boolean(envPasscode || (adminRecord && adminRecord.hash)),
      envManaged: Boolean(envPasscode),
      smtpConfigured: smtp.configured,
    });
  });

  // One-time Passcode Claim (when STUDIO_ADMIN_PASSCODE is not set in env)
  app.post('/api/admin/claim', async (req, res) => {
    try {
      const envPasscode = process.env.STUDIO_ADMIN_PASSCODE?.trim();
      if (envPasscode) {
        return res.status(403).json({ error: 'Admin passcode is managed via environment settings.' });
      }
      const existing = await readJsonSafe<AdminRecord | null>(ADMIN_FILE, null);
      if (existing && existing.hash) {
        return res.status(409).json({ error: 'Studio passcode has already been claimed. Please sign in.' });
      }
      const passcode = sanitizeText(req.body?.passcode, 128);
      if (passcode.length < 6) {
        return res.status(400).json({ error: 'Passcode must be at least 6 characters long.' });
      }
      const { salt, hash } = hashPasscode(passcode);
      await atomicWriteJson(ADMIN_FILE, {
        salt,
        hash,
        claimedAt: new Date().toISOString(),
      });
      return res.status(201).json({ token: signSessionToken() });
    } catch {
      return res.status(500).json({ error: 'Failed to initialize studio passcode.' });
    }
  });

  // Admin Login
  app.post('/api/admin/login', async (req, res) => {
    try {
      const passcode = sanitizeText(req.body?.passcode, 128);
      if (!passcode) {
        return res.status(400).json({ error: 'Please enter your studio passcode.' });
      }
      const envPasscode = process.env.STUDIO_ADMIN_PASSCODE?.trim();
      if (envPasscode) {
        const inputDigest = crypto.createHash('sha256').update(passcode).digest('hex');
        const expectedDigest = crypto.createHash('sha256').update(envPasscode).digest('hex');
        if (!timingSafeHexEqual(inputDigest, expectedDigest)) {
          return res.status(401).json({ error: 'Incorrect studio passcode.' });
        }
        return res.json({ token: signSessionToken() });
      }

      const adminRecord = await readJsonSafe<AdminRecord | null>(ADMIN_FILE, null);
      if (!adminRecord || !adminRecord.hash || !adminRecord.salt) {
        return res.status(400).json({ error: 'No studio passcode configured yet.' });
      }
      const { hash } = hashPasscode(passcode, adminRecord.salt);
      if (!timingSafeHexEqual(hash, adminRecord.hash)) {
        return res.status(401).json({ error: 'Incorrect studio passcode.' });
      }
      return res.json({ token: signSessionToken() });
    } catch {
      return res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  // List Customer Applications (Authenticated)
  app.get('/api/admin/applications', requireAdminAuth, async (_req, res) => {
    const existing = await readJsonSafe<StoredApplication[]>(APPLICATIONS_FILE, []);
    res.json({ applications: Array.isArray(existing) ? existing : [] });
  });

  // Update Application Status (Authenticated)
  app.patch('/api/admin/applications/:id', requireAdminAuth, async (req, res) => {
    const targetId = sanitizeText(req.params.id, 30);
    const nextStatus = sanitizeText(req.body?.status, 30);
    if (!ALLOWED_STATUSES.has(nextStatus)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const existing = await readJsonSafe<StoredApplication[]>(APPLICATIONS_FILE, []);
    const list = Array.isArray(existing) ? existing : [];
    const index = list.findIndex((item) => item.id === targetId);
    if (index === -1) {
      return res.status(404).json({ error: 'Application not found.' });
    }
    list[index] = { ...list[index], status: nextStatus };
    await atomicWriteJson(APPLICATIONS_FILE, list);
    return res.json({ ok: true, application: list[index] });
  });

  // Send Direct Email Reply to Customer (Authenticated)
  app.post('/api/admin/reply-email', requireAdminAuth, async (req, res) => {
    const to = sanitizeText(req.body?.to, 160).toLowerCase();
    const subject = sanitizeText(req.body?.subject, 180);
    const message = sanitizeText(req.body?.message, 3000);
    if (!isValidEmail(to) || subject.length < 2 || message.length < 4) {
      return res.status(400).json({ error: 'Valid recipient email, subject, and message are required.' });
    }
    const smtp = getSmtpConfig();
    if (!smtp.configured) {
      return res.status(503).json({
        smtpConfigured: false,
        error: 'SMTP email server is not configured. Use the Launch Mail App option to send directly.',
      });
    }
    const contact = await getResolvedStudioContact();
    const sent = await trySendEmail({
      to,
      subject,
      text: message,
      replyTo: contact.businessEmail || undefined,
    });
    if (!sent) {
      return res.status(502).json({ error: 'Email failed to send via SMTP.' });
    }
    return res.json({ ok: true });
  });

  // Update Live Public Studio Contact Channels (Authenticated)
  app.put('/api/admin/studio-contact', requireAdminAuth, async (req, res) => {
    const whatsappNumber = sanitizeText(req.body?.whatsappNumber, 24).replace(/[^\d]/g, '');
    const businessEmail = sanitizeText(req.body?.businessEmail, 160);
    const telegramUsername = sanitizeText(req.body?.telegramUsername, 80).replace(/^@+/, '');
    const businessPhone = sanitizeText(req.body?.businessPhone, 40);

    if (businessEmail && !isValidEmail(businessEmail)) {
      return res.status(400).json({ error: 'Please enter a valid business email address.' });
    }

    await atomicWriteJson(CONTACT_FILE, {
      whatsappNumber,
      businessEmail,
      telegramUsername,
      businessPhone,
    });

    const updated = await getResolvedStudioContact();
    return res.json({ ok: true, contact: updated });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
