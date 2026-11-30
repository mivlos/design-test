// Returns every stored response for a study (GET) or removes one (DELETE).
// Protected by the RESULTS_KEY environment variable, sent in the x-results-key header.
import { list, get, del } from '@vercel/blob';
import { timingSafeEqual } from 'node:crypto';
import { wrap } from './_http.js';

const ACCESS = process.env.BLOB_ACCESS || 'private';
const ID = /^[a-z0-9-]{3,60}$/;
const PID = /^[a-z0-9]{6,12}$/;

function allowed(got) {
  const want = process.env.RESULTS_KEY || '';
  if (want.length < 12) return false;                      // refuse to run with a missing or weak key
  const a = Buffer.from(want), b = Buffer.from(String(got));
  return a.length === b.length && timingSafeEqual(a, b);
}

async function listAll(prefix) {
  const out = []; let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

export default function handler(req, res) {
  return wrap(req, res, async ({ method, query, header, send }) => {
    if (!allowed(header('x-results-key'))) return send(401, { error: 'Wrong or missing results key' });
    const study = query.get('study') || '', v = query.get('v') || '';
    if (!ID.test(study) || !/^\d{1,4}$/.test(v)) return send(400, { error: 'Bad study or version' });
    const prefix = `responses/${study}/v${v}/`;
    if (method === 'DELETE') {
      const pid = query.get('pid') || '';
      if (!PID.test(pid)) return send(400, { error: 'Bad participant id' });
      const hit = (await listAll(prefix)).find(b => b.pathname === `${prefix}${pid}.json`);
      if (!hit) return send(404, { error: 'Not found' });
      await del(hit.url);
      return send(200, { ok: true });
    }
    if (method !== 'GET') return send(405, { error: 'GET or DELETE only' });
    const blobs = await listAll(prefix);
    const docs = (await Promise.all(blobs.map(async b => {
      try {
        const r = await get(b.pathname, { access: ACCESS, useCache: false });
        if (!r || r.statusCode !== 200) return null;
        return JSON.parse(await new Response(r.stream).text());
      } catch { return null; }
    }))).filter(Boolean);
    return send(200, { docs, count: docs.length });
  });
}
