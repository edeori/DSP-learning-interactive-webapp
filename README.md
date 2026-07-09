# DSP-learning-interactive-webapp

Interaktív, magyar nyelvű DSP tananyag audio plugin fejlesztői szemlélettel, `React + TypeScript + Vite` alapon.

## Local futtatás

```bash
npm install
npm run dev
```

## Docker Compose

```bash
docker compose up --build
```

Alapértelmezett port: `8080`

Másik porttal:

```bash
HOST_PORT=8090 docker compose up --build
```

## Deploy `mothserver`-re

A script alapból `fmarton@mothserver` célra deployol a szerver `/srv` alá.

```bash
chmod +x deploy/deploy-mothserver.sh
./deploy/deploy-mothserver.sh
```

Alapértelmezések:

- host: `mothserver`
- user: `fmarton`
- célmappa: `/srv/dsp-learning-interactive-webapp`
- port: `8080`

Felülírható env változók:

```bash
HOST_PORT=8095 APP_NAME=dsp-learning REMOTE_HOST=mothserver ./deploy/deploy-mothserver.sh
```
