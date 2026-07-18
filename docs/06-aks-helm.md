# AKS y Helm

## Preparación

```bash
az login
az account set --subscription TU_SUBSCRIPCION
RESOURCE_GROUP=rg-medicitas-dev CLUSTER_NAME=aks-medicitas-dev LOCATION=centralus ./scripts/create-aks.sh
```

Instala NGINX Ingress Controller según la guía oficial de Kubernetes/AKS. Después instala monitoreo:

```bash
./scripts/install-monitoring.sh
```

## Publicación de imágenes

GitHub Actions publica:

```text
ghcr.io/USUARIO/medicitas-cloud/auth-service:v1.0.0
ghcr.io/USUARIO/medicitas-cloud/patient-service:v1.0.0
ghcr.io/USUARIO/medicitas-cloud/doctor-service:v1.0.0
ghcr.io/USUARIO/medicitas-cloud/appointment-service:v1.0.0
ghcr.io/USUARIO/medicitas-cloud/frontend:v1.0.0
```

## Instalación

```bash
helm lint helm/medicitas
helm template medicitas helm/medicitas --values helm/medicitas/values-dev.yaml > rendered.yaml
helm upgrade --install medicitas helm/medicitas   -n medicitas --create-namespace   -f helm/medicitas/values-dev.yaml   --set global.imageRegistry=ghcr.io/USUARIO/medicitas-cloud   --set global.imageTag=v1.0.0   --set-string global.jwtSecret='CAMBIAR'   --set-string global.databasePassword='CAMBIAR'   --wait --timeout 15m
```

## Actualización y reversión

```bash
helm upgrade medicitas helm/medicitas -n medicitas --reuse-values --set global.imageTag=v1.1.0 --wait
helm history medicitas -n medicitas
helm rollback medicitas 1 -n medicitas --wait
```

## Evidencia de autorrecuperación

```bash
kubectl -n medicitas get pods -w
kubectl -n medicitas delete pod -l app.kubernetes.io/component=appointment-service
```

Kubernetes debe crear un pod sustituto. Captura antes, eliminación y estado final.

## Producción

El StatefulSet incluido demuestra persistencia, pero no es el diseño recomendado para datos clínicos reales. Use Azure Database for PostgreSQL, Private Endpoint, Workload Identity, Key Vault/CSI, TLS, WAF, backups, políticas de red y Azure Monitor.
