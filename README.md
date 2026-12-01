# TBLTH Frontend

React and Vite frontend for the Trade Be Like Trojan Horse website.

## Local development

```sh
npm install
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5000`.
Set `VITE_API_URL` in a local `.env` file if the backend runs at another URL.

## Deploy frontend to Vercel

Keep this directory as the root of the frontend GitHub repository. Import that
repository into Vercel with these settings:

- Framework preset: **Vite**
- Root directory: repository root
- Build command: `npm run build`
- Output directory: `dist`

Add the `VITE_API_URL` environment variable in Vercel for each environment. Its
value is the backend's public origin only, for example
`https://your-api.example.com` (do not append `/api`). Redeploy after changing
the variable. The backend must allow the deployed frontend origin in its
`CLIENT_URL` setting.

`vercel.json` sends frontend routes to the Vite entry point so React Router
routes also work when opened directly.

## Separate GitHub repositories

Create one repository from this directory and another from `server/`; do not
include `node_modules`, build output, or `.env` files. Each directory has its
own package manifest and ignore rules.

The backend uses a persistent Node.js process and Socket.IO, so deploy it to a
Node service that supports long-running processes and WebSockets (for example
Render or Railway), not as Vercel Functions. Configure its environment
variables using `server/.env.example`.
