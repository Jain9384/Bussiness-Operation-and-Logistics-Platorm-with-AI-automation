require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
app.use(cors());

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'healthy', service: 'api-gateway', architecture: 'microservices' }));

// --- RBAC Security Middleware Placeholder ---
// In production, this verifies JWTs from Keycloak/Auth0 using RS256
const rbacMiddleware = (req, res, next) => {
    // For MVP/Placeholder: read role from header or default to guest
    const userRole = req.headers['x-user-role'] || 'guest';
    req.user = { role: userRole };

    // Example future logic:
    // if (req.path.startsWith('/v1/analytics') && userRole !== 'admin') {
    //     return res.status(403).json({ error: 'Forbidden: Admin access required' });
    // }

    next();
};

// Apply RBAC to all API routes
app.use('/api', rbacMiddleware);

// Microservice Proxies
app.use('/api/orders', createProxyMiddleware({
    target: 'http://localhost:4000',
    changeOrigin: true
}));

app.use('/api/inventory', createProxyMiddleware({
    target: 'http://localhost:8001',
    changeOrigin: true
}));

app.use('/api/logistics', createProxyMiddleware({
    target: 'http://localhost:8002',
    changeOrigin: true
}));

app.use('/api/v1/images', createProxyMiddleware({
    target: 'http://localhost:8003',
    changeOrigin: true
}));

// Legacy routes for dashboard compatibility
app.use('/api/v1/shipments', createProxyMiddleware({
    target: 'http://localhost:8002/api/logistics',
    changeOrigin: true,
    pathRewrite: { '^/api/v1/shipments': '' }
}));

app.use('/api/v1/inventory', createProxyMiddleware({
    target: 'http://localhost:8001/api/inventory',
    changeOrigin: true,
    pathRewrite: { '^/api/v1/inventory': '' }
}));

// Proxy remaining legacy monolith routes back to port 8000
app.use('/api/v1/analytics', createProxyMiddleware({
    target: 'http://localhost:8000/api/v1/analytics',
    changeOrigin: true,
    pathRewrite: { '^/api/v1/analytics': '' }
}));

app.use('/api/v1/alerts', createProxyMiddleware({
    target: 'http://localhost:8000/api/v1/alerts',
    changeOrigin: true,
    pathRewrite: { '^/api/v1/alerts': '' }
}));

app.use('/api/v1/decisions', createProxyMiddleware({
    target: 'http://localhost:8000/api/v1/decisions',
    changeOrigin: true,
    pathRewrite: { '^/api/v1/decisions': '' }
}));

app.use('/api/v1/simulation', createProxyMiddleware({
    target: 'http://localhost:8000/api/v1/simulation',
    changeOrigin: true,
    pathRewrite: { '^/api/v1/simulation': '' }
}));

const PORT = 8080; // Running on 8080 to avoid clashing with the old Monolith on 8000
app.listen(PORT, () => {
    console.log(`🚀 API Gateway (Node.js) running on port ${PORT}`);
});
