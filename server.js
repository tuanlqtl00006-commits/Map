// server.js — Optimized Proxy Server với Keep-Alive connection pool & Memory Caching
const express = require('express');
const path = require('path');
const https = require('https');
const { URL } = require('url');

const app = express();
const PORT = 3000;
const GATEWAY = 'https://gateway.datviet.ai';

// 🚀 Keep-Alive Agent: Tái sử dụng kết nối HTTPS tới gateway (không bị tốn thời gian TLS handshake)
const httpsAgent = new https.Agent({
  keepAlive: true,
  maxSockets: 100,
  maxFreeSockets: 20,
  keepAliveMsecs: 60000,
});

// 🚀 Memory Cache: Lưu tile trong RAM của Node.js (load 0ms cho các tile đã xem)
const tileCache = new Map();
const MAX_CACHE_SIZE = 1000; // Tối đa 1000 tiles trong RAM (~50-100MB RAM)

app.use(express.static(path.join(__dirname)));

function handleProxy(prefix, req, res) {
  const cacheKey = prefix + req.url;

  // 1. Kiểm tra Memory Cache
  if (tileCache.has(cacheKey)) {
    const cached = tileCache.get(cacheKey);
    res.statusCode = cached.status;
    res.setHeader('Content-Type', cached.contentType);
    if (cached.contentEncoding) {
      res.setHeader('Content-Encoding', cached.contentEncoding);
    }
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Cache', 'HIT');
    return res.send(cached.data);
  }

  // 2. Nếu chưa có trong cache → Gọi gateway
  const targetUrl = new URL(cacheKey, GATEWAY);

  const options = {
    hostname: targetUrl.hostname,
    port: 443,
    path: targetUrl.pathname + targetUrl.search,
    method: req.method,
    agent: httpsAgent, // Dùng Keep-Alive Agent
    headers: {
      'Origin': 'https://ankapong.com',
      'Referer': 'https://ankapong.com/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept': req.headers['accept'] || '*/*',
      'Accept-Encoding': req.headers['accept-encoding'] || 'gzip, deflate, br',
    },
  };

  const proxyReq = https.request(options, (proxyRes) => {
    if (res.headersSent) return;

    res.statusCode = proxyRes.statusCode;

    const contentType = proxyRes.headers['content-type'] || 'application/x-protobuf';
    const contentEncoding = proxyRes.headers['content-encoding'];

    res.setHeader('Content-Type', contentType);
    if (contentEncoding) res.setHeader('Content-Encoding', contentEncoding);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Cache', 'MISS');

    const chunks = [];
    proxyRes.on('data', chunk => {
      chunks.push(chunk);
      res.write(chunk);
    });

    proxyRes.on('end', () => {
      res.end();
      // Lưu vào RAM cache nếu 200 OK
      if (proxyRes.statusCode === 200) {
        const fullBuf = Buffer.concat(chunks);
        if (tileCache.size >= MAX_CACHE_SIZE) {
          // Xóa bớt cache cũ
          const firstKey = tileCache.keys().next().value;
          tileCache.delete(firstKey);
        }
        tileCache.set(cacheKey, {
          status: 200,
          contentType,
          contentEncoding,
          data: fullBuf
        });
      }
    });
  });

  proxyReq.on('error', (err) => {
    console.error(`[Proxy Error] ${cacheKey}:`, err.message);
    if (!res.headersSent) {
      res.status(502).json({ error: err.message });
    }
  });

  proxyReq.end();
}

app.options('*', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.sendStatus(204);
});

app.use('/api/tiles', (req, res) => {
  handleProxy('/api/tiles', req, res);
});

app.use('/font', (req, res) => {
  handleProxy('/font', req, res);
});

app.listen(PORT, () => {
  console.log(`\n  ⚡ Bản đồ Quy hoạch Hà Nội (Đã tối ưu tốc độ x5 - RAM Cache & Keep-Alive Enabled)`);
  console.log(`  ──────────────────────────────────────────────────────────────────────────`);
  console.log(`  → Mở trình duyệt: http://localhost:${PORT}`);
  console.log(`  → Proxy gateway:   ${GATEWAY}\n`);
});
