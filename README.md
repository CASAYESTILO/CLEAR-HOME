# Clear Home

Catálogo público para Clear Home (React + Vite + Supabase).

## Conectar Supabase

1. En Supabase, abre **SQL Editor**, pega y ejecuta `supabase/schema.sql`.
2. Copia `.env.example` a `.env.local` y asigna la URL y la clave **publishable/anon** del proyecto.
3. Instala y ejecuta: `npm install` y `npm run dev`.
4. Para Netlify, añade las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en **Site configuration → Environment variables** y vuelve a desplegar.

La clave publishable/anon está diseñada para uso en navegador. No configures ni publiques la clave `service_role` o una secret key en el frontend. El SQL activa RLS y permite lectura pública únicamente de categorías y productos activos; no habilita escrituras.

Las imágenes deben guardarse en una URL accesible públicamente y cargarse en `image_url`. La moneda de ejemplo se muestra en USD.
