# Requerimientos y trazabilidad

## Personas

- **Recepcionista:** programa y modifica citas rápidamente.
- **Médico:** consulta su agenda y cambia el estado clínico-operativo de una cita.
- **Administrador:** mantiene médicos, usuarios y operación.

## Requerimientos funcionales

| ID | Requerimiento | Prioridad | Criterio de aceptación | Componente |
|---|---|---|---|---|
| RF-01 | Autenticar usuarios | Must | Credenciales válidas generan JWT; inválidas responden 401 | Auth Service |
| RF-02 | Gestionar pacientes | Must | Alta, consulta, edición y baja lógica | Patient Service |
| RF-03 | Gestionar médicos y horarios | Must | Alta, consulta, edición y baja lógica | Doctor Service |
| RF-04 | Consultar disponibilidad | Must | Retorna franjas libres de 30 min dentro del horario | Appointment Service |
| RF-05 | Crear una cita | Must | Guarda paciente, médico, hora y motivo | Appointment Service |
| RF-06 | Evitar traslapes | Must | Segundo intento en el mismo intervalo responde 409 | Appointment Service |
| RF-07 | Cambiar estado | Must | Acepta cinco estados definidos y conserva auditoría | Appointment Service |
| RF-08 | Agenda diaria | Must | Filtra por fecha y médico | Frontend/API |
| RF-09 | Panel ejecutivo | Should | Muestra citas, confirmaciones e incidencias | Frontend |
| RF-10 | Roles | Should | Admin, recepción y médico tienen permisos diferenciados | Todos |

## Requerimientos no funcionales

| ID | Requerimiento | Evidencia |
|---|---|---|
| RNF-01 | p95 menor a 2 s en prueba académica | Grafana y carga controlada |
| RNF-02 | Recuperación automática de contenedor | Eliminar pod y observar reemplazo |
| RNF-03 | Despliegue sin indisponibilidad planificada | RollingUpdate con maxUnavailable 0 |
| RNF-04 | Escalamiento horizontal | HPA 2–5 réplicas |
| RNF-05 | Observabilidad | `/metrics`, dashboard y alertas |
| RNF-06 | Accesibilidad | Navegación por teclado, foco, etiquetas y contraste objetivo WCAG 2.2 AA |
| RNF-07 | Seguridad | JWT, roles, Helmet, usuario no root, secrets y CodeQL |
| RNF-08 | Mantenibilidad | Servicios separados, configuración por entorno y OpenAPI |

## Matriz de trazabilidad de prueba

| Requerimiento | Prueba | Resultado esperado |
|---|---|---|
| RF-01 | `auth.test.js` | Login correcto y ruta protegida |
| RF-02 | `patients.test.js` | Lista y alta de paciente |
| RF-03 | `doctors.test.js` | Lista de médicos |
| RF-05/RF-06 | `appointments.test.js` | Alta correcta y conflicto 409 |
| RNF-02 | `kubectl delete pod` | Deployment crea sustituto |
| RNF-03 | `helm upgrade` | Rollout completa con servicio disponible |
| RNF-05 | Prometheus Targets | Cuatro servicios en estado UP |
