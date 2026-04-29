import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars before anything else
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

import { config } from './config';
import { testConnection } from './config/database';
import alertsRoutes from './routes/alerts';
import workforceRoutes from './routes/workforce';
import partsRoutes from './routes/parts';
import workflowRoutes from './routes/workflow';
import { initWebSocket } from './websocket/liveUpdates';
import { startSimulation } from './services/simulationService';

const app = express();

// ── Middleware ──
app.use(cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Request Logger ──
app.use((req, _res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// ── API Routes ──
app.use('/api/alerts', alertsRoutes);
app.use('/api/workforce', workforceRoutes);
app.use('/api/scm', partsRoutes);
app.use('/api/workflow', workflowRoutes);

// ── Health Check ──
app.get('/api/health', async (_req, res) => {
  const dbConnected = await testConnection();
  res.json({
    status: dbConnected ? 'healthy' : 'degraded',
    service: 'Southwest Predictive Maintenance API',
    version: '1.0.0',
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ── Root ──
app.get('/', (_req, res) => {
  res.json({
    service: 'Southwest Airlines - Predictive Maintenance Backend',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      alerts: 'GET /api/alerts',
      alertDetail: 'GET /api/alerts/:aircraftId',
      alertStats: 'GET /api/alerts/stats',
      sensorReadings: 'GET /api/alerts/:aircraftId/sensors',
      engineers: 'GET /api/workforce/engineers',
      workforceSummary: 'GET /api/workforce/engineers/summary',
      workOrders: 'GET /api/workforce/work-orders',
      workOrderDetail: 'GET /api/workforce/work-orders/:id',
      parts: 'GET /api/scm/parts',
      inventory: 'GET /api/scm/inventory',
      suppliers: 'GET /api/scm/suppliers',
      procurement: 'GET /api/scm/procurement',
      shipments: 'GET /api/scm/shipments',
      warehouses: 'GET /api/scm/warehouses',
      criticalStock: 'GET /api/scm/critical-stock',
      dashboard: 'GET /api/workflow/dashboard',
      workflow: 'GET /api/workflow/:workOrderId',
      agents: 'GET /api/workflow/:workOrderId/agents',
      activityLog: 'GET /api/workflow/activity-log',
    },
    websocket: `ws://localhost:${config.server.wsPort}`,
  });
});

// ── 404 Handler ──
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// ── Error Handler ──
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Global error handlers ──
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

// ── Start ──
async function start() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Southwest Airlines - Predictive Maintenance Backend');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Test DB connection
  const dbOk = await testConnection();
  if (!dbOk) {
    console.error('❌ Cannot start: Database connection failed.');
    console.error('   Make sure MySQL is running and the database exists.');
    console.error('   Run: npm run migrate && npm run seed');
    process.exit(1);
  }

  // Start HTTP server
  const server = app.listen(config.server.port, '0.0.0.0', () => {
    console.log(`🚀 REST API:    http://localhost:${config.server.port}`);
    console.log(`📋 API Docs:    http://localhost:${config.server.port}/`);
    console.log(`❤️  Health:      http://localhost:${config.server.port}/api/health`);
  });

  server.on('error', (err: any) => {
    console.error('Server error:', err);
  });

  // Start WebSocket server
  try {
    initWebSocket(config.server.wsPort);
  } catch (e) {
    console.error('WebSocket init error:', e);
  }

  // Start live simulation engine
  try {
    startSimulation();
  } catch (e) {
    console.error('Simulation init error:', e);
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

start().catch((err) => {
  console.error('Failed to start server:', err);
});
