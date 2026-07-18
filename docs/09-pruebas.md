# Plan de pruebas

## Automatizadas incluidas

| Archivo | Cobertura |
|---|---|
| `auth.test.js` | Login válido, JWT y credenciales inválidas |
| `patients.test.js` | Consulta y alta |
| `doctors.test.js` | Consulta de catálogo |
| `appointments.test.js` | Creación y doble reservación |

## Ejecución

```bash
npm run install:all
npm test
npm run build
```

## Pruebas manuales de aceptación

| Caso | Pasos | Esperado |
|---|---|---|
| PA-01 | Login demo | Acceso al dashboard |
| PA-02 | Crear paciente | Registro visible |
| PA-03 | Crear médico | Tarjeta visible |
| PA-04 | Consultar agenda | Citas de la fecha |
| PA-05 | Crear cita | Estado Programada |
| PA-06 | Repetir hora/médico | Mensaje de conflicto |
| PA-07 | Confirmar cita | Badge Confirmada |
| PA-08 | Eliminar pod | Nuevo pod Ready |
| PA-09 | Helm upgrade | Revisión incrementada |
| PA-10 | Rollback | Versión previa restaurada |

## Carga académica

```bash
CONCURRENCY=20 ITERATIONS=100 node scripts/load-test.js
```

Registra volumen, tasa, p95, errores y recursos. No interpretes esta prueba como certificación de capacidad productiva.
