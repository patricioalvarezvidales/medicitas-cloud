import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import jwt from 'jsonwebtoken';
import { Registry, collectDefaultMetrics, Counter, Histogram } from 'prom-client';
import { randomUUID } from 'node:crypto';

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createBaseApp({ serviceName, repository, corsOrigin = process.env.CORS_ORIGIN || '*' }) {
  const app = express();
  const register = new Registry();
  collectDefaultMetrics({ register, prefix: 'medicitas_' });
  const requests = new Counter({
    name: 'medicitas_http_requests_total',
    help: 'Total de solicitudes HTTP',
    labelNames: ['service', 'method', 'route', 'status'],
    registers: [register]
  });
  const duration = new Histogram({
    name: 'medicitas_http_request_duration_seconds',
    help: 'Duración de solicitudes HTTP en segundos',
    labelNames: ['service', 'method', 'route', 'status'],
    buckets: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
  });

  app.disable('x-powered-by');
  app.use((req, res, next) => {
    req.id = req.get('x-request-id') || randomUUID();
    res.setHeader('x-request-id', req.id);
    next();
  });
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors({ origin: corsOrigin === '*' ? true : corsOrigin.split(',').map(v => v.trim()), credentials: false }));
  app.use(compression());
  app.use(express.json({ limit: '256kb' }));

  app.use((req, res, next) => {
    const end = duration.startTimer();
    res.on('finish', () => {
      const route = req.route?.path || req.baseUrl || req.path || 'unknown';
      const labels = { service: serviceName, method: req.method, route, status: String(res.statusCode) };
      requests.inc(labels);
      end(labels);
    });
    next();
  });

  app.get('/health/live', (_req, res) => res.json({ status: 'ok', service: serviceName }));
  app.get('/health/ready', async (_req, res, next) => {
    try {
      await repository.ready();
      res.json({ status: 'ready', service: serviceName });
    } catch (error) { next(error); }
  });
  app.get('/metrics', async (_req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  });

  app.locals.metricsRegistry = register;
  app.locals.serviceName = serviceName;
  return app;
}

export function authRequired(secret = process.env.JWT_SECRET || 'dev-secret-change-me') {
  return (req, _res, next) => {
    const header = req.get('authorization') || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) return next(new ApiError(401, 'AUTH_REQUIRED', 'Debes iniciar sesión.'));
    try {
      req.user = jwt.verify(token, secret, { algorithms: ['HS256'] });
      next();
    } catch {
      next(new ApiError(401, 'INVALID_TOKEN', 'La sesión no es válida o expiró.'));
    }
  };
}

export function requireRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'FORBIDDEN', 'No tienes permisos para realizar esta operación.'));
    }
    next();
  };
}

export function validate(schema, part = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[part]);
    if (!parsed.success) {
      return next(new ApiError(400, 'VALIDATION_ERROR', 'Los datos enviados no son válidos.', parsed.error.flatten()));
    }
    req[part] = parsed.data;
    next();
  };
}

export function addErrorHandling(app) {
  app.use((_req, _res, next) => next(new ApiError(404, 'NOT_FOUND', 'Recurso no encontrado.')));
  app.use((error, req, res, _next) => {
    const status = Number(error.status) || 500;
    if (status >= 500) console.error(JSON.stringify({ level: 'error', requestId: req.id, message: error.message, stack: error.stack }));
    res.status(status).json({
      error: {
        code: error.code || 'INTERNAL_ERROR',
        message: status >= 500 ? 'Ocurrió un error interno.' : error.message,
        details: status >= 500 ? undefined : error.details,
        requestId: req.id
      }
    });
  });
}

export function normalizePagination(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 25));
  return { page, pageSize, offset: (page - 1) * pageSize };
}
