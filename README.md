# ₿ Satoshi Calculator

Real-time Bitcoin converter for EUR, USD, Sats, and BTC. Type a value into any
field and the others update instantly using live prices from CoinGecko.

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000

## Run with Docker

```bash
docker compose up -d --build
```

Open http://localhost:3000

## Project structure

- `server.js` – Express server serving the static frontend
- `public/` – frontend (HTML/CSS/JS)
- `Dockerfile` / `docker-compose.yml` – container build & run config
