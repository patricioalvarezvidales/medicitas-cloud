#!/usr/bin/env bash
set -euo pipefail
NAMESPACE=${NAMESPACE:-medicitas}
RELEASE=${RELEASE:-medicitas}
NEW_TAG=${1:-v1.1.0}
helm upgrade "$RELEASE" helm/medicitas --namespace "$NAMESPACE" --set global.imageTag="$NEW_TAG" --reuse-values --wait
kubectl -n "$NAMESPACE" rollout status deployment/medicitas-frontend
helm history "$RELEASE" -n "$NAMESPACE"
