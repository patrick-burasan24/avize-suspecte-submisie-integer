// ZebraHack 4.0 Data API. The team key lives only in this browser (localStorage) and goes
// only to the API host, in the X-App-Key header.
const BASE = 'https://zebrahack.iqnox.tech/api/v1';
const KEY_STORE = 'avize-suspecte.cheie';

export const getKey = () => localStorage.getItem(KEY_STORE) || '';
export const setKey = (k) => localStorage.setItem(KEY_STORE, k.trim());
export const clearKey = () => localStorage.removeItem(KEY_STORE);

export class ApiError extends Error {
  constructor(kind, message, status) {
    super(message);
    this.kind = kind; // 'retea' | 'cheie' | 'limita' | 'server' | 'necunoscut'
    this.status = status;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path, params = {}, key = getKey(), tries = 3) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) if (v != null && v !== '') url.searchParams.set(k, v);
  let res;
  try {
    res = await fetch(url, { headers: { 'X-App-Key': key } });
  } catch {
    throw new ApiError('retea', 'Nu am putut contacta API-ul.', 0);
  }
  if (res.ok) return res.json();
  if (res.status === 429 && tries > 1) {
    const wait = Number(res.headers.get('Retry-After')) || 2;
    await sleep(Math.min(wait, 30) * 1000);
    return get(path, params, key, tries - 1);
  }
  let msg = '';
  try { msg = (await res.json())?.eroare?.mesaj || ''; } catch { /* body is not JSON */ }
  const kind = res.status === 401 || res.status === 403 ? 'cheie'
    : res.status === 429 ? 'limita'
    : res.status >= 500 ? 'server' : 'necunoscut';
  throw new ApiError(kind, msg || `Eroare ${res.status}`, res.status);
}

async function allPages(path, params) {
  const out = [];
  let cursor;
  do {
    const page = await get(path, { ...params, cursor });
    out.push(...page.date);
    cursor = page.pagina?.urmator;
  } while (cursor);
  return out;
}

// Validates a key with the cheapest call, before storing it.
export const checkKey = (key) => get('/meta', {}, key.trim(), 1);

let metaCache;
export const meta = async () => (metaCache ??= await get('/meta'));

export const exportDay = (zi) => get('/avize/export', { zi, format: 'json' });

let nomCache;
export const nomenclatoare = async () => (nomCache ??= await get('/nomenclatoare'));

export const vehicle = (id) => get(`/vehicule/${encodeURIComponent(id)}`);
export const vehicleAvize = (id) => allPages(`/vehicule/${encodeURIComponent(id)}/avize`, { limita: 5000 });
export const operator = (id) => get(`/operatori/${encodeURIComponent(id)}`);
export const operatorAvize = (id) => allPages(`/operatori/${encodeURIComponent(id)}/avize`, { limita: 5000 });
