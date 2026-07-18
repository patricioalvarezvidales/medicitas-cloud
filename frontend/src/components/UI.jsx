import { X } from 'lucide-react';
export function PageHeader({title,subtitle,action}){return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>}
export function StatCard({label,value,caption,icon:Icon,tone='teal'}){return <article className={`stat-card ${tone}`}><div className="stat-icon">{Icon&&<Icon size={22}/>}</div><div><span>{label}</span><strong>{value}</strong><small>{caption}</small></div></article>}
export function StatusBadge({status}){const map={SCHEDULED:'Programada',CONFIRMED:'Confirmada',COMPLETED:'Atendida',CANCELLED:'Cancelada',NO_SHOW:'No asistió'};return <span className={`status-badge status-${status?.toLowerCase()}`}>{map[status]||status}</span>}
export function Modal({title,children,onClose,footer}){return <div className="modal-backdrop" role="presentation" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Cerrar"><X/></button></header><div className="modal-body">{children}</div>{footer&&<footer>{footer}</footer>}</section></div>}
export function EmptyState({title,description}){return <div className="empty-state"><div>+</div><h3>{title}</h3><p>{description}</p></div>}
export function ErrorBanner({message}){return message?<div className="error-banner" role="alert">{message}</div>:null}
export function Loading(){return <div className="loading"><span></span><span></span><span></span><em>Cargando información</em></div>}
