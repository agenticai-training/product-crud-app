# Build and run (local verification)

Build the production image and run it locally on port 8080:

```bash
docker build -t product-crud-app:prod -f Dockerfile .
docker run --rm -p 8080:80 product-crud-app:prod
```

Quick health-check (should return HTTP 200):

```bash
curl -sf http://localhost:8080/ || echo "server not responding"
```

Notes:
- The Dockerfile uses `npm ci` and expects a lockfile (`package-lock.json`, `yarn.lock` or `pnpm-lock.yaml`) present for reproducible installs.
- The app output directory is `/app/dist` after `npm run build` (Vite default). Adjust if your build target is different.
- In CI you may want to pin base images (replace `node:latest-alpine` and `nginx:latest-alpine` with explicit tags).
