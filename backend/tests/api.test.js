import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { PassThrough } from 'node:stream';
import app from '../src/app.js';

const TEST_ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@draineye.city';
const TEST_ADMIN_PASS =
  process.env.ADMIN_PASSWORD || process.env.DEMO_ADMIN_PASSWORD || 'admin123';

function requestApp(method, url, bodyObj = null, token = null) {
  return new Promise((resolve, reject) => {
    const rawBody = bodyObj !== null ? JSON.stringify(bodyObj) : '';
    const sock = new PassThrough();
    sock.remoteAddress = '127.0.0.1';

    const req = new http.IncomingMessage(sock);
    req.method = method;
    req.url = url;
    req.headers = {
      host: 'localhost:5000',
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(rawBody)),
    };
    if (token) req.headers.authorization = `Bearer ${token}`;

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      const sepIdx = raw.indexOf('\r\n\r\n');
      const bodyStr = sepIdx !== -1 ? raw.slice(sepIdx + 4) : raw;
      try {
        resolve({ status: res.statusCode, body: bodyStr ? JSON.parse(bodyStr) : null });
      } catch {
        resolve({ status: res.statusCode, body: bodyStr });
      }
      return origEnd(chunk, encoding, cb);
    };

    app(req, res, (err) => {
      if (err) reject(err);
    });

    process.nextTick(() => {
      if (rawBody) req.push(rawBody);
      req.push(null);
    });
  });
}

test('GET /api/health returns service status', async () => {
  const res = await requestApp('GET', '/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.service, 'draineye-backend');
});

test('Unknown /api route still returns JSON 404 when frontend dist exists', async () => {
  const res = await requestApp('GET', '/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.ok, false);
});

test('Auth register, login, /me, and role guards work end-to-end', async () => {
  const reg = await requestApp('POST', '/api/auth/register', {
    name: 'Test Citizen',
    email: 'citizen.test@example.com',
    password: 'password123',
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.body.user.role, 'citizen');
  assert.equal('passwordHash' in reg.body.user, false);

  const dup = await requestApp('POST', '/api/auth/register', {
    name: 'Test Citizen',
    email: 'citizen.test@example.com',
    password: 'password123',
  });
  assert.equal(dup.status, 409);

  const meNoAuth = await requestApp('GET', '/api/auth/me');
  assert.equal(meNoAuth.status, 401);

  const meOk = await requestApp('GET', '/api/auth/me', null, reg.body.token);
  assert.equal(meOk.status, 200);
  assert.equal(meOk.body.user.email, 'citizen.test@example.com');

  const adminLogin = await requestApp('POST', '/api/auth/login', {
    email: TEST_ADMIN_EMAIL,
    password: TEST_ADMIN_PASS,
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.body.user.role, 'admin');

  // Registered users list must be blocked for unauthenticated & citizen users, allowed for admin
  const usersUnauth = await requestApp('GET', '/api/auth/users');
  assert.equal(usersUnauth.status, 401);

  const usersCitizen = await requestApp('GET', '/api/auth/users', null, reg.body.token);
  assert.equal(usersCitizen.status, 403);

  const usersAdmin = await requestApp('GET', '/api/auth/users', null, adminLogin.body.token);
  assert.equal(usersAdmin.status, 200);
  assert.ok(usersAdmin.body.count >= 2);
  assert.ok(usersAdmin.body.data.every((u) => !('passwordHash' in u)));
});

test('Reports CRUD validates inputs and enforces admin-only visibility', async () => {
  const badLat = await requestApp('POST', '/api/reports', {
    title: 'Missing coords',
    location: 'Main St',
    latitude: '',
    longitude: '',
    description: 'Should reject empty coords',
  });
  assert.equal(badLat.status, 400);

  const created = await requestApp('POST', '/api/reports', {
    title: 'Phase 9 Test Grate',
    location: 'Link Road',
    latitude: 19.08,
    longitude: 72.88,
    severity: 'High',
    description: 'Automated test blockage.',
  });
  assert.equal(created.status, 201);
  const id = created.body.data._id;

  // Unauthenticated and citizen users must NOT be able to view requests
  const listUnauth = await requestApp('GET', '/api/reports');
  assert.equal(listUnauth.status, 401);

  const itemUnauth = await requestApp('GET', `/api/reports/${id}`);
  assert.equal(itemUnauth.status, 401);

  const citizenReg = await requestApp('POST', '/api/auth/register', {
    name: 'Other Citizen',
    email: 'other.citizen@example.com',
    password: 'password123',
  });
  const listCitizen = await requestApp('GET', '/api/reports', null, citizenReg.body.token);
  assert.equal(listCitizen.status, 403);

  const itemCitizen = await requestApp('GET', `/api/reports/${id}`, null, citizenReg.body.token);
  assert.equal(itemCitizen.status, 403);

  const unauthPatch = await requestApp('PATCH', `/api/reports/${id}`, { status: 'Resolved' });
  assert.equal(unauthPatch.status, 401);

  const adminLogin = await requestApp('POST', '/api/auth/login', {
    email: TEST_ADMIN_EMAIL,
    password: TEST_ADMIN_PASS,
  });
  const adminToken = adminLogin.body.token;

  const listAdmin = await requestApp('GET', '/api/reports', null, adminToken);
  assert.equal(listAdmin.status, 200);
  assert.ok(listAdmin.body.count >= 1);

  const itemAdmin = await requestApp('GET', `/api/reports/${id}`, null, adminToken);
  assert.equal(itemAdmin.status, 200);

  const patched = await requestApp(
    'PATCH',
    `/api/reports/${id}`,
    { status: 'In Progress' },
    adminToken
  );
  assert.equal(patched.status, 200);
  assert.equal(patched.body.data.status, 'In Progress');

  const deleted = await requestApp('DELETE', `/api/reports/${id}`, null, adminToken);
  assert.equal(deleted.status, 200);

  const afterDel = await requestApp('GET', `/api/reports/${id}`, null, adminToken);
  assert.equal(afterDel.status, 404);
});

test('Weather, AI prediction, and Admin zone recalculation endpoints work', async () => {
  const weather = await requestApp('GET', '/api/weather?city=Pune&lat=&lon=');
  assert.equal(weather.status, 200);
  assert.equal(weather.body.data.city, 'Pune');
  assert.ok(Array.isArray(weather.body.data.forecast));

  const pred = await requestApp('POST', '/api/predict', {
    rainfall_mm: 60,
    humidity: 90,
    blocked_drains: 5,
    elevation_m: 4,
    drainage_capacity: 30,
  });
  assert.equal(pred.status, 200);
  assert.equal(pred.body.data.risk_level, 'Critical');

  const stats = await requestApp('GET', '/api/stats');
  assert.equal(stats.status, 200);
  assert.ok(stats.body.data.byStatus);
  assert.ok(stats.body.data.bySeverity);

  const zones = await requestApp('GET', '/api/zones');
  assert.equal(zones.status, 200);
  const zoneId = zones.body.data[0]._id;

  const adminLogin = await requestApp('POST', '/api/auth/login', {
    email: TEST_ADMIN_EMAIL,
    password: TEST_ADMIN_PASS,
  });

  const recalc = await requestApp(
    'POST',
    `/api/zones/${zoneId}/recalculate`,
    null,
    adminLogin.body.token
  );
  assert.equal(recalc.status, 200);
  assert.equal(typeof recalc.body.data.riskScore, 'number');
});
