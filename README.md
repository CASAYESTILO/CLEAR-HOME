# Clear Home

Catálogo público para Clear Home (React + Vite + Supabase).

## Conectar Supabase y Netlify

1. En Supabase, ejecuta `supabase/schema.sql` en **SQL Editor**.
2. Copia `.env.example` a `.env.local` y asigna la URL y la clave **publishable/anon** del proyecto.
3. En Netlify añade `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en **Site configuration → Environment variables** y vuelve a desplegar.

No publiques nunca `service_role` ni una secret key en el frontend.

## Panel de administración

El panel está disponible en `/admin` (por ejemplo `https://tu-sitio.netlify.app/admin`). Para habilitarlo:

1. En **Supabase → SQL Editor**, ejecuta primero `supabase/schema.sql` si aún no lo hiciste y después `supabase/admin.sql`.
2. Crea tu usuario de acceso en **Supabase → Authentication → Users → Add user**. Usa un correo tuyo y una contraseña segura. No hay registro público.
3. Con ese usuario ya creado, ejecuta en SQL Editor lo siguiente, sustituyendo el correo por el mismo correo de la cuenta:

   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin' from auth.users where email = 'TU_CORREO'
   on conflict (user_id) do update set role = excluded.role;
   ```

4. Abre `/admin`, inicia sesión con ese correo y contraseña. Desde el panel puedes crear, editar y eliminar categorías y productos, además de publicarlos u ocultarlos.

La autorización se impone con RLS en Supabase; la clave pública por sí sola no concede permisos de escritura. Mantén protegida la cuenta de administrador y no compartas credenciales por chat.

Las imágenes deben usar una URL pública accesible y la moneda se muestra en USD.
