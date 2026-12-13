// MCP server (public, read-only) for Linn Tech Store. Store data lives in
// browser localStorage, so tools expose public store info only — never
// passwords (demo emails are already shown on the login page).
function send(res, body) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
const ok = (id, d) => ({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(d, null, 2) }] } });
const err = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
const noArgs = { type: 'object', properties: {} };
const TOOLS = [
  { name: 'get_store_info', description: 'Store name, type, and demo account emails/roles (shown on login page).', inputSchema: noArgs },
  { name: 'get_features', description: 'List of storefront and admin features.', inputSchema: noArgs },
  { name: 'get_health', description: 'MCP endpoint health and data-storage note.', inputSchema: noArgs },
];
function callTool(name) {
  switch (name) {
    case 'get_store_info':
      return {
        storeName: 'Linn Tech Store',
        type: 'Luxury e-commerce storefront + role-based admin dashboard (React/Vite)',
        dataStorage: 'Browser localStorage only (per-browser, no backend database)',
        demoAccounts: [
          { role: 'Admin', email: 'admin@demo.com' },
          { role: 'Manager', email: 'manager@demo.com' },
          { role: 'Staff', email: 'staff@demo.com' },
          { role: 'Customer', email: 'customer@demo.com' },
        ],
      };
    case 'get_features':
      return { features: [
        'Customer storefront: shop, search/filter/sort, product detail, cart, checkout, my orders',
        'Customer register/login, profile and password management',
        'Role-based admin (Admin/Manager/Staff) with editable 15-permission matrix',
        'Product CRUD with direct image upload, order management with printable invoices',
        'Customers page, analytics charts, global search, low-stock/new-order notifications',
        'Admin Design page: colours, fonts, hero, logo, promo banners, live preview',
        'Store settings: announcement, maintenance mode, delivery fee, product visibility',
      ] };
    case 'get_health':
      return { ok: true, service: 'linn-tech-store-mcp', time: new Date().toISOString(),
        note: 'Static app; live store data is in each visitor browser localStorage.' };
    default: throw { code: -32601, message: 'Unknown tool: ' + name };
  }
}
async function readBody(req) {
  if (req.body !== undefined && req.body !== null && req.body !== '') {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 65536) throw new Error('too large'); chunks.push(c); }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, err(null, -32600, 'POST only'));
  let body;
  try { body = await readBody(req); } catch (_) { return send(res, err(null, -32700, 'Parse error')); }
  const id = body && body.id !== undefined ? body.id : null;
  try {
    if (body.method === 'tools/list') return send(res, { jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (body.method !== 'tools/call') return send(res, err(id, -32601, 'Unknown method'));
    return send(res, ok(id, callTool((body.params || {}).name)));
  } catch (e) {
    if (e && e.code && String(e.code).startsWith('-')) return send(res, err(id, e.code, e.message));
    return send(res, err(id, -32000, 'server error'));
  }
};
