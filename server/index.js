import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { randomBytes } from 'node:crypto';

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

const allowedOrigins = new Set([
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'http://localhost:5173'
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  res.setHeader('Cache-Control', 'no-store');
  next();
});

const sessions = new Map();
const SESSION_TTL = 5 * 60 * 1000;

const createLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

const requestLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

const approveLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

const statusLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

function removeExpiredSessions() {
  const now = Date.now();

  for (const [code, session] of sessions) {
    if (now - session.createdAt > SESSION_TTL) {
      sessions.delete(code);
    }
  }
}

function makeCode() {
  let code;

  do {
    code = randomBytes(4).toString('hex').toUpperCase();
  } while (sessions.has(code));

  return code;
}

app.post('/api/pair/create', createLimit, (req, res) => {
  removeExpiredSessions();

  const code = makeCode();
  const ownerToken = randomBytes(32).toString('hex');

  sessions.set(code, {
    ownerToken,
    approved: false,
    requested: false,
    createdAt: Date.now()
  });

  res.json({
    code,
    ownerToken,
    expiresIn: 300
  });
});

app.post('/api/pair/request', requestLimit, (req, res) => {
  removeExpiredSessions();
  const { code, consent } = req.body || {};

  if (
    typeof code !== 'string' ||
    !/^[A-Fa-f0-9]{8}$/.test(code) ||
    consent !== true
  ) {
    return res.status(400).json({ error: 'Valid code and consent required' });
  }

  const session = sessions.get(code.toUpperCase());
  if (!session) {
    return res.status(404).json({ error: 'Invitation expired or not found' });
  }

  session.requested = true;
  res.json({ requested: true, message: 'Waiting for owner approval' });
});

app.post('/api/pair/owner-status', statusLimit, (req, res) => {
  removeExpiredSessions();
  const { code, ownerToken } = req.body || {};
  const session = sessions.get(code);

  if (!session || typeof ownerToken !== 'string' ||
      ownerToken !== session.ownerToken) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.json({
    requested: session.requested === true,
    approved: session.approved === true
  });
});

app.post('/api/pair/approve', approveLimit, (req, res) => {
  removeExpiredSessions();

  const { code, ownerToken, consent } = req.body || {};

  if (
    typeof code !== 'string' ||
    !/^[A-F0-9]{8}$/.test(code) ||
    typeof ownerToken !== 'string' ||
    typeof consent !== 'boolean'
  ) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  const session = sessions.get(code);

  if (!session) {
    return res.status(404).json({ error: 'Pairing expired' });
  }

  if (ownerToken !== session.ownerToken || consent !== true || session.requested !== true) {
    return res.status(403).json({ error: 'Approval denied' });
  }

  session.approved = true;
  res.json({ approved: true });
});

app.get('/api/pair/status/:code', statusLimit, (req, res) => {
  removeExpiredSessions();

  const code = req.params.code;

  if (!/^[A-Fa-f0-9]{8}$/.test(code)) {
    return res.status(400).json({ connected: false });
  }

  const session = sessions.get(code.toUpperCase());

  if (!session) {
    return res.status(404).json({ connected: false });
  }

  res.json({ connected: session.approved });
});

app.use((err, req, res, next) => {
  console.error('Request error:', err.message);
  res.status(400).json({ error: 'Invalid request' });
});

const PORT = process.env.PORT || 3107;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`DEMON X server running on port ${PORT}`);
});
