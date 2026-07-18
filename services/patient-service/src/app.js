import { z } from 'zod';
import { createBaseApp, authRequired, requireRoles, validate, addErrorHandling, ApiError, normalizePagination } from './common.js';
const schema=z.object({firstName:z.string().min(2).max(80),lastName:z.string().min(2).max(120),email:z.string().email().nullable().optional().or(z.literal('')),phone:z.string().min(7).max(20),birthDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),active:z.boolean().optional()});
export function createApp(repository,{jwtSecret}={}){
 const secret=jwtSecret||process.env.JWT_SECRET||'dev-secret-change-me'; const app=createBaseApp({serviceName:'patient-service',repository}); app.use('/api/patients',authRequired(secret));
 app.get('/api/patients',async(req,res,next)=>{try{const p=normalizePagination(req.query); const active=req.query.active===undefined?undefined:req.query.active==='true'; const result=await repository.list({search:req.query.search||'',active,...p}); res.json({data:result.rows,pagination:{page:p.page,pageSize:p.pageSize,total:result.total}});}catch(e){next(e)}});
 app.get('/api/patients/:id',async(req,res,next)=>{try{const item=await repository.get(req.params.id); if(!item)throw new ApiError(404,'PATIENT_NOT_FOUND','Paciente no encontrado.'); res.json({data:item});}catch(e){next(e)}});
 app.post('/api/patients',requireRoles('ADMIN','RECEPTION'),validate(schema),async(req,res,next)=>{try{res.status(201).json({data:await repository.create(req.body)});}catch(e){next(e)}});
 app.put('/api/patients/:id',requireRoles('ADMIN','RECEPTION'),validate(schema),async(req,res,next)=>{try{const item=await repository.update(req.params.id,req.body); if(!item)throw new ApiError(404,'PATIENT_NOT_FOUND','Paciente no encontrado.'); res.json({data:item});}catch(e){next(e)}});
 app.delete('/api/patients/:id',requireRoles('ADMIN'),async(req,res,next)=>{try{const item=await repository.deactivate(req.params.id); if(!item)throw new ApiError(404,'PATIENT_NOT_FOUND','Paciente no encontrado.'); res.json({data:item});}catch(e){next(e)}});
 addErrorHandling(app); return app;
}
