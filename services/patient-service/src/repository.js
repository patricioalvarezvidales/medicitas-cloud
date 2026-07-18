import pg from 'pg';
import { randomUUID } from 'node:crypto';

const seeds = [
 { id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', firstName:'María', lastName:'López Ramírez', email:'maria@example.local', phone:'3311111111', birthDate:'1990-05-12', active:true },
 { id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', firstName:'Jorge', lastName:'Martínez Silva', email:'jorge@example.local', phone:'3322222222', birthDate:'1984-11-03', active:true },
 { id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', firstName:'Lucía', lastName:'Hernández Díaz', email:'lucia@example.local', phone:'3333333333', birthDate:'1997-02-24', active:true }
];

export class MemoryPatientRepository {
  constructor(){ this.items=[]; }
  async init(){ this.items=structuredClone(seeds).map(x=>({...x,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()})); }
  async ready(){ return true; }
  async list({search='',active,pageSize=25,offset=0}) {
    let rows=this.items.filter(x=>!search || `${x.firstName} ${x.lastName} ${x.email} ${x.phone}`.toLowerCase().includes(search.toLowerCase()));
    if(active!==undefined) rows=rows.filter(x=>x.active===active);
    return { rows: rows.slice(offset,offset+pageSize), total: rows.length };
  }
  async get(id){ return this.items.find(x=>x.id===id)||null; }
  async create(data){ const now=new Date().toISOString(); const item={id:randomUUID(),...data,active:true,createdAt:now,updatedAt:now}; this.items.push(item); return item; }
  async update(id,data){ const i=this.items.findIndex(x=>x.id===id); if(i<0)return null; this.items[i]={...this.items[i],...data,updatedAt:new Date().toISOString()}; return this.items[i]; }
  async deactivate(id){ return this.update(id,{active:false}); }
}

export class PgPatientRepository {
  constructor(url){ this.pool=new pg.Pool({connectionString:url,max:10}); }
  async init(){
    await this.pool.query('CREATE SCHEMA IF NOT EXISTS patients');
    await this.pool.query(`CREATE TABLE IF NOT EXISTS patients.patients (
      id uuid PRIMARY KEY, first_name text NOT NULL, last_name text NOT NULL, email text,
      phone text NOT NULL, birth_date date, active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    for(const x of seeds) await this.pool.query(`INSERT INTO patients.patients (id,first_name,last_name,email,phone,birth_date,active)
      VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(id) DO NOTHING`,[x.id,x.firstName,x.lastName,x.email,x.phone,x.birthDate,x.active]);
  }
  async ready(){ await this.pool.query('SELECT 1'); }
  async list({search='',active,pageSize=25,offset=0}){
    const where=[]; const params=[];
    if(search){ params.push(`%${search}%`); where.push(`concat_ws(' ',first_name,last_name,email,phone) ILIKE $${params.length}`); }
    if(active!==undefined){ params.push(active); where.push(`active=$${params.length}`); }
    const clause=where.length?`WHERE ${where.join(' AND ')}`:'';
    const count=(await this.pool.query(`SELECT count(*)::int total FROM patients.patients ${clause}`,params)).rows[0].total;
    params.push(pageSize,offset);
    const {rows}=await this.pool.query(`SELECT id,first_name AS "firstName",last_name AS "lastName",email,phone,birth_date::text AS "birthDate",active,created_at AS "createdAt",updated_at AS "updatedAt" FROM patients.patients ${clause} ORDER BY first_name,last_name LIMIT $${params.length-1} OFFSET $${params.length}`,params);
    return {rows,total:count};
  }
  async get(id){ const {rows}=await this.pool.query(`SELECT id,first_name AS "firstName",last_name AS "lastName",email,phone,birth_date::text AS "birthDate",active,created_at AS "createdAt",updated_at AS "updatedAt" FROM patients.patients WHERE id=$1`,[id]); return rows[0]||null; }
  async create(data){ const id=randomUUID(); const {rows}=await this.pool.query(`INSERT INTO patients.patients(id,first_name,last_name,email,phone,birth_date) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,first_name AS "firstName",last_name AS "lastName",email,phone,birth_date::text AS "birthDate",active,created_at AS "createdAt",updated_at AS "updatedAt"`,[id,data.firstName,data.lastName,data.email||null,data.phone,data.birthDate||null]); return rows[0]; }
  async update(id,data){ const current=await this.get(id); if(!current)return null; const n={...current,...data}; const {rows}=await this.pool.query(`UPDATE patients.patients SET first_name=$2,last_name=$3,email=$4,phone=$5,birth_date=$6,active=$7,updated_at=now() WHERE id=$1 RETURNING id,first_name AS "firstName",last_name AS "lastName",email,phone,birth_date::text AS "birthDate",active,created_at AS "createdAt",updated_at AS "updatedAt"`,[id,n.firstName,n.lastName,n.email||null,n.phone,n.birthDate||null,n.active]); return rows[0]; }
  async deactivate(id){ return this.update(id,{active:false}); }
}
export async function createRepository(){ const r=process.env.DB_MODE==='memory'||!process.env.DATABASE_URL?new MemoryPatientRepository():new PgPatientRepository(process.env.DATABASE_URL); await r.init(); return r; }
