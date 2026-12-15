# PhotoLog

Aplicación web para gestión de clientes y sesiones fotográficas.

## Tecnologías
- Frontend: React + Vite
- Backend: Node.js + Express
- Base de datos: PostgreSQL en Supabase
- ORM: Prisma
- Peticiones HTTP: Axios

## Despliegue
- Frontend (Vercel): https://photo-log-sigma.vercel.app
- Backend (Render): https://photolog-sji9.onrender.com/api
  - GET /api/clientes
  - GET /api/sesiones

## Variables de entorno (frontend)
- `VITE_API_URL=https://photolog-sji9.onrender.com/api`

## Desarrollo local
- Frontend: `npm run dev` en `frontend/` (proxy `/api` -> `http://localhost:3000`)
- Backend: `node index.js` en raíz
