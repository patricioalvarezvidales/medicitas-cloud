# Arquitectura técnica

## Decisiones

- **Monorepositorio:** simplifica trazabilidad, PR y actividad académica.
- **Cuatro microservicios:** balance entre separación y viabilidad.
- **PostgreSQL con esquemas por dominio:** compromiso de MVP; una versión empresarial migraría a bases administradas por servicio.
- **REST síncrono:** suficiente para validación de paciente/médico. Recordatorios futuros usarían mensajería asíncrona.
- **Nginx/Ingress:** una sola entrada y rutas estables.

## Contexto

```mermaid
C4Context
  title Contexto de MediCitas Cloud
  Person(reception, "Recepción", "Programa y actualiza citas")
  Person(doctor, "Médico", "Consulta agenda")
  Person(admin, "Administrador", "Configura la clínica")
  System(system, "MediCitas Cloud", "Agenda clínica en microservicios")
  Rel(reception, system, "Usa")
  Rel(doctor, system, "Usa")
  Rel(admin, system, "Administra")
```

## Contenedores

```mermaid
flowchart TB
  Ingress --> Frontend
  Ingress --> Auth
  Ingress --> Patients
  Ingress --> Doctors
  Ingress --> Appointments
  Appointments --> Patients
  Appointments --> Doctors
  Auth --> PostgreSQL
  Patients --> PostgreSQL
  Doctors --> PostgreSQL
  Appointments --> PostgreSQL
  Prometheus --> Auth
  Prometheus --> Patients
  Prometheus --> Doctors
  Prometheus --> Appointments
  Grafana --> Prometheus
```

## Datos

- `auth.users`
- `patients.patients`
- `doctors.doctors`
- `appointments.appointments`

Los IDs son UUID generados por la aplicación. Las fechas se almacenan como `timestamptz`. El MVP usa `-06:00` para Guadalajara/México; una evolución debe usar zonas IANA y reglas de calendario por ubicación.

## Resiliencia

- Readiness y liveness probes.
- Dos réplicas en valores base.
- HPA por CPU.
- PDB para mantenimiento de nodos.
- Rolling update con cero pods no disponibles.
- `--atomic` en el despliegue de GitHub Actions.

## Limitaciones conscientes

- PostgreSQL embebido en el Chart es solo para demostración. En producción usar Azure Database for PostgreSQL.
- No hay bus de eventos ni caché.
- No hay cumplimiento regulatorio declarado.
- La baja es lógica y no existe todavía política de retención.
