const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// Serve static client files
app.use(express.static(path.join(__dirname)));

// Basic auth middleware if configured
app.use((req, res, next) => {
  const user = process.env.BASIC_USER;
  const pass = process.env.BASIC_PASS;
  if (!user || !pass) return next();
  const auth = req.headers.authorization;
  if (!auth) {
    res.set('WWW-Authenticate', 'Basic realm="Protected"');
    return res.status(401).send('Authentication required');
  }
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Basic') return res.status(400).send('Invalid auth');
  const creds = Buffer.from(parts[1], 'base64').toString();
  const [u, p] = creds.split(':');
  if (u === user && p === pass) return next();
  res.set('WWW-Authenticate', 'Basic realm="Protected"');
  return res.status(401).send('Authentication required');
});

// Load DBs into memory
const vinDbPath = path.join(__dirname, 'vin_db.json');
const symptomsPath = path.join(__dirname, 'symptoms_map.json');
const partsPath = path.join(__dirname, 'parts_db.json');

function loadJSON(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch(e) { return null; }
}

let VIN_DB = loadJSON(vinDbPath) || {};
let SYMPTOMS = loadJSON(symptomsPath) || [];
let PARTS_DB = loadJSON(partsPath) || {};
const fetch = require('node-fetch');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Simple Levenshtein distance for fuzzy VIN matching
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({length: m+1}, () => new Array(n+1).fill(0));
  for (let i=0;i<=m;i++) dp[i][0]=i;
  for (let j=0;j<=n;j++) dp[0][j]=j;
  for (let i=1;i<=m;i++){
    for (let j=1;j<=n;j++){
      const cost = a[i-1]===b[j-1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+cost);
    }
  }
  return dp[m][n];
}

function predictVehicleByVin(vin) {
  if (VIN_DB[vin]) return { vehicle: VIN_DB[vin], predicted: false };
  // find closest key
  let best = null; let bestDist = Infinity;
  for (const k of Object.keys(VIN_DB)){
    const d = levenshtein(vin, k);
    if (d < bestDist) { best = k; bestDist = d; }
  }
  // threshold: allow prediction if distance less than ~40% of length
  if (best && bestDist <= Math.floor(Math.max(vin.length, best.length) * 0.4)) {
    return { vehicle: VIN_DB[best], predicted: true, matchKey: best, distance: bestDist };
  }
  return { vehicle: null };
}

function normalize(str) {
  if (!str && str !== '') return '';
  return String(str).toLowerCase().trim();
}

function similarityScore(a, b) {
  // return score in [0,1]
  if (!a || !b) return 0;
  a = normalize(a); b = normalize(b);
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.7;
  const maxLen = Math.max(a.length, b.length);
  const d = levenshtein(a, b);
  const ratio = 1 - (d / Math.max(1, maxLen));
  return Math.max(0, ratio);
}

app.post('/api/identify', (req, res) => {
  const { vin } = req.body || {};
  if (!vin) return res.status(400).json({ error: 'Missing vin' });
  const result = predictVehicleByVin(vin);
  if (!result.vehicle) return res.json({ vehicle: null });
  return res.json({ vehicle: result.vehicle, predicted: !!result.predicted });
});

// VIN Lookup endpoint for find-parts page
app.post('/api/vin-lookup', (req, res) => {
  const { vin } = req.body || {};
  if (!vin) return res.status(400).json({ error: 'Missing vin' });
  
  // First try exact match
  if (VIN_DB[vin]) {
    return res.json({ vehicle: VIN_DB[vin], exact: true });
  }
  
  // If no exact match, try fuzzy matching
  const result = predictVehicleByVin(vin);
  if (!result.vehicle) return res.json({ vehicle: null, exact: false });
  return res.json({ vehicle: result.vehicle, exact: false, predicted: !!result.predicted });
});

app.get('/api/symptoms', (req, res) => {
  res.json(SYMPTOMS);
});

app.get('/api/metrics', async (req, res) => {
  try {
    const ml = await fetch('http://localhost:5000/api/metrics');
    if (ml.ok) return res.json(await ml.json());
  } catch (e) { }
  res.json({ error: 'Metrics unavailable' });
});

app.get('/api/retrain-stream', (req, res) => {
  const token = req.query.token || '';
  const trees = req.query.trees || '';
  const url = `http://localhost:5000/ml/retrain-stream?token=${encodeURIComponent(token)}${trees ? '&trees=' + encodeURIComponent(trees) : ''}`;
  res.set('Content-Type', 'text/event-stream');
  res.set('Cache-Control', 'no-cache');
  res.set('Connection', 'keep-alive');
  fetch(url).then(ml => ml.body.pipe(res)).catch(() => res.end());
});

// Provide brand->models->engines mapping for UI selects
app.get('/api/brands', (req, res) => {
  const map = {}; // brand -> { models: { model -> { engines: set } } }
  for (const k of Object.keys(VIN_DB)) {
    const v = VIN_DB[k];
    if (!v || !v.brand) continue;
    if (!map[v.brand]) map[v.brand] = {};
    if (!v.model) continue;
    if (!map[v.brand][v.model]) map[v.brand][v.model] = new Set();
    if (v.engine) map[v.brand][v.model].add(v.engine);
  }
  // convert to nested structure: brand -> { model -> [engines] }
  const out = {};
  for (const brand of Object.keys(map)) {
    out[brand] = {};
    for (const model of Object.keys(map[brand])) {
      out[brand][model] = Array.from(map[brand][model]).sort();
    }
  }
  res.json(out);
});

// Get years available for a brand+model combination
app.post('/api/vehicle-years', (req, res) => {
  const { brand, model } = req.body;
  const years = new Set();
  for (const vin of Object.keys(VIN_DB)) {
    const v = VIN_DB[vin];
    if (v && v.brand === brand && v.model === model && v.year) {
      years.add(v.year);
    }
  }
  res.json(Array.from(years).sort((a, b) => b - a));
});

// Get engines available for a brand+model+year combination
app.post('/api/vehicle-engines', (req, res) => {
  const { brand, model, year } = req.body;
  const engines = new Set();
  for (const vin of Object.keys(VIN_DB)) {
    const v = VIN_DB[vin];
    if (v && v.brand === brand && v.model === model && v.year === year && v.engine) {
      engines.add(v.engine);
    }
  }
  res.json(Array.from(engines).sort());
});

app.post('/api/parts', async (req, res) => {
  const { vin, symptom } = req.body || {};
  if (!symptom) return res.status(400).json([]);

  // Try ML server first
  try {
    const ml = await fetch('http://localhost:5000/ml/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vin, symptom }),
      // small timeout handled by host environment
    });
    if (ml.ok) {
      const parts = await ml.json();
      return res.json(parts);
    }
  } catch (e) {
    // ignore and fallback
  }
  const rawParts = (PARTS_DB[symptom] || []).slice();

  // If VIN provided, try to rank parts by compatibility and attach score
  let vehicle = null;
  if (vin && VIN_DB[vin]) vehicle = VIN_DB[vin];

  function scorePart(p, vehicle) {
    if (!p.compatible || !vehicle) return 0;
    let score = 0;
    // weights (max contribution per field)
    const wBrand = 4, wModel = 3, wEngine = 2, wYear = 1;
    const c = p.compatible;
    // brand
    if (c.brand) {
      let best = 0;
      c.brand.forEach(b => best = Math.max(best, similarityScore(b, vehicle.brand)));
      score += best * wBrand;
    }
    // model
    if (c.model) {
      let best = 0;
      c.model.forEach(m => best = Math.max(best, similarityScore(m, vehicle.model)));
      score += best * wModel;
    }
    // engine
    if (c.engine) {
      let best = 0;
      c.engine.forEach(e => best = Math.max(best, similarityScore(e, vehicle.engine)));
      score += best * wEngine;
    }
    // year
    if (typeof c.yearMin === 'number' && typeof c.yearMax === 'number' && typeof vehicle.year === 'number') {
      if (vehicle.year >= c.yearMin && vehicle.year <= c.yearMax) score += wYear;
    }
    return Math.round(score * 100) / 100; // round to 2 decimals
  }

  let parts = rawParts.map(p => ({ ...p }));
  if (vehicle) {
    parts = parts.map(p => ({ ...p, _score: scorePart(p, vehicle) }));
    parts.sort((a, b) => b._score - a._score);
  }
  // expose `score` numeric field for UI (prefer ML score if present)
  parts = parts.map(p => ({ ...p, score: typeof p.score !== 'undefined' ? p.score : (p._score || 0) }));

  res.json(parts);
});

// Endpoint to trigger retraining (runs python model/train.py)
app.post('/api/retrain', (req, res) => {
  const token = req.headers['x-retrain-token'] || '';
  const expected = process.env.RETRAIN_TOKEN || '';
  if (expected && token !== expected) return res.status(403).json({ status: 'forbidden' });
  const trees = req.body && req.body.trees ? parseInt(req.body.trees) : null;
  try {
    const args = ['model/train.py'];
    if (trees && Number.isInteger(trees)) args.push(String(trees));
    const logsDir = path.join(__dirname, 'logs');
    if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir);
    const ts = new Date().toISOString().replace(/[:.]/g,'-');
    const logPath = path.join(logsDir, `train-${ts}.log`);
    const py = spawn('python', args, { cwd: __dirname });
    const outStream = fs.createWriteStream(logPath, { flags: 'a', encoding: 'utf8' });
    let out = '';
    let err = '';
    py.stdout.on('data', d => { const s = d.toString(); out += s; outStream.write(s); });
    py.stderr.on('data', d => { const s = d.toString(); err += s; outStream.write(s); });
    py.on('close', code => {
      outStream.end();
      if (code === 0) return res.json({ status: 'ok', output: out, log: logPath });
      return res.status(500).json({ status: 'fail', code, error: err, log: logPath });
    });
  } catch (e) {
    return res.status(500).json({ status: 'error', message: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
