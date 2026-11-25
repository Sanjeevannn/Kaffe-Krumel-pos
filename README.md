# Kaffee Krümel POS

Electron + React Point of Sale for Kaffee Krümel.

## Brand colors

- Primary: `#00562C`
- Accent: `#CBF0CB`

## Setup

```bash
npm install
npm run dev
```

This starts Vite and opens the Electron window.

## Logo & images

Add assets under `public/`:

| File | Use |
|------|-----|
| `public/logo.png` | App / login logo (circular) |
| `public/products/*.jpg` | Product images |

Until `logo.png` is present, a green cup placeholder is shown.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev mode (Electron + Vite) |
| `npm run build` | Production web build |
| `npm run electron:build` | Package desktop app |
