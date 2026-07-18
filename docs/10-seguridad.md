# Seguridad y privacidad

## Controles implementados

- Contraseñas con bcrypt.
- JWT HS256 con expiración de ocho horas.
- Autorización por roles.
- Helmet y eliminación de `X-Powered-By`.
- Validación Zod y payload máximo de 256 KB.
- Rate limit en login.
- Secretos fuera del repositorio.
- Contenedores Node con usuario no root.
- `seccomp`, sin escalamiento y capabilities eliminadas en Kubernetes.
- CodeQL, auditoría de dependencias y Dependabot.
- Probes y límites de recursos.

## Controles pendientes para operación real

- TLS extremo a extremo.
- Gestor de identidad empresarial y MFA.
- Rotación de claves y Azure Key Vault.
- Auditoría inmutable y SIEM.
- Cifrado de campo y clasificación de datos.
- Backups probados y recuperación ante desastre.
- Consentimiento, aviso de privacidad y evaluación legal.
- Pruebas de penetración y modelado de amenazas.
- Desidentificación y política de retención.

## Referencias

- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP DevSecOps Verification Standard: https://owasp.org/www-project-devsecops-verification-standard/
- AKS baseline: https://learn.microsoft.com/azure/architecture/reference-architectures/containers/aks/baseline-aks
