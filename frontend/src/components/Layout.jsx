import { CalendarDays, LayoutDashboard, LogOut, Menu, Stethoscope, Users, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../App.jsx';
const nav=[['/','Resumen',LayoutDashboard],['/agenda','Agenda',CalendarDays],['/pacientes','Pacientes',Users],['/medicos','Médicos',Stethoscope]];
export default function Layout(){const{session,logout}=useAuth();const[open,setOpen]=useState(false);return <div className="app-shell">
 <aside className={`sidebar ${open?'is-open':''}`} aria-label="Navegación principal">
  <div className="brand"><div className="brand-mark">M+</div><div><strong>MediCitas</strong><span>Cloud</span></div><button className="icon-button mobile-only" onClick={()=>setOpen(false)} aria-label="Cerrar menú"><X/></button></div>
  <nav>{nav.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setOpen(false)}><Icon size={20}/><span>{label}</span></NavLink>)}</nav>
  <div className="sidebar-footer"><div className="user-card"><div className="avatar">{session.user.name.split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div><strong>{session.user.name}</strong><span>{session.user.role==='ADMIN'?'Administración':session.user.role==='RECEPTION'?'Recepción':'Médico'}</span></div></div><button className="logout" onClick={logout}><LogOut size={18}/>Cerrar sesión</button></div>
 </aside>
 <main className="main"><header className="topbar"><button className="icon-button mobile-only" onClick={()=>setOpen(true)} aria-label="Abrir menú"><Menu/></button><div><span className="eyebrow">Clínica demostrativa</span><strong>Centro Médico Horizonte</strong></div><div className="system-status"><span></span>Sistema operativo</div></header><div className="content"><Outlet/></div></main>
 {open&&<button className="scrim" aria-label="Cerrar menú" onClick={()=>setOpen(false)}/>}</div>}
