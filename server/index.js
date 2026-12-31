import express from 'express';
import { randomBytes } from 'node:crypto';

const app = express();
app.use(express.json({ limit: '10kb' }));

const allowedOrigins = new Set([
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'http://localhost:5173'
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

const sessions = new Map();
const makeCode = () => randomBytes(4).toString('hex').toUpperCase();

app.post('/api/pair/create', (req, res) => {
  const code = makeCode();
  const ownerToken = randomBytes(32).toString('hex');

  sessions.set(code, {
    ownerToken,
    approved: false,
    createdAt: Date.now()
  });

  res.json({ code, ownerToken, expiresIn: 300 });
});

app.post('/api/pair/approve', (req, res) => {
  const { code, ownerToken, consent } = req.body;
  const session = sessions.get(code);

  if (!session || Date.now() - session.createdAt > 300000) {
    return res.status(404).json({ error: 'Pairing expired' });
  }

  if (ownerToken !== session.ownerToken || consent !== true) {
    return res.status(403).json({ error: 'Approval denied' });
  }

  session.approved = true;
  res.json({ approved: true });
});

app.get('/api/pair/status/:code', (req, res) => {
  const session = sessions.get(req.params.code);

  if (!session || Date.now() - session.createdAt > 300000) {
    return res.status(404).json({ connected: false });
  }

  res.json({ connected: session.approved });
});

app.listen(3107, '127.0.0.1', () => {
  console.log('DEMON X secure pairing server on port 3107');
});
