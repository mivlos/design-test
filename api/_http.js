// Small adapter so the functions work with either style of Vercel function:
// the classic Node style (req, res) or the web-standard style (Request in, Response out).
export async function wrap(req, res, fn) {
  const node = !!res && typeof res.setHeader === 'function';
  const url = new URL(req.url, 'http://localhost');
  const header = n => (node ? req.headers[n] : req.headers.get(n)) || '';
  const send = (status, obj) => {
    const body = JSON.stringify(obj);
    if (node) {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      res.end(body);
      return undefined;
    }
    return new Response(body, { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  };
  const json = async () => {
    try {
      let b;
      if (!node) b = await req.text();
      else if (req.body !== undefined) b = req.body;
      else { const chunks = []; for await (const c of req) chunks.push(c); b = Buffer.concat(chunks).toString('utf8'); }
      if (Buffer.isBuffer(b)) b = b.toString('utf8');
      return typeof b === 'string' ? JSON.parse(b) : b;
    } catch { return null; }
  };
  try { return await fn({ method: req.method, query: url.searchParams, header, json, send }); }
  catch (e) { console.error(e); return send(500, { error: 'Server error' }); }
}
