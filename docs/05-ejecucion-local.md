# Ejecución local paso a paso

1. Instala Docker Desktop y habilita WSL 2 en Windows.
2. Abre una terminal en la raíz del repositorio.
3. Copia `.env.example` como `.env`.
4. Cambia `JWT_SECRET` y `POSTGRES_PASSWORD`.
5. Ejecuta `docker compose config` para validar.
6. Ejecuta `docker compose up --build -d`.
7. Revisa `docker compose ps`; todos deben estar saludables.
8. Abre `http://localhost:8080`.
9. Inicia sesión con la cuenta demo.
10. Crea un paciente, revisa médicos y programa una cita.
11. Ejecuta `./scripts/smoke-test.sh`.
12. Revisa Prometheus en `/targets` y Grafana.

## Diagnóstico

```bash
docker compose logs -f appointment-service
docker compose exec postgres psql -U medicitas -d medicitas
docker compose restart appointment-service
```

## Reinicio limpio

```bash
docker compose down -v --remove-orphans
docker compose up --build -d
```
