import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const targets={
 '/api/auth':'http://localhost:3001',
 '/api/patients':'http://localhost:3002',
 '/api/doctors':'http://localhost:3003',
 '/api/appointments':'http://localhost:3004'
};
export default defineConfig({plugins:[react()],server:{port:5173,proxy:targets}});
