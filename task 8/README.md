
# Model Versioning + A/B Testing - Example Repo

This repository provides a runnable **local development** environment (docker-compose) and **Kubernetes manifests** for deploying core services (Postgres, Redis, MinIO, two versions of a model API) and an NGINX Ingress canary example for A/B testing.

**What is included**
- docker-compose.yml (local dev: postgres, redis, minio, model-api:v1, model-api:v2)
- model-api/ (FastAPI app, Dockerfile, requirements)
- k8s/ manifests (namespace, postgres StatefulSet, redis, minio, model-api deployments, ingress canary)
- .github/workflows/deploy.yml (example CI/CD snippet)
- Quick start steps below

## Quick Start (Local using Docker Compose)

Prerequisites:
- Docker & Docker Compose installed (on macOS, Windows or Linux)
- (Optional) kubectl & kind / minikube for testing k8s manifests

1. Clone or unzip this repo:
   ```bash
   unzip model-versioning-ab.zip -d .
   cd model-versioning-ab-repo
   ```

2. Build & start services:
   ```bash
   # build model-api images and start stack
   docker-compose build
   docker-compose up
   ```
   The compose file exposes services:
   - Postgres: localhost:5432
   - Redis: localhost:6379
   - MinIO console: http://localhost:9001 (access key: minioadmin / minioadmin123)
   - model-api v1: http://localhost:8001
   - model-api v2: http://localhost:8002

3. Test the model APIs:
   ```bash
   curl -sS -X POST http://localhost:8001/predict -H "Content-Type: application/json" -d '{"text":"hello"}' | jq
   curl -sS -X POST http://localhost:8002/predict -H "Content-Type: application/json" -d '{"text":"hello"}' | jq
   ```

4. Promote/Canary (example):
   - Locally you can run both and use a small reverse proxy to split traffic.
   - For Kubernetes, use the `k8s/ingress-canary.yaml` manifest (requires nginx-ingress controller).

## Run on Kubernetes (example)
1. Ensure you have a cluster (minikube / kind / cloud).
2. Build and push images to a registry accessible by your cluster (or use `kind` local load):
   - Build tags: `yourregistry/model-api:v1` and `...:v2`
3. Update `k8s/model-api-deployments.yaml` images to your registry tags.
4. Apply manifests:
   ```bash
   kubectl apply -f k8s/namespace.yaml
   kubectl apply -f k8s/postgres-statefulset.yaml
   kubectl apply -f k8s/redis.yaml
   kubectl apply -f k8s/minio.yaml
   kubectl apply -f k8s/model-api-deployments.yaml
   kubectl apply -f k8s/ingress-canary.yaml
   ```

## Notes & Next Steps
- In production, use managed services, secure secrets with Vault or cloud secret manager, enable TLS with cert-manager, and add monitoring (Prometheus/Grafana).
- This example uses simplified credentials for local testing only. **Do not use them in production.**

Enjoy! If you want, I can:
- generate a Helm chart for this stack,
- create a GitHub Actions workflow that builds, pushes and does canary deploys,
- or customize the FastAPI app to load a real model (TorchScript/ONNX).
