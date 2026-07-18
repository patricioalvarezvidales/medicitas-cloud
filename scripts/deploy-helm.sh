#!/usr/bin/env bash
set -euo pipefail
NAMESPACE=${NAMESPACE:-medicitas}
RELEASE=${RELEASE:-medicitas}
helm lint helm/medicitas
helm upgrade --install "$RELEASE" helm/medicitas   --namespace "$NAMESPACE" --create-namespace   --values helm/medicitas/values.yaml   --wait --timeout 15m
kubectl -n "$NAMESPACE" get pods,svc,ingress
