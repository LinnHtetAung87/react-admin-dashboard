// Optional Neon-backed server sync for Linn Tech Store.
//
// The storefront/admin still runs fully on browser localStorage. When a
// DATABASE_URL env var is set on Vercel (Neon Postgres), this endpoint
// lets every browser share one copy of the store data:
//
//   GET  /api/store  -> { configured, products, orders, content, updatedAt }
//   PUT  /api/store  -> replace the provided slices, returns { configured, saved, updatedAt }
//
// Storage is JSONB key-value, one table per slice:
//   store_products(key, value, position, updated_at)  key = product id
//   store_orders  (key, value, position, updated_at)  key = order id
//   store_content (key, value, position, updated_at)  key = 'settings' | 'users' | 'permissions'
//
// `position` preserves the frontend array order (newest first). A PUT is a
// whole-slice snapshot: rows missing from the payload are deleted, so
// product/order deletions sync too. Concurrent writers are last-write-wins
// per slice — fine for this demo, not a multi-writer production design.
//
// Without DATABASE_URL (or without the `pg` package installed) every
// request answers { configured: false } with HTTP 200 and the frontend
// stays in localStorage-only mode. Nothing here is required for the demo
// accounts/roles, which keep working offline.
//
// Security note: this is demo software with demo logins, so by default the
// PUT is unauthenticated — anyone who finds the endpoint could overwrite
// the synced store data. Set STORE_WRITE_TOKEN in the environment to
// require a matching `x-store-token` header on PUT (admins enter the same
// token in Admin -> Settings -> Server Sync; browsers without it, e.g.
// customers checking out, then keep their changes local-only).

const MAX_BODY_BYTES = 4 * 1024 * 1024; // Vercel request limit is ~4.5 MB
const MAX_ITEMS = 2000;
const CONTENT_KEYS = ['settings', 'users', 'permissions'];
const TABLES = {
    products: 'store_products',
    orders: 'store_orders',
    content: 'store_content',
};

let pool = null;
let poolFailed = false;
let tablesReady = null;

async function getPool() {
    if (!process.env.DATABASE_URL || poolFailed) return null;
    if (pool) return pool;
    let pg;
    try {
        pg = await import('pg');
    } catch {
        // pg not installed yet (e.g. dependency added but not deployed):
        // degrade to local-only instead of crashing the function.
        poolFailed = true;
        return null;
    }
    const url = process.env.DATABASE_URL;
    const isLocal = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(url);
    pool = new pg.default.Pool({
        connectionString: url,
        max: 3,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 10000,
        // Neon requires TLS; its certificates chain to a public CA, but
        // pooled endpoints are commonly used with verification relaxed.
        ssl: isLocal ? false : { rejectUnauthorized: false },
    });
    pool.on('error', (err) => console.error('store sync pool error:', err.message));
    return pool;
}

function ensureTables(db) {
    if (!tablesReady) {
        tablesReady = (async () => {
            for (const table of Object.values(TABLES)) {
                await db.query(
                    `CREATE TABLE IF NOT EXISTS ${table} (
                        key TEXT PRIMARY KEY,
                        value JSONB NOT NULL,
                        position INTEGER NOT NULL DEFAULT 0,
                        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
                    )`
                );
            }
        })().catch((err) => {
            tablesReady = null; // allow a retry on the next request
            throw err;
        });
    }
    return tablesReady;
}

function send(res, status, body) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
}

async function readBody(req) {
    if (req.body !== undefined && req.body !== null && req.body !== '') {
        return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) {
            const err = new Error('Payload too large');
            err.status = 413;
            throw err;
        }
        chunks.push(chunk);
    }
    return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// Validate one products/orders slice: array of objects, each with an id.
function validateItems(value, label) {
    if (!Array.isArray(value)) return `${label} must be an array`;
    if (value.length > MAX_ITEMS) return `${label} has too many items (max ${MAX_ITEMS})`;
    const seen = new Set();
    for (const item of value) {
        if (!isPlainObject(item) || item.id === undefined || item.id === null) {
            return `${label} items must be objects with an id`;
        }
        const key = String(item.id);
        if (seen.has(key)) return `${label} has a duplicate id: ${key}`;
        seen.add(key);
    }
    return null;
}

function validateContent(content) {
    if (!isPlainObject(content)) return 'content must be an object';
    for (const [key, value] of Object.entries(content)) {
        if (!CONTENT_KEYS.includes(key)) return `unknown content key: ${key}`;
        if (key === 'users') {
            const err = validateItems(value, 'content.users');
            if (err) return err;
        } else if (!isPlainObject(value)) {
            return `content.${key} must be an object`;
        }
    }
    return null;
}

// Replace one table's rows with the given [key, value] entries, in order.
async function replaceSlice(client, table, entries) {
    await client.query(`DELETE FROM ${table}`);
    for (let i = 0; i < entries.length; i += 1) {
        const [key, value] = entries[i];
        await client.query(
            `INSERT INTO ${table} (key, value, position, updated_at)
             VALUES ($1, $2::jsonb, $3, now())`,
            [key, JSON.stringify(value), i]
        );
    }
}

async function handleGet(db, res) {
    const [products, orders, content] = await Promise.all([
        db.query(`SELECT value, updated_at FROM ${TABLES.products} ORDER BY position ASC`),
        db.query(`SELECT value, updated_at FROM ${TABLES.orders} ORDER BY position ASC`),
        db.query(`SELECT key, value, updated_at FROM ${TABLES.content}`),
    ]);
    const contentOut = {};
    let updatedAt = null;
    const track = (rows) => rows.forEach((r) => {
        const t = r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at;
        if (t && (!updatedAt || t > updatedAt)) updatedAt = t;
    });
    track(products.rows); track(orders.rows); track(content.rows);
    for (const row of content.rows) {
        if (CONTENT_KEYS.includes(row.key)) contentOut[row.key] = row.value;
    }
    return send(res, 200, {
        configured: true,
        // null (not []) when the table is empty, so the frontend can tell
        // "never synced, bootstrap from local" apart from "synced empty".
        products: products.rows.length ? products.rows.map((r) => r.value) : null,
        orders: orders.rows.length ? orders.rows.map((r) => r.value) : null,
        content: Object.keys(contentOut).length ? contentOut : null,
        updatedAt,
    });
}

async function handlePut(db, req, res) {
    const expectedToken = process.env.STORE_WRITE_TOKEN;
    if (expectedToken) {
        const given = req.headers['x-store-token'] || '';
        if (given !== expectedToken) {
            return send(res, 401, { configured: true, saved: false, error: 'Invalid or missing store write token' });
        }
    }

    let body;
    try {
        body = await readBody(req);
    } catch (err) {
        return send(res, err.status || 400, {
            configured: true, saved: false,
            error: err.status === 413 ? 'Payload too large — try smaller product images' : 'Invalid JSON body',
        });
    }
    if (!isPlainObject(body)) {
        return send(res, 400, { configured: true, saved: false, error: 'Body must be a JSON object' });
    }

    const slices = [];
    for (const name of ['products', 'orders']) {
        if (body[name] === undefined) continue;
        const err = validateItems(body[name], name);
        if (err) return send(res, 400, { configured: true, saved: false, error: err });
        slices.push([TABLES[name], body[name].map((item) => [String(item.id), item])]);
    }
    if (body.content !== undefined) {
        const err = validateContent(body.content);
        if (err) return send(res, 400, { configured: true, saved: false, error: err });
        slices.push([TABLES.content, Object.entries(body.content)]);
    }
    if (!slices.length) {
        return send(res, 400, { configured: true, saved: false, error: 'Nothing to save: send products, orders and/or content' });
    }

    const client = await db.connect();
    try {
        await client.query('BEGIN');
        for (const [table, entries] of slices) {
            // Content is keyed by name: only replace the keys provided, so
            // a settings-only push cannot wipe users/permissions.
            if (table === TABLES.content) {
                for (const [key, value] of entries) {
                    await client.query(
                        `INSERT INTO ${table} (key, value, position, updated_at)
                         VALUES ($1, $2::jsonb, 0, now())
                         ON CONFLICT (key) DO UPDATE
                         SET value = EXCLUDED.value, updated_at = now()`,
                        [key, JSON.stringify(value)]
                    );
                }
            } else {
                await replaceSlice(client, table, entries);
            }
        }
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
    } finally {
        client.release();
    }
    return send(res, 200, { configured: true, saved: true, updatedAt: new Date().toISOString() });
}

export default async function handler(req, res) {
    if (req.method !== 'GET' && req.method !== 'PUT') {
        return send(res, 405, { configured: Boolean(process.env.DATABASE_URL), error: 'GET or PUT only' });
    }
    const db = await getPool();
    if (!db) {
        // No DATABASE_URL (or pg missing): localStorage-only mode. HTTP 200
        // so the frontend treats this as a normal state, not an error.
        return send(res, 200, req.method === 'GET'
            ? { configured: false, products: null, orders: null, content: null, updatedAt: null }
            : { configured: false, saved: false });
    }
    try {
        await ensureTables(db);
        return req.method === 'GET' ? await handleGet(db, res) : await handlePut(db, req, res);
    } catch (err) {
        console.error('store sync error:', err.message);
        return send(res, 500, { configured: true, saved: false, error: 'Server sync failed' });
    }
}
