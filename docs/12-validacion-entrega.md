# Reporte de validación de la entrega

Fecha de validación: 2026-07-09.

## Validaciones ejecutadas

| Validación | Resultado |
|---|---|
| Pruebas de Auth Service | 2 aprobadas |
| Pruebas de Patient Service | 1 aprobada |
| Pruebas de Doctor Service | 1 aprobada |
| Pruebas de Appointment Service | 1 aprobada |
| Compilación de producción de React/Vite | Aprobada |
| Auditoría npm de dependencias de producción | 0 vulnerabilidades reportadas en los cinco proyectos |
| Inicio de los cuatro microservicios en modo memoria | Aprobado |
| Health/readiness de los cuatro servicios | Aprobado |
| Login integrado | Aprobado |
| Consulta integrada de pacientes y médicos | Aprobada |
| Consulta de disponibilidad | 10 franjas disponibles en el escenario probado |
| Creación integrada de cita | HTTP 201, estado SCHEDULED |
| Protección contra doble reservación | HTTP 409, código SCHEDULE_CONFLICT |
| Inicio del frontend en Vite y proxy a Auth Service | Aprobado |
| Validación sintáctica de archivos YAML no templados | Aprobada |

## Comandos principales ejecutados

```bash
npm test
npm run build
npm audit --audit-level=high --omit=dev
```

También se iniciaron los servicios con `DB_MODE=memory` y se ejecutaron solicitudes HTTP reales entre Appointment, Patient y Doctor Service.

## Validaciones pendientes en el equipo del usuario

El entorno de generación no incluye un daemon Docker ni una instalación de Helm/Kubernetes. Por ello deben ejecutarse en un equipo con esas herramientas:

```bash
docker compose config
docker compose up --build -d
./scripts/smoke-test.sh
helm lint helm/medicitas
helm template medicitas helm/medicitas -f helm/medicitas/values-dev.yaml
```

Después deberá comprobarse el despliegue real en AKS, los targets de Prometheus, el dashboard de Grafana, el HPA, la autorrecuperación y el upgrade/rollback.
