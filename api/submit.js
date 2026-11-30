// Receives one participant's answers and stores them as a JSON file in Vercel Blob.
import { put } from '@vercel/blob';
import { wrap } from './_http.js';

const ACCESS = process.env.BLOB_ACCESS || 'private';
const ID = /^[a-z0-9-]{3,60}$/;
const PID = /^[a-z0-9]{6,12}$/;

export default function handler(req, res) {
  return wrap(req, res, async ({ method, json, send }) => {
    if (method !== 'POST') return send(405, { error: 'POST only' });
    const b = await json();
    if (!b || typeof b !== 'object' || !ID.test(b.study || '') || !PID.test(b.pid || '') ||
        !Number.isInteger(b.v) || !b.pairs || typeof b.pairs !== 'object') {
      return send(400, { error: 'Not a study response' });
    }
    const body = JSON.stringify({ ...b, received: Date.now() });
    if (body.length > 60000) return send(413, { error: 'Too large' });
    await put(`responses/${b.study}/v${b.v}/${b.pid}.json`, body, {
      access: ACCESS, contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true,
    });
    return send(200, { ok: true });
  });
}
