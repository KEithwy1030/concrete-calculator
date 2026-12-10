// Logs each request to Supabase, then serves the static file from the repo.
// The site is static and has no middleware, so this serverless function is the
// logging layer: AI crawler hits and error hits get a row from today onward.
// The Supabase anon key below is a public client key; row-level security only
// allows inserts into site_requests, so it is safe to ship in code.

const SUPABASE_URL = 'https://hrqlyfsvhjvggnwksbbs.supabase.co/rest/v1/site_requests';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhycWx5ZnN2aGp2Z2dud2tzYmJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MjAxMTUsImV4cCI6MjExMjQ5NjExNX0.AEoTOytPuABEEOxeNewt5uNFExSm9HxKrExr49FlKE4';
const SITE = 'concrete-calculator-eta.vercel.app';
const RAW_BASE = 'https://raw.githubusercontent.com/KEithwy1030/concrete-calculator/main/';

const CONTENT_TYPES = {
  'index.html': 'text/html; charset=utf-8',
  'llms.txt': 'text/plain; charset=utf-8',
  'robots.txt': 'text/plain; charset=utf-8',
  'sitemap.xml': 'application/xml; charset=utf-8',
};

async function logRequest(req, path) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 1500);
  try {
    await fetch(SUPABASE_URL, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        site: SITE,
        path: path,
        user_agent: req.headers['user-agent'] || null,
        referer: req.headers['referer'] || req.headers['referrer'] || null,
        country: req.headers['x-vercel-ip-country'] || null,
      }),
      signal: ctrl.signal,
    });
  } catch (e) {
    // Logging must never break the page.
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  const file = typeof req.query.file === 'string' ? req.query.file : '';
  let path = typeof req.query.path === 'string' ? req.query.path : '';
  if (!path) path = file === 'index.html' ? '/' : '/' + file;

  await logRequest(req, path);

  if (!CONTENT_TYPES[file]) {
    res.setHeader('x-served-by', 'log-function');
    return res.status(404).send('Not found');
  }

  try {
    const upstream = await fetch(RAW_BASE + file);
    if (!upstream.ok) {
      res.setHeader('x-served-by', 'log-function');
      return res.status(404).send('Not found');
    }
    const body = await upstream.text();
    res.setHeader('Content-Type', CONTENT_TYPES[file]);
    res.setHeader('x-served-by', 'log-function');
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.status(200).send(body);
  } catch (e) {
    res.setHeader('x-served-by', 'log-function');
    return res.status(502).send('Upstream unavailable');
  }
};
