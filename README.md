## Aurora Dining – Sistema de reservas

Monorepo **production-ready** para gestionar reservas de un restaurante. Incluye API NestJS + TypeORM + PostgreSQL, frontend React 18 + Vite + Tailwind, WebSockets para tiempo real, cron jobs, reportería y orquestación vía Docker Compose.

### Características clave
- CRUD completo de mesas, clientes, horarios especiales y reservas con validaciones duras (capacidad, disponibilidad, horarios laborales, blackout dates y solapamiento).
- Disponibilidad avanzada y consultas especiales (reservas del día, historial, reporte de ocupación diaria/semanal, puntos por cliente).
- Tiempo real con Socket.IO (`reservation.created|updated|cancelled`, `table.updated`) consumido por el dashboard.
- Notificaciones por email (MailHog) para confirmaciones/cancelaciones y recordatorios automáticos (24 h y 2 h antes) mediante `node-cron` + Nodemailer.
- Seeds reproducibles con 15 mesas, business hours, blackout date, 20 clientes, reservas demo y usuario admin (`admin@demo.com / admin123`).
- Calidad: ESLint + Prettier + Husky pre-commit, Jest unit + e2e (Supertest) y configuración DX homogénea.

---

## Requisitos
- Node.js 20+
- npm 10+
- Docker Desktop + Docker Compose v2

## Estructura
```
apps/
 ├─ backend   # NestJS + TypeORM + PostgreSQL
 └─ frontend  # React 18 + Vite + Tailwind
docs/ENTREGA.md
docker-compose.yml
Makefile
```

## Variables de entorno
1. Copiar archivos de ejemplo:
   ```bash
   cp .env.example .env
   cp apps/backend/.env.example apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env
   ```
2. Claves relevantes:
   - `POSTGRES_*`, `DB_*`: conexión PostgreSQL (compose usa `db` como host).
   - `JWT_SECRET`: firma de tokens.
   - `SMTP_HOST`, `SMTP_PORT`, `MAIL_FROM`: MailHog por defecto.
   - `VITE_API_URL`, `VITE_SOCKET_URL`: URLs usadas por el frontend/Socket.IO.

## Comandos rápidos
Con Docker:
```bash
make up          # docker compose up -d
make logs        # logs del backend
make seed        # ejecuta npm run seed dentro del backend
make test        # corre Jest en backend
make down        # detiene y elimina servicios/volúmenes
```

Comandos equivalentes:
- `docker compose up -d`
- `docker compose logs -f backend`
- `docker compose exec backend npm run typeorm:migration:run && npm run seed`
- Frontend: http://localhost:5173
- Backend: http://localhost:3000/api/v1
- MailHog: http://localhost:8025

Servicios:
- Backend API: http://localhost:3000/api/v1
- Frontend: http://localhost:5173
- PostgreSQL: localhost:5432 (`app/app`)
- MailHog UI: http://localhost:8025
- Adminer (opcional): http://localhost:8080

## Scripts adicionales
- `npm run lint` – ejecuta ESLint en backend + frontend.
- `npm run format` – Prettier sobre ambos proyectos.
- `npm run seed -w apps/backend` – carga data demo sin Docker.
- `npm run test -w apps/backend` y `npm run test:e2e -w apps/backend`.
- `npm run print:entrega` – genera `docs/ENTREGA.pdf` (usa Puppeteer y Markdown).

## API principal (prefijo `/api/v1`)
- `POST /auth/login` – login admin (JWT).
- Mesas: `POST /tables`, `GET /tables`, `GET /tables/:id`, `PATCH /tables/:id`, `DELETE /tables/:id`.
- Clientes: `POST /customers`, `GET /customers?query=`, `GET /customers/:id`, `PATCH /customers/:id`, `DELETE /customers/:id`, `GET /customers/:id/history`.
- Reservas: `POST /reservations`, `GET /reservations`, `GET /reservations/today`, `PATCH /reservations/:id`, `POST /reservations/:id/cancel`.
- Disponibilidad: `GET /availability?date=&from=&to=&partySize=`.
- Reportes: `GET /reports/occupancy/day`, `GET /reports/occupancy/week`, `GET /reports/loyalty/:customerId`.

Consultar `apps/backend/src/modules/*` para DTOs detallados y validaciones (`class-validator`).

## Flujos funcionales cubiertos
- **Reservas**: evita solapes con locking transaccional, verifica duración mínima (60 min / múltiplos de 15), capacidad de mesa, horarios laborales (`BusinessHour`) y días bloqueados (`BlackoutDate`). Emite eventos, envía correos y actualiza puntos del cliente.
- **Disponibilidad**: servicio `CalendarModule` calcula mesas libres y primer horario sugerido.
- **Cron jobs**: scheduler basado en `node-cron` envía recordatorios 24h y 2h antes (estado `CONFIRMED`).
- **Puntos de lealtad**: +1 por reserva confirmada, expuesto en historial y reportes.
- **Reportes**: ocupación diaria/semanal, bucket por hora y fidelidad por cliente.

## Frontend
- React 18 + Vite + Tailwind, React Router y diseño responsive (modo claro/oscuro).
- TanStack Query + Axios para caching y manejo de errores.
- Formularios con React Hook Form + Zod (crear reserva, CRUD de mesas).
- Socket.IO client + toasts para reflejar eventos en tiempo real (`useRealtime` hook).
- Vistas: Calendario semanal/diario, Formulario de reserva, Dashboard, Clientes (historial + puntos), Mesas (ABM), Login admin.

## Testing
- **Unit**: validaciones críticas del `ReservationsService`.
- **E2E** (`test/app.e2e-spec.ts`): flujo crear cliente + reserva, bloqueo de doble reserva (409) y reporte diario.

## Mail y recordatorios
- Nodemailer configurado contra MailHog.
- Templates EJS (`src/modules/mail/templates/*`) para confirmación, cancelación y recordatorios.
- Cron jobs (`ReservationsService`) ejecutan recordatorios 00:05 diario + cada hora.

## Generar PDF para entrega
```bash
npm run print:entrega
# produce docs/ENTREGA.pdf desde docs/ENTREGA.md
```

## Troubleshooting
- **Seeds**: asegurarse de que el backend se conecte al contenedor `db` (compose levanta todo). Ejecutar `make seed`.
- **Migrations**: usar scripts `typeorm:migration:generate` / `typeorm:migration:run`.
- **Husky**: requiere repositorio Git inicializado (`git init`) antes de `npm install`.
