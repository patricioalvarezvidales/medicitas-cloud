import pg from 'pg';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';

const demoUsers = [
  { id: '00000000-0000-4000-8000-000000000001', name: 'Ana Administradora', email: 'admin@medicitas.local', role: 'ADMIN', doctorId: null },
  { id: '00000000-0000-4000-8000-000000000002', name: 'Rosa Recepción', email: 'recepcion@medicitas.local', role: 'RECEPTION', doctorId: null },
  { id: '00000000-0000-4000-8000-000000000003', name: 'Dr. Carlos Mendoza', email: 'doctor@medicitas.local', role: 'DOCTOR', doctorId: '11111111-1111-4111-8111-111111111111' }
];

export class MemoryAuthRepository {
  constructor() { this.users = []; }
  async init() {
    const passwordHash = await bcrypt.hash('Demo123!', 10);
    this.users = demoUsers.map(u => ({ ...u, passwordHash, active: true }));
  }
  async ready() { return true; }
  async findByEmail(email) { return this.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null; }
  async findById(id) { return this.users.find(u => u.id === id) || null; }
  async list() { return this.users.map(({ passwordHash, ...u }) => u); }
  async create({ name, email, passwordHash, role, doctorId }) {
    const user = { id: randomUUID(), name, email: email.toLowerCase(), passwordHash, role, doctorId: doctorId || null, active: true };
    this.users.push(user); return user;
  }
}

export class PgAuthRepository {
  constructor(connectionString) { this.pool = new pg.Pool({ connectionString, max: 10 }); }
  async init() {
    await this.pool.query(`CREATE SCHEMA IF NOT EXISTS auth`);
    await this.pool.query(`CREATE TABLE IF NOT EXISTS auth.users (
      id uuid PRIMARY KEY, name text NOT NULL, email text UNIQUE NOT NULL,
      password_hash text NOT NULL, role text NOT NULL CHECK (role IN ('ADMIN','RECEPTION','DOCTOR')),
      doctor_id uuid NULL, active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    const passwordHash = await bcrypt.hash('Demo123!', 10);
    for (const user of demoUsers) {
      await this.pool.query(`INSERT INTO auth.users (id,name,email,password_hash,role,doctor_id)
        VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (email) DO NOTHING`,
        [user.id,user.name,user.email,passwordHash,user.role,user.doctorId]);
    }
  }
  async ready() { await this.pool.query('SELECT 1'); }
  async findByEmail(email) {
    const { rows } = await this.pool.query(`SELECT id,name,email,password_hash AS "passwordHash",role,doctor_id AS "doctorId",active FROM auth.users WHERE lower(email)=lower($1)`, [email]);
    return rows[0] || null;
  }
  async findById(id) {
    const { rows } = await this.pool.query(`SELECT id,name,email,role,doctor_id AS "doctorId",active FROM auth.users WHERE id=$1`, [id]);
    return rows[0] || null;
  }
  async list() {
    const { rows } = await this.pool.query(`SELECT id,name,email,role,doctor_id AS "doctorId",active,created_at AS "createdAt" FROM auth.users ORDER BY name`);
    return rows;
  }
  async create({ name, email, passwordHash, role, doctorId }) {
    const id = randomUUID();
    const { rows } = await this.pool.query(`INSERT INTO auth.users (id,name,email,password_hash,role,doctor_id) VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING id,name,email,role,doctor_id AS "doctorId",active`, [id,name,email.toLowerCase(),passwordHash,role,doctorId || null]);
    return rows[0];
  }
}

export async function createRepository() {
  const repo = process.env.DB_MODE === 'memory' || !process.env.DATABASE_URL
    ? new MemoryAuthRepository()
    : new PgAuthRepository(process.env.DATABASE_URL);
  await repo.init(); return repo;
}
