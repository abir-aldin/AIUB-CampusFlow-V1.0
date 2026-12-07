import express from 'express';

const app = express();
app.use(express.json({ limit: '20kb' }));

const API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const PORT = Number(process.env.PORT || 8080);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',').map(s => s.trim()).filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
    if (origin) res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  }
  return res.status(403).json({ error: 'This website origin is not allowed to use the commute service.' });
});

const DESTINATION_ADDRESS = 'American International University-Bangladesh, Kuratoli, Dhaka, Bangladesh';
const parseDuration = value => {
  const match = /^([0-9]+(?:\.[0-9]+)?)s$/.exec(String(value || ''));
  return match ? Number(match[1]) : null;
};

async function routeForMode(origin, mode) {
  const body = {
    origin: { location: { latLng: { latitude: origin.latitude, longitude: origin.longitude } } },
    destination: { address: DESTINATION_ADDRESS },
    travelMode: mode,
    languageCode: 'en',
    units: 'METRIC'
  };
  if (mode === 'DRIVE' || mode === 'TWO_WHEELER') {
    body.routingPreference = 'TRAFFIC_AWARE';
    body.departureTime = new Date().toISOString();
  } else if (mode === 'TRANSIT') {
    body.departureTime = new Date().toISOString();
  }

  const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters'
    },
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || `Google Routes API returned ${response.status}`);
  const route = data.routes?.[0];
  if (!route) throw new Error('No route returned for this travel mode.');
  const durationSeconds = parseDuration(route.duration);
  if (!Number.isFinite(durationSeconds)) throw new Error('Google did not return a valid duration.');
  return { mode, durationSeconds, distanceMeters: Number(route.distanceMeters) || null };
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'AIUB CampusFlow Live Commute API' }));

app.post('/api/commute', async (req, res) => {
  if (!API_KEY) return res.status(503).json({ error: 'Live Commute backend is not configured. Add GOOGLE_MAPS_API_KEY on the server.' });
  const latitude = Number(req.body?.origin?.latitude);
  const longitude = Number(req.body?.origin?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: 'A valid GPS location is required.' });
  }

  const modes = ['DRIVE', 'TWO_WHEELER', 'TRANSIT'];
  const settled = await Promise.allSettled(modes.map(mode => routeForMode({ latitude, longitude }, mode)));
  const options = settled.filter(x => x.status === 'fulfilled').map(x => x.value).sort((a,b) => a.durationSeconds-b.durationSeconds);
  if (!options.length) {
    const errors = settled.filter(x => x.status === 'rejected').map(x => x.reason?.message).filter(Boolean);
    return res.status(502).json({ error: errors[0] || 'Google Routes did not return an available route.' });
  }
  res.json({
    destination: DESTINATION_ADDRESS,
    selectionRule: 'shortest-returned-duration',
    bestRoute: options[0],
    options,
    generatedAt: new Date().toISOString()
  });
});

app.listen(PORT, () => console.log(`CampusFlow Live Commute API listening on ${PORT}`));
