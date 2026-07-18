# Plan de proyecto alineado con PMI

## Acta de constitución

**Proyecto:** MediCitas Cloud.  
**Propósito:** reducir duplicidad, llamadas y falta de visibilidad en una clínica pequeña mediante una agenda digital escalable y observable.  
**Patrocinador simulado:** Dirección de Centro Médico Horizonte.  
**Director del proyecto:** responsable académico.  
**Resultado:** MVP desplegable en AKS, con CI/CD, Helm y monitoreo.

## Enfoque de gestión

Se adopta un enfoque híbrido: gobierno por inicio, planificación, ejecución, monitoreo/control y cierre; entrega iterativa en cuatro incrementos. Se privilegian valor, adaptación, rendición de cuentas y participación de interesados, en línea con PMBOK Guide, octava edición.

## Restricciones

- Ocho semanas académicas.
- Un desarrollador principal.
- Presupuesto de nube limitado.
- Solo datos ficticios.
- No se implementan expediente, pagos, telemedicina o integraciones clínicas.

## Hitos

| Hito | Salida verificable |
|---|---|
| Inicio | Acta, interesados y objetivo aprobados |
| Requerimientos | Backlog y criterios de aceptación |
| MVP | Pacientes, médicos y citas operativos |
| Contenerización | Cinco imágenes reproducibles |
| Kubernetes | Pods, Services e Ingress saludables |
| Helm | Instalación, upgrade y rollback |
| CI/CD | Pull request y despliegue automatizados |
| Observabilidad | Targets, dashboard y alertas |
| Cierre | Evidencias, lecciones y aceptación |

## Estructura de desglose del trabajo

1. Gestión y control.  
2. Descubrimiento y requerimientos.  
3. UX/UI y arquitectura.  
4. Desarrollo de frontend y microservicios.  
5. Datos y pruebas.  
6. Contenedores y Kubernetes.  
7. Helm y versionado.  
8. GitHub Actions.  
9. Prometheus y Grafana.  
10. Evidencia, aceptación y cierre.

## Registro de riesgos

| ID | Riesgo | P | I | Respuesta | Disparador |
|---|---|---:|---:|---|---|
| R1 | Alcance excesivo | Alta | Alta | Mantener MVP y MoSCoW | Nueva función fuera del backlog |
| R2 | Costo de AKS | Media | Alta | Recursos pequeños, apagar/eliminar al terminar | Consumo mayor al presupuesto |
| R3 | Error de integración | Media | Alta | Contratos, mocks y smoke tests | Respuestas 5xx o timeouts |
| R4 | Doble reservación | Media | Alta | Consulta de traslapes y pruebas concurrentes | Dos citas del mismo médico |
| R5 | Secreto expuesto | Media | Alta | GitHub Secrets, Kubernetes Secrets y escaneo | Cadena sensible en commit |
| R6 | Falta de evidencia | Media | Alta | Captura por hito | Actividad cerrada sin captura |
| R7 | Falla del clúster | Baja | Alta | Probes, réplicas, PDB y entorno local alterno | Pod sin recuperación |
| R8 | Datos reales | Baja | Alta | Política explícita de datos ficticios | Nombre o dato clínico identificable |

## Calidad

La definición de terminado requiere: aceptación funcional, prueba automatizada, revisión mediante pull request, pipeline verde, ausencia de secretos, documentación y métrica cuando corresponda.

## Control de cambios

Cada cambio debe contener descripción, valor, impacto en alcance/tiempo/costo/riesgo y decisión. Un cambio Must puede entrar únicamente si se retira o pospone trabajo de esfuerzo equivalente, salvo aprobación del patrocinador.

## Cierre

Se verifica trazabilidad, se demuestra el flujo completo, se registra aceptación, se guardan versiones `v1.0.0` y `v1.1.0`, se documentan lecciones y se eliminan recursos de Azure para evitar costo residual.

## Referencia principal

PMI, *A Guide to the Project Management Body of Knowledge (PMBOK Guide), Eighth Edition*, ANSI/PMI 99-001-2025.
