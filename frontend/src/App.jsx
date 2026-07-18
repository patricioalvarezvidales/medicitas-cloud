import { createContext, useContext, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api } from './api.js';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Agenda from './pages/Agenda.jsx';
import Patients from './pages/Patients.jsx';
import Doctors from './pages/Doctors.jsx';

const AuthContext=createContext(null);
export const useAuth=()=>useContext(AuthContext);
function loadSession(){try{return JSON.parse(localStorage.getItem('medicitas-session'))}catch{return null}}
export default function App(){
 const [session,setSession]=useState(loadSession);
 const value=useMemo(()=>({session,async login(email,password){const result=await api('/api/auth/login',{method:'POST',body:{email,password}});localStorage.setItem('medicitas-session',JSON.stringify(result));setSession(result)},logout(){localStorage.removeItem('medicitas-session');setSession(null)}}),[session]);
 return <AuthContext.Provider value={value}><Routes>
  <Route path="/login" element={session?<Navigate to="/" replace/>:<Login/>}/>
  <Route path="/*" element={session?<Layout/>:<Navigate to="/login" replace/>}>
   <Route index element={<Dashboard/>}/><Route path="agenda" element={<Agenda/>}/><Route path="pacientes" element={<Patients/>}/><Route path="medicos" element={<Doctors/>}/><Route path="*" element={<Navigate to="/" replace/>}/>
  </Route>
 </Routes></AuthContext.Provider>
}
