# CI/CD con GitHub Actions

## Flujo

```mermaid
flowchart LR
  Feature --> PR
  PR --> Tests[Pruebas Node]
  PR --> Build[Build React]
  PR --> Helm[Helm lint/template]
  PR --> Docker[Build de imágenes]
  Tests --> Review
  Build --> Review
  Helm --> Review
  Docker --> Review
  Review --> Main
  Main --> Release
  Release --> GHCR
  GHCR --> AKS
  AKS --> Smoke[Verificación de rollout]
```

## Protección de `main`

Configure en GitHub:

- Pull request obligatorio.
- Una aprobación.
- Checks obligatorios de CI y seguridad.
- Conversaciones resueltas.
- Prohibir force push y eliminación.

## Secretos y variables

Secretos:

- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`
- `APP_JWT_SECRET`
- `APP_DB_PASSWORD`

Variables:

- `AZURE_RESOURCE_GROUP`
- `AKS_CLUSTER_NAME`

Se recomienda autenticación OIDC en lugar de guardar una contraseña de Service Principal.

## Solicitud de cambio demostrativa

1. Crea issue “Agregar estado Confirmada”.
2. Crea rama `feature/appointment-confirmation`.
3. Modifica código y pruebas.
4. Push y PR a `develop`.
5. Captura checks.
6. Fusiona.
7. Crea tag `v1.1.0`.
8. Observa construcción, publicación y `helm upgrade`.
