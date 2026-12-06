# Terraformas: plataforma web de diseño, remodelación y construcción

Código base del MVP descrito en la propuesta: sitio público, portafolio, visualizador con IA, formulario de cotización con puntaje de prospectos y panel comercial con roles.

Sitio de Terraformas Construcciones S.A.S. con su logo, contacto, proyectos, planos y recorridos 3D. Las tarifas por m² y los rangos de presupuesto de `src/lib/scoring.ts` son de ejemplo: la empresa debe reemplazarlos por los suyos.

## Abrir en Visual Studio Code

1. Instala Node.js 20 o superior desde nodejs.org (versión LTS).
2. En VS Code: *Archivo → Abrir carpeta* y elige `terraformas-web`.
3. Abre la terminal (*Terminal → Nueva terminal*) y ejecuta:
   ```bash
   npm install
   copy .env.example .env.local
   npm run dev
   ```
4. Abre http://localhost:3000. Inicio, proyectos, recorridos y el combinador funcionan sin configurar nada; el formulario, el visualizador y el panel necesitan Supabase (pasos de abajo).

## Dónde cambiar cada cosa

| Qué | Archivo |
| --- | --- |
| Contacto, WhatsApp, lema y descripción de la empresa | `src/data/empresa.ts` |
| Servicios y trámites | `src/data/servicios.ts` |
| Proyectos del portafolio | `src/data/proyectos.ts` y fotos en `public/proyectos/` |
| Videos de recorridos | `public/recorridos/` y la lista `RECORRIDOS` |
| Logo | `public/marca/logo.webp`; conviene pedir a la empresa el logo en vector (SVG o PDF) |
| Colores, letras y animaciones | `src/app/globals.css` (Geist y Geist Mono, un solo acento rojo) |
| Pesos del puntaje, tarifas y rangos | `src/lib/scoring.ts` |

## Qué incluye

| Ruta | Qué hace |
| --- | --- |
| `/` | Inicio: quiénes somos, servicios, proyectos, recorridos y contacto |
| `/servicios` | Los seis grupos de servicios, cada uno con su botón para cotizar |
| `/proyectos` | Portafolio con fotos, planos y videos de Terraformas; cada proyecto tiene su página |
| `/recorridos` | Recorridos 3D en video |
| `/visualizar` | Combinador de acabados sobre una sala dibujada, y análisis de una foto con IA (Gemini, nivel gratuito) |
| `/cotizar` | Formulario de 5 pasos con rango de referencia; el servidor calcula el puntaje y guarda el prospecto |
| `/login` | Acceso del equipo por enlace al correo, sin contraseñas |
| `/panel` | Bandeja ordenada por puntaje y cambio de etapa; cada asesor ve solo lo que su rol permite |
| `/privacidad` | Borrador de política de datos, pendiente de revisión legal |

Piezas clave para revisar en la sustentación:

- `src/lib/scoring.ts` y su prueba `scoring.test.ts`: el modelo de puntaje.
- `supabase/schema.sql`: tablas, seguridad por fila, auditoría automática.
- `src/lib/ai/editor.ts`: adaptador de proveedor de IA, intercambiable.
- `src/app/api/visualizar/route.ts`: validación de archivos, borrado de metadatos y límites de gasto.
- `next.config.ts`: cabeceras de seguridad.

## Desplegar gratis en internet

Se usan tres servicios con plan gratuito: GitHub para el código, Supabase para la base de datos y Vercel para publicar el sitio. Tiempo estimado: 30 a 45 minutos.

Ten en cuenta dos límites. El plan gratuito de Vercel es para uso personal y no comercial, así que sirve para el demo y la sustentación; cuando la empresa lo use con clientes reales hay que pasar a Vercel Pro. Supabase gratis pausa el proyecto tras una semana sin actividad; se reactiva desde su panel.

### 1. Subir el código a GitHub

1. Crea una cuenta en github.com si no tienes.
2. Crea un repositorio nuevo, privado, llamado `terraformas-web`.
3. Sube el contenido de esta carpeta. Desde una terminal:
   ```bash
   cd terraformas-web
   git init && git add . && git commit -m "MVP Terraformas"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/terraformas-web.git
   git push -u origin main
   ```
   El archivo `.gitignore` ya excluye `.env.local` y `node_modules`.

### 2. Crear la base de datos en Supabase

1. Entra a supabase.com, crea una cuenta y un proyecto nuevo. Elige la región São Paulo y guarda la contraseña de la base en un lugar seguro.
2. Ve a **SQL Editor**, pega todo `supabase/schema.sql` y ejecútalo.
3. Ejecuta también `supabase/seed.sql` para cargar proyectos de ejemplo.
4. Comprueba que ninguna tabla quedó expuesta ejecutando:
   ```sql
   select tablename from pg_tables where schemaname = 'public' and not rowsecurity;
   ```
   Debe devolver cero filas.
5. Ve a **Project Settings → API Keys** y copia la llave publicable y la secreta. La URL del proyecto está en el botón **Connect** de la parte superior.

### 3. Crear el primer usuario del panel

1. En **Authentication → Users**, pulsa *Add user* y crea tu usuario con tu correo.
2. Copia su `UID` y en el SQL Editor ejecuta:
   ```sql
   insert into public.profiles (id, nombre, rol) values ('PEGA-EL-UID', 'Tu nombre', 'admin');
   ```
   Para asesores usa `rol = 'asesor'`; para quien publica el portafolio, `'editor'`.

### 4. Publicar en Vercel

1. Entra a vercel.com con tu cuenta de GitHub y pulsa *Add New → Project*.
2. Importa el repositorio `terraformas-web`. Vercel detecta Next.js solo.
3. En **Environment Variables** agrega las de `.env.example`:

   | Variable | Valor |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL del paso 2 |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Llave publicable, `sb_publishable_…` (sirve también la antigua `anon`) |
   | `SUPABASE_SECRET_KEY` | Llave secreta, `sb_secret_…` (sirve también la antigua `service_role`). Nunca la pongas con prefijo `NEXT_PUBLIC_` |
   | `NEXT_PUBLIC_SITE_URL` | La dirección que te dé Vercel, por ejemplo `https://terraformas-web.vercel.app` |
   | `IP_HASH_SALT` | Una cadena aleatoria larga; puedes generarla con `openssl rand -hex 32` |
   | `AI_PROVIDER` | `mock` para el demo gratis |

4. Pulsa *Deploy*. En unos minutos tendrás la dirección pública.
5. Si cambiaste `NEXT_PUBLIC_SITE_URL` después del primer despliegue, vuelve a desplegar.

### 5. Conectar el acceso por correo

En Supabase, **Authentication → URL Configuration**:

- *Site URL*: tu dirección de Vercel.
- *Redirect URLs*: agrega `https://TU-DIRECCION.vercel.app/auth/confirmar` y `https://TU-DIRECCION.vercel.app/auth/callback`.

Luego entra a `/login`, escribe tu correo y abre el enlace que llega. Funciona con la plantilla de correo que trae Supabase, aunque abras el correo en otro navegador o en el celular. Pide un solo enlace a la vez: el plan gratis limita los envíos.

Opcional: si configuras un SMTP propio (Authentication → Emails → SMTP), puedes cambiar la plantilla *Magic Link* para que el enlace pida pulsar un botón antes de entrar. Así los filtros de correo que abren enlaces no gastan el acceso:

```html
<h2>Ingreso a Terraformas</h2>
<p><a href="{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=email">Entrar al panel</a></p>
```

### 6. Probar de punta a punta

1. Abre `/cotizar`, llena los cinco pasos y envía.
2. Entra a `/panel`: el prospecto aparece con su puntaje y segmento.
3. Cambia la etapa y guarda. En Supabase, la tabla `audit_log` registra el cambio.
4. En `/visualizar` sube una foto: con `mock` verás un filtro de color. A la cuarta imagen del día aparece el límite.

## Activar la IA gratis

1. Entra a aistudio.google.com con una cuenta de Google y crea una llave de API. No necesitas tarjeta.
2. En Vercel agrega `GEMINI_API_KEY` con esa llave y vuelve a desplegar.
3. El botón *Analizar con IA* empieza a funcionar con el nivel gratuito, que tiene límites bajos de solicitudes por minuto y por día.
4. En el nivel gratuito Google puede usar los datos enviados para mejorar sus productos; la política de privacidad del sitio ya lo advierte.

## Activar la generación de imágenes (de pago)

1. Activa facturación en la llave de Google AI Studio.
2. En Vercel cambia `AI_PROVIDER=gemini`.
3. Ajusta `AI_LIMIT_PER_IP` y `AI_DAILY_MAX` para controlar el gasto. Cada imagen cuesta alrededor de 0,04 USD; revisa la tarifa vigente.
4. Si Google retira el modelo, cambia `GEMINI_IMAGE_MODEL` sin tocar el código.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # y llena los valores
npm run dev                  # http://localhost:3000
npm test                     # pruebas del puntaje
npm run lint && npm run typecheck && npm run build
```

Requiere Node.js 20 o superior.

## Pendientes para la siguiente etapa

- Notificar al asesor por correo o WhatsApp al crear un prospecto, en `src/app/api/leads/route.ts`.
- Widget de Cloudflare Turnstile en los formularios; el servidor ya verifica el token si existe `TURNSTILE_SECRET_KEY`.
- Gestor de portafolio con subida de fotos desde el panel.
- Tablero de oportunidades por etapa, reportes y derechos del titular desde el panel.
- Política de seguridad de contenido con nonce en lugar de `'unsafe-inline'`.
