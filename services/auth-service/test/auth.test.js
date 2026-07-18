import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MemoryAuthRepository } from '../src/repository.js';
import { createApp } from '../src/app.js';

test('inicia sesión con el usuario demo y protege /me', async () => {
  const repo = new MemoryAuthRepository(); await repo.init();
  const app = createApp(repo, { jwtSecret: 'test-secret' });
  const login = await request(app).post('/api/auth/login').send({ email: 'admin@medicitas.local', password: 'Demo123!' });
  assert.equal(login.status, 200); assert.ok(login.body.token);
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
  assert.equal(me.status, 200); assert.equal(me.body.user.role, 'ADMIN');
});

test('rechaza credenciales incorrectas', async () => {
  const repo = new MemoryAuthRepository(); await repo.init();
  const app = createApp(repo, { jwtSecret: 'test-secret' });
  const response = await request(app).post('/api/auth/login').send({ email: 'admin@medicitas.local', password: 'Incorrecta1!' });
  assert.equal(response.status, 401);
});
