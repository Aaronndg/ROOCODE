# Reto Roo Code - Simple Appointment Booker

Este proyecto implementa un sistema mínimo de gestión de citas con:
- Backend: Node.js + Express
- Base de datos: Supabase (Postgres)
- Frontend: HTML/CSS/JS Vanilla

## Modelo de Datos (appointments)

Tabla `appointments` con campos:
- `id` (uuid por defecto en Supabase o `bigint` autoincremental)
- `client_name` text not null
- `date` date not null (ISO 8601 YYYY-MM-DD)
- `time` text not null (formato HH:MM 24h)
- `service_type` text

Restricción de unicidad: (date, time) para evitar duplicados.

SQL sugerido (Supabase SQL editor):

```sql
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  date date not null,
  time text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  service_type text
);

create unique index if not exists appointments_unique_date_time on public.appointments(date, time);

-- Habilitar RLS y permitir acceso (demo). Para producción, limitar por usuario/rol.
alter table public.appointments enable row level security;
create policy if not exists "Allow read" on public.appointments for select using (true);
create policy if not exists "Allow insert" on public.appointments for insert with check (true);
create policy if not exists "Allow delete" on public.appointments for delete using (true);
```

## Configuración

1. Clonar o abrir esta carpeta en VS Code.
2. Crear archivo `.env` basado en `.env.example` con `SUPABASE_URL` y `SUPABASE_ANON_KEY` de tu proyecto en Supabase.
3. Instalar dependencias.

```powershell
npm install
```

## Ejecutar

```powershell
npm run dev
```

Navega a http://localhost:3000 para ver el formulario y probar la API.

Si recibes "Failed to fetch appointments" o "Failed to create appointment", ejecuta el SQL anterior en Supabase (incluye políticas RLS) y reintenta.

### Endpoints
- GET `/api/appointments` (opcional `?date=YYYY-MM-DD`)
- POST `/api/appointments` JSON: `{ client_name, date, time, service_type }`
- DELETE `/api/appointments/:id`

La API valida formato de fecha/hora y evita duplicados por `date+time`. También se recomienda mantener el índice único en la base de datos como defensa adicional.

## Reto: Guía de Prompts (resumen)
- 1.1 Diseño API y esquema: definir rutas CRUD y tabla `appointments`.
- 1.2 Estrategia anti-duplicados: middleware o lógica en POST para consultar si existe `date+time` y retornar 409.
- 1.3 Plan Frontend: formulario HTML + fetch a la API + tabla de listado/filtrado.
- 2.x Implementación: endpoints en `src/server.js`, normalización de `date` y `time`, inyección de un bug (para el paso 2.3) y posterior corrección.

## Notas
- Este proyecto usa Node >= 18.
- Si no configuras las variables de entorno, las rutas de API devolverán error.
