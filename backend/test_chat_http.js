require('dotenv').config();
const http = require('http');

// First get a JWT token by calling the login endpoint
function postRequest(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const opts = {
      hostname: 'localhost', port: 5002, path, method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    };
    const req = http.request(opts, (res) => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
        catch { resolve({ status: res.statusCode, body: raw }); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function main() {
  // Login
  console.log('[1] Logging in...');
  const login = await postRequest('/api/auth/login', {
    email: 'admin@logistics.com', password: 'admin123'
  });
  console.log('Login status:', login.status);
  if (login.status !== 200) {
    console.log('Login response:', JSON.stringify(login.body).substring(0, 300));
    // Try alternate credentials
    const login2 = await postRequest('/api/auth/login', { email: 'admin@admin.com', password: 'password' });
    console.log('Alt login status:', login2.status, JSON.stringify(login2.body).substring(0, 200));
    process.exit(0);
  }
  const token = login.body.token || login.body.data?.token;
  console.log('[2] Got token:', token ? 'YES' : 'NO');

  // Send chat query
  console.log('\n[3] Sending system overview query...');
  const chat = await postRequest('/api/chat/', {
    query: 'Give me a full system overview',
    session_id: 'test-' + Date.now()
  }, token);
  console.log('Chat status:', chat.status);
  const resp = chat.body?.response || chat.body;
  console.log('\n=== AI RESPONSE ===');
  console.log(typeof resp === 'string' ? resp.substring(0, 1000) : JSON.stringify(resp).substring(0, 1000));
  process.exit(0);
}
main().catch(e => { console.error(e.message); process.exit(1); });
