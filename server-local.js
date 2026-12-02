// ============================================================
//  SPVM3 Project Hub  –  LOCAL DEV SERVER (Pure JS, zero setup)
//  Start:  npm start
//  Open:   http://localhost:3000
// ============================================================
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

// Load 135 projects from public/projects-data.js
let projects = [];
try {
  projects = require('./public/projects-data.js');
} catch (e) {
  console.error('Error loading projects data:', e.message);
}

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: (origin, cb) => cb(null, true),
  credentials: true
}));
app.use(express.json());

// Serve static assets from public/ first, then root fallback
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname)));

// ── Routes ────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'about.html'));
});

// REST API: get projects
app.get('/api/projects', (req, res) => {
  res.json(projects);
});

// REST API: contact log
app.post('/api/contact', (req, res) => {
  const { project_id, method } = req.body || {};
  if (!project_id || !['whatsapp', 'email'].includes(method)) {
    return res.status(400).json({ error: 'Bad request' });
  }
  res.json({ ok: true, message: 'Contact logged' });
});

// 404 Fallback
app.use((req, res) => {
  const p404 = path.join(__dirname, 'public', '404.html');
  if (fs.existsSync(p404)) {
    return res.status(404).sendFile(p404);
  }
  res.status(404).send('<h1>404 Not Found</h1><p>The requested page was not found on SPVM3 Project Hub.</p>');
});

app.listen(PORT, () => {
  console.log('');
  console.log('┌──────────────────────────────────────────────┐');
  console.log('│  SPVM3 Project Hub  –  Local Dev Server      │');
  console.log('├──────────────────────────────────────────────┤');
  console.log(`│  Public page : http://localhost:${PORT}           │`);
  console.log('└──────────────────────────────────────────────┘');
  console.log('');
});
