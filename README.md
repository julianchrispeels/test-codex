# Josefitness — Planes de entrenamiento

Aplicación web para el gimnasio **Josefitness** donde:

- 🧑‍🏫 **El entrenador** gestiona clientes y arma planes de entrenamiento
  personalizados (estructurados por días y ejercicios), en un panel protegido
  por login.
- 🏋️ **Los clientes** ingresan su **DNI** y ven el plan que les corresponde, sin
  necesidad de crear una cuenta.

Construida con **Next.js 14** (App Router) + **TypeScript** + **Tailwind CSS**,
con **Supabase** (Postgres) como base de datos. Pensada para desplegarse gratis
en **Vercel**.

---

## 1. Requisitos

- Node.js 18.18+ (recomendado 20+)
- Una cuenta gratuita en [Supabase](https://supabase.com)
- Una cuenta gratuita en [Vercel](https://vercel.com) (para producción)

## 2. Configurar Supabase

1. Creá un proyecto nuevo en Supabase.
2. Abrí el **SQL Editor** y pegá/ejecutá el contenido de
   [`supabase/schema.sql`](./supabase/schema.sql). Esto crea las tablas
   `clients`, `plans`, `plan_days` y `exercises`.
3. Andá a **Project Settings → API** y copiá:
   - **Project URL** → `SUPABASE_URL`
   - **service_role key** (en "Project API keys") → `SUPABASE_SERVICE_ROLE_KEY`
     > ⚠️ La `service_role` key es **secreta**. Solo se usa en el servidor.
     > Nunca la expongas en el navegador ni la subas al repo.

## 3. Variables de entorno

Copiá el ejemplo y completá los valores:

```bash
cp .env.local.example .env.local
```

| Variable | Descripción |
| --- | --- |
| `NEXT_PUBLIC_SITE_NAME` | Nombre del gimnasio (ej. `Josefitness`). |
| `SUPABASE_URL` | URL del proyecto Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave secreta `service_role`. |
| `AUTH_SECRET` | Secreto para firmar la cookie de sesión. Generá uno con `openssl rand -base64 32`. |
| `TRAINER_USERNAME` | Usuario del entrenador para entrar al panel. |
| `TRAINER_PASSWORD` | Contraseña del entrenador. |

## 4. Correr en local

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

- `/` → inicio con los dos accesos.
- `/cliente` → consulta del plan por DNI.
- `/admin` → panel del entrenador (te pide login en `/admin/login`).

## 5. Desplegar en Vercel

1. Subí este repo a GitHub (ya está en la rama del proyecto).
2. En Vercel, **Add New → Project** e importá el repositorio.
3. Vercel detecta Next.js automáticamente; no hace falta configurar el build.
4. En **Settings → Environment Variables**, cargá **las mismas variables** del
   punto 3 (con los valores de producción).
5. Deploy. ¡Listo!

> Cada vez que hagas push a la rama, Vercel vuelve a desplegar automáticamente.

---

## Estructura del proyecto

```
src/
  middleware.ts                 # Protege /admin/* (salvo /admin/login)
  lib/
    supabase.ts                 # Cliente Supabase server-side (service role)
    auth.ts                     # Login del entrenador (JWT con jose)
    queries.ts                  # Consultas a la base de datos
    types.ts                    # Tipos compartidos
  components/
    AdminHeader.tsx             # Header del panel + logout
    ConfirmButton.tsx           # Botón con confirmación para borrados
  app/
    page.tsx                    # Inicio
    cliente/page.tsx            # Consulta de plan por DNI
    admin/
      login/page.tsx            # Login del entrenador
      page.tsx                  # Dashboard: lista y alta de clientes
      clientes/[id]/page.tsx    # Gestión del plan de un cliente
      actions.ts                # Server actions (CRUD)
    api/
      auth/login/route.ts       # Inicio de sesión
      auth/logout/route.ts      # Cierre de sesión
      plan/route.ts             # GET público: plan por DNI
supabase/schema.sql             # Esquema de la base de datos
```

## Notas de seguridad

- El panel del entrenador está protegido por login (cookie de sesión firmada,
  `httpOnly`). Las server actions también validan la sesión por su cuenta.
- Todo el acceso a la base de datos ocurre en el servidor con la `service_role`
  key; el navegador nunca toca las credenciales de Supabase.
- La consulta del cliente por **DNI es pública y sin contraseña** (por diseño).
  Cualquiera que conozca un DNI puede ver ese plan. Si querés más privacidad,
  se puede sumar un segundo dato (ej. fecha de nacimiento) o un límite de
  intentos más adelante.
