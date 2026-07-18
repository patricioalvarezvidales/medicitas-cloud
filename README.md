# MediCitas Cloud

Prototipo funcional de gestión de citas médicas basado en microservicios. Incluye frontend web, autenticación por roles, pacientes, médicos, disponibilidad, citas sin doble reservación, PostgreSQL, Docker Compose, Kubernetes, Helm, GitHub Actions, Prometheus y Grafana.

> Uso académico. Los datos incluidos son ficticios. No es un sistema certificado para almacenar expedientes clínicos ni datos de salud reales.

## Funciones entregadas

- Inicio de sesión con roles `ADMIN`, `RECEPTION` y `DOCTOR`.
- Administración de pacientes y médicos.
- Agenda diaria y consulta de disponibilidad en intervalos de 30 minutos.
- Creación, confirmación, atención, cancelación y registro de inasistencia.
- Regla transaccional para impedir citas traslapadas del mismo médico.
- APIs protegidas con JWT, validación Zod, Helmet, límites de payload y métricas.
- Imágenes Docker sin usuario root para los microservicios.
- Chart de Helm con rolling updates, probes, recursos, HPA, PDB y ServiceMonitor.
- Pipelines de CI, seguridad, publicación en GHCR y despliegue en AKS.
- Dashboard de Grafana y alertas de Prometheus.

## Arquitectura

```mermaid
flowchart LR
  U[Recepción / Médico / Administrador] --> I[Ingress o Nginx]
  I --> F[React Frontend]
  I --> A[Auth Service]
  I --> P[Patient Service]
  I --> D[Doctor Service]
  I --> C[Appointment Service]
  C --> P
  C --> D
  A --> DB[(PostgreSQL)]
  P --> DB
  D --> DB
  C --> DB
  PR[Prometheus] --> A
  PR --> P
  PR --> D
  PR --> C
  G[Grafana] --> PR
```

## Ejecución local recomendada

### Requisitos

- Docker Desktop con Docker Compose.
- 6 GB de RAM disponibles como mínimo.
- Puertos libres: `8080`, `3000`, `9090`, `5432` y `3001–3004`.

### Inicio

```bash
cp .env.example .env
./scripts/bootstrap-local.sh
```

Accesos:

- Aplicación: `http://localhost:8080`
- Grafana: `http://localhost:3000` — `admin / admin`
- Prometheus: `http://localhost:9090`

Credencial de demostración:

```text
admin@medicitas.local
Demo123!
```

### Prueba rápida

```bash
./scripts/smoke-test.sh
node scripts/load-test.js
```

### Apagado

```bash
docker compose down
```

Para eliminar también bases de datos y métricas:

```bash
docker compose down -v
```

## Validación sin Docker

Cada servicio dispone de un repositorio en memoria para pruebas automatizadas:

```bash
npm run install:all
npm test
npm run build
```

## Despliegue Kubernetes

1. Construye y publica las cinco imágenes.
2. Ajusta `global.imageRegistry` y `global.imageTag`.
3. Instala NGINX Ingress Controller.
4. Instala `kube-prometheus-stack`.
5. Despliega el Chart.

```bash
./scripts/install-monitoring.sh
helm lint helm/medicitas
helm upgrade --install medicitas helm/medicitas   --namespace medicitas --create-namespace   --values helm/medicitas/values-dev.yaml   --set global.imageRegistry=ghcr.io/TU_USUARIO/medicitas-cloud   --set global.imageTag=v1.0.0   --wait
```

## Demostración de actualización Helm

```bash
./scripts/helm-upgrade-demo.sh v1.1.0
helm history medicitas -n medicitas
helm rollback medicitas 1 -n medicitas
```

## Documentación

- [Plan de proyecto PMI](docs/01-plan-pmi.md)
- [Requerimientos y trazabilidad](docs/02-requerimientos.md)
- [Arquitectura](docs/03-arquitectura.md)
- [Investigación UX/UI](docs/04-ux-ui.md)
- [Guía local](docs/05-ejecucion-local.md)
- [AKS y Helm](docs/06-aks-helm.md)
- [CI/CD](docs/07-cicd.md)
- [Prometheus y Grafana](docs/08-monitoreo.md)
- [Pruebas](docs/09-pruebas.md)
- [Seguridad y privacidad](docs/10-seguridad.md)
- [Checklist de evidencias](docs/11-evidencias.md)
- [Reporte de validación](docs/12-validacion-entrega.md)
- [Guía maestra paso a paso](docs/13-guia-maestra-paso-a-paso.md)
- [API OpenAPI](docs/openapi.yaml)

## Estado de validación incluido

- 5 pruebas automatizadas aprobadas.
- Compilación de producción del frontend aprobada.
- El repositorio se entrega listo para validar con Docker, Helm y AKS en un equipo con esas herramientas instaladas.
