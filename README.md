# Agenda Consejo de la Magistratura

Sitio **no oficial** que organiza por semana la información pública del Consejo de la Magistratura de la Nación (Argentina):

- **Órdenes del día** de las reuniones convocadas por el Consejo, tomados de [consejomagistratura.gov.ar/category/oodd](https://consejomagistratura.gov.ar/index.php/category/oodd/).
- **Videos** transmitidos en el canal oficial [@CENDDOJ](https://www.youtube.com/@CENDDOJ).

Todo ordenado por semana (ISO 8601, de lunes a domingo), con la más reciente arriba.

## Tecnologías

- [Next.js 14](https://nextjs.org/) con App Router y Server Components
- TypeScript
- Tailwind CSS (paleta blanco/celeste institucional)
- [Cheerio](https://cheerio.js.org/) para scraping HTML (fallback)
- [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser) para el feed RSS de YouTube
- Se consulta primero la **REST API de WordPress** (`/wp-json/wp/v2/posts`) y, si no está disponible, se hace fallback a scraping.

## Uso local

```bash
# Clonar el repo
git clone https://github.com/hernanleok/agenda-consejo-magistratura.git
cd agenda-consejo-magistratura

# Instalar dependencias
npm install

# Crear archivo de variables de entorno
cp .env.example .env.local
# Editar .env.local si querés cambiar el channel_id u otras configs

# Levantar en modo desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

### Scripts

| Comando          | Qué hace                                       |
| ---------------- | ---------------------------------------------- |
| `npm run dev`    | Levanta el server en modo desarrollo           |
| `npm run build`  | Compila la app para producción                 |
| `npm run start`  | Corre la app compilada                         |
| `npm run lint`   | Corre el linter                                |

## Variables de entorno

Ver `.env.example`.

| Variable                     | Descripción                                             | Default                        |
| ---------------------------- | ------------------------------------------------------- | ------------------------------ |
| `CONSEJO_BASE_URL`           | URL base del sitio del Consejo                          | `https://consejomagistratura.gov.ar` |
| `CONSEJO_OODD_CATEGORY_SLUG` | Slug de la categoría de órdenes del día                 | `oodd`                         |
| `YOUTUBE_CHANNEL_ID`         | Channel ID del canal de YouTube (24 chars, empieza UC…) | `UCJpLh9pjKBELgQ664dNEazA`     |
| `YOUTUBE_API_KEY`            | (Opcional, futura mejora) API key de YouTube Data v3    | —                              |

## API interna

Además de la página principal, quedan expuestas dos rutas JSON útiles para integraciones o debug:

- `GET /api/ordenes` — órdenes del día agrupados por semana
- `GET /api/videos` — videos del canal agrupados por semana

Ambas con cache ISR de 30 minutos.

## Despliegue en Vercel

1. Pushear este repo a GitHub.
2. Entrar a [vercel.com](https://vercel.com) e iniciar sesión con GitHub.
3. "Add New" → "Project" → importar el repo `agenda-consejo-magistratura`.
4. Vercel detecta Next.js automáticamente; no hay que configurar nada.
5. (Opcional) En "Environment Variables" cargar `YOUTUBE_CHANNEL_ID` si querés apuntar a otro canal.
6. "Deploy". En 1-2 minutos queda una URL pública tipo `agenda-consejo-magistratura.vercel.app`.

Cada vez que se haga `git push` a `main`, Vercel redespliega automáticamente.

## Roadmap

- [x] MVP: órdenes del día + videos, agrupados por semana
- [ ] Buscador/filtro por palabra clave
- [ ] Agenda de actividades extendida (segunda etapa, eventos que no estén en oodd)
- [ ] Migración opcional a YouTube Data API v3 para acceder al histórico completo
- [ ] Notificaciones por email o RSS de nuevas publicaciones

## Licencia

MIT. Este es un proyecto independiente; no está afiliado ni endosado por el Consejo de la Magistratura de la Nación.
