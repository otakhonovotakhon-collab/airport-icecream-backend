const http = require('http');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  const auth = 'Basic ' + Buffer.from('user:1234758691!').toString('base64');
  const options = {
    hostname: '185.43.6.131', port: 3001, path: '/api/products',
    method: 'GET', headers: { 'Authorization': auth }
  };

  try {
    const data = await new Promise((resolve, reject) => {
      const r = http.request(options, (resp) => {
        let body = ''; resp.on('data', c => body += c); resp.on('end', () => resolve(body));
      });
      r.on('error', reject);
      r.setTimeout(10000, () => reject(new Error('Timeout')));
      r.end();
    });
    res.setHeader('Content-Type', 'application/json');
    res.status(200).send(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
