# Monitoreo con Prometheus y Grafana

## Métricas

Todos los servicios exponen:

- `medicitas_http_requests_total`
- `medicitas_http_request_duration_seconds`
- métricas de proceso y runtime Node.js

Appointment Service agrega:

- `medicitas_appointments_created_total`
- `medicitas_appointment_conflicts_total`

## Cuatro señales

- **Latencia:** p95 del histograma.
- **Tráfico:** solicitudes por segundo.
- **Errores:** tasa 5xx.
- **Saturación:** memoria/CPU y réplicas.

## Alertas incluidas

- Servicio fuera de línea por dos minutos.
- Más de 5% de errores durante cinco minutos.
- Latencia p95 superior a un segundo durante cinco minutos.

## Evidencia

1. Prometheus → Status → Targets: cuatro servicios `UP`.
2. Ejecuta `node scripts/load-test.js`.
3. Abre el dashboard “MediCitas Cloud — Operación”.
4. Captura solicitudes, p95, errores y memoria.
5. Detén un servicio o elimina un pod y registra la alerta.

Prometheus no debe publicarse directamente en Internet; debe permanecer en red interna y con controles de acceso.
