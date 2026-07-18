# Guía maestra de implementación, de inicio a fin

## Fase 1. Preparar el equipo

1. Instala Git, Node.js 22, Docker Desktop, Azure CLI, kubectl y Helm.
2. En Windows, activa WSL 2 y la integración de Docker Desktop.
3. Verifica:

```bash
git --version
node --version
docker --version
docker compose version
az version
kubectl version --client
helm version
```

## Fase 2. Crear el repositorio privado

1. Crea un repositorio privado llamado `medicitas-cloud`.
2. Descomprime esta entrega y abre una terminal en su raíz.
3. Ejecuta:

```bash
git init
git branch -M main
git add .
git commit -m "feat: initial MediCitas Cloud MVP"
git remote add origin https://github.com/TU_USUARIO/medicitas-cloud.git
git push -u origin main
```

4. Crea la rama `develop`:

```bash
git checkout -b develop
git push -u origin develop
```

5. Activa protección de `main` y exige el workflow `CI`.

## Fase 3. Validar el código sin contenedores

```bash
npm run install:all
npm test
npm run build
```

Resultado esperado: cinco pruebas aprobadas y compilación de Vite exitosa.

## Fase 4. Ejecutar el ambiente completo local

```bash
cp .env.example .env
```

Edita `.env` y cambia contraseñas. Después:

```bash
docker compose config
docker compose up --build -d
docker compose ps
```

Espera hasta que los servicios estén saludables.

## Fase 5. Validar funcionalmente

1. Abre `http://localhost:8080`.
2. Inicia sesión con `admin@medicitas.local / Demo123!`.
3. Revisa el dashboard.
4. Registra un paciente ficticio.
5. Registra o consulta un médico.
6. Abre Agenda y programa una cita.
7. Intenta programar otra cita en la misma hora y médico.
8. Confirma que el sistema muestre conflicto.
9. Cambia la cita a Confirmada y después Atendida.
10. Ejecuta:

```bash
./scripts/smoke-test.sh
```

## Fase 6. Validar observabilidad local

1. Abre Prometheus en `http://localhost:9090/targets`.
2. Confirma cuatro targets `UP`.
3. Abre Grafana en `http://localhost:3000`.
4. Ingresa con `admin / admin`.
5. Abre el dashboard `MediCitas Cloud — Operación`.
6. Genera tráfico:

```bash
CONCURRENCY=20 ITERATIONS=100 node scripts/load-test.js
```

7. Captura tráfico, latencia, errores y memoria.

## Fase 7. Crear Azure Kubernetes Service

Define nombres y ejecuta:

```bash
az login
export RESOURCE_GROUP=rg-medicitas-dev
export CLUSTER_NAME=aks-medicitas-dev
export LOCATION=centralus
./scripts/create-aks.sh
```

Verifica:

```bash
kubectl get nodes
```

## Fase 8. Preparar ingress y monitoreo

1. Instala NGINX Ingress Controller en AKS.
2. Ejecuta:

```bash
./scripts/install-monitoring.sh
kubectl get pods -n monitoring
```

## Fase 9. Configurar GitHub Actions

Crea los secretos:

- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`
- `APP_JWT_SECRET`
- `APP_DB_PASSWORD`

Crea las variables:

- `AZURE_RESOURCE_GROUP`
- `AKS_CLUSTER_NAME`

Configura federación OIDC entre GitHub y Microsoft Entra ID.

## Fase 10. Construir y publicar imágenes

1. Crea el tag:

```bash
git checkout main
git merge develop
git tag v1.0.0
git push origin main --tags
```

2. Abre Actions y verifica `Build, publish and deploy to AKS`.
3. Confirma cinco paquetes en GitHub Container Registry.

## Fase 11. Validar Helm

Antes del despliegue automático:

```bash
helm lint helm/medicitas
helm template medicitas helm/medicitas -f helm/medicitas/values-dev.yaml > rendered.yaml
```

Después del workflow:

```bash
helm list -n medicitas
helm history medicitas -n medicitas
kubectl get pods,svc,ingress -n medicitas
```

## Fase 12. Probar recuperación y escalamiento

```bash
kubectl get pods -n medicitas -w
kubectl delete pod -n medicitas -l app.kubernetes.io/component=appointment-service
kubectl get hpa -n medicitas
```

Confirma que Deployment cree el reemplazo.

## Fase 13. Demostrar una actualización

1. Crea issue para una mejora.
2. Crea `feature/...`, cambia código y prueba.
3. Abre pull request y captura los checks.
4. Cambia versiones a `1.1.0`.
5. Crea tag `v1.1.0`.
6. Verifica la nueva revisión:

```bash
helm history medicitas -n medicitas
kubectl rollout status deployment/medicitas-frontend -n medicitas
```

## Fase 14. Demostrar rollback

```bash
helm rollback medicitas 1 -n medicitas --wait
helm history medicitas -n medicitas
```

Captura la revisión revertida y el sistema funcionando.

## Fase 15. Completar evidencias y cierre

1. Sigue `docs/11-evidencias.md`.
2. Relaciona cada captura con un requisito.
3. Completa aceptación y lecciones aprendidas.
4. Exporta el documento académico.
5. Elimina recursos para evitar cargos:

```bash
az group delete --name rg-medicitas-dev --yes --no-wait
```

6. Conserva repositorio, etiquetas, historial de Actions y respaldo final.
