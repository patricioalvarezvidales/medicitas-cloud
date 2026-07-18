#!/usr/bin/env bash
set -euo pipefail
RESOURCE_GROUP=${RESOURCE_GROUP:-rg-medicitas-dev}
CLUSTER_NAME=${CLUSTER_NAME:-aks-medicitas-dev}
LOCATION=${LOCATION:-centralus}
az group create --name "$RESOURCE_GROUP" --location "$LOCATION"
az aks create --resource-group "$RESOURCE_GROUP" --name "$CLUSTER_NAME" --node-count 2 --node-vm-size Standard_B2s --enable-managed-identity --generate-ssh-keys
az aks get-credentials --resource-group "$RESOURCE_GROUP" --name "$CLUSTER_NAME" --overwrite-existing
kubectl get nodes
