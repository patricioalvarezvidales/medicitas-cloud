import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { createBaseApp, authRequired, requireRoles, validate, addErrorHandling, ApiError } from './common.js';

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8).max(128) });
const createUserSchema = z.object({
  name: z.string().min(2).max(100), email: z.string().email(), password: z.string().min(10).max(128),
  role: z.enum(['ADMIN','RECEPTION','DOCTOR']), doctorId: z.string().uuid().nullable().optional()
});

export function createApp(repository, options = {}) {
  const secret = options.jwtSecret || process.env.JWT_SECRET || 'dev-secret-change-me';
  const app = createBaseApp({ serviceName: 'auth-service', repository });
  const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

  app.post('/api/auth/login', loginLimiter, validate(loginSchema), async (req, res, next) => {
    try {
      const user = await repository.findByEmail(req.body.email);
      if (!user || !user.active || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos.');
      }
      const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, doctorId: user.doctorId || null };
      const token = jwt.sign(safeUser, secret, { algorithm: 'HS256', expiresIn: '8h', issuer: 'medicitas-auth' });
      res.json({ token, user: safeUser, expiresIn: 28800 });
    } catch (error) { next(error); }
  });

  app.get('/api/auth/me', authRequired(secret), async (req, res, next) => {
    try {
      const user = await repository.findById(req.user.id);
      if (!user || !user.active) throw new ApiError(401, 'USER_INACTIVE', 'El usuario ya no está activo.');
      res.json({ user });
    } catch (error) { next(error); }
  });

  app.get('/api/auth/users', authRequired(secret), requireRoles('ADMIN'), async (_req, res, next) => {
    try { res.json({ data: await repository.list() }); } catch (error) { next(error); }
  });

  app.post('/api/auth/users', authRequired(secret), requireRoles('ADMIN'), validate(createUserSchema), async (req, res, next) => {
    try {
      const passwordHash = await bcrypt.hash(req.body.password, 12);
      const user = await repository.create({ ...req.body, passwordHash });
      res.status(201).json({ data: user });
    } catch (error) {
      if (error.code === '23505') return next(new ApiError(409, 'EMAIL_EXISTS', 'El correo ya está registrado.'));
      next(error);
    }
  });

  addErrorHandling(app); return app;
}
