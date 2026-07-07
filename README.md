# On Vacation — Sitio para asesor de planes de viaje

Sitio web estático construido con **Astro 5 + Tailwind CSS 4** y **Contentful** como CMS,
altamente optimizado para SEO.

## ¿Por qué Astro?

- Genera **HTML 100% estático**: los buscadores indexan todo el contenido sin ejecutar JavaScript.
- **Cero JavaScript** por defecto (solo unos pocos KB para el menú móvil y animaciones).
- Puntuación Lighthouse ~100 en rendimiento, el factor de posicionamiento más importante.

## SEO incluido

- Meta tags completos: título, descripción, canonical, Open Graph y Twitter Cards por página.
- **Datos estructurados JSON-LD**: `TravelAgency`, `TouristTrip` (planes con precio), `TouristDestination`, `Hotel`, `BreadcrumbList` e `ItemList`.
- `sitemap-index.xml` generado automáticamente y `robots.txt`.
- Imágenes servidas desde la Images API de Contentful en **WebP** con `srcset` responsivo, `width`/`height` y `loading="lazy"`.
- URLs semánticas en español: `/planes/...`, `/destinos/...`, `/hoteles/...`.
- HTML semántico y accesible (headings jerárquicos, `aria-label`, breadcrumbs).

## Puesta en marcha

```bash
npm install
cp .env.example .env   # y completa tus credenciales
npm run dev            # http://localhost:4321
npm run build          # genera dist/ listo para producción
```

> Sin credenciales de Contentful el sitio funciona con **datos de muestra**, útil para ver el diseño.

## Variables de entorno (`.env`)

| Variable | Descripción |
| --- | --- |
| `CONTENTFUL_SPACE_ID` | ID del espacio de Contentful |
| `CONTENTFUL_DELIVERY_ACCESS_TOKEN` | Token de la Content Delivery API |
| `PUBLIC_ADVISER_URL` | Enlace de WhatsApp del asesor |
| `PUBLIC_ADVISER_PHONE` | Teléfono visible del asesor |

## Modelo de contenido en Contentful

### Ya existentes (compatibles con tu espacio actual)

**`destination`** — Destino

| Campo | Tipo |
| --- | --- |
| `place` | Short text |
| `slug` | Short text (único) |
| `national` | Boolean |
| `description` | Long text (Markdown) |
| `image` | Media |
| `hotels` | Referencias a `hotel` (varias) |

**`hotel`** — Hotel

| Campo | Tipo |
| --- | --- |
| `name` | Short text |
| `slug` | Short text (único) |
| `services` | Short text, list |
| `description` | Long text (Markdown) |
| `coverImage` | Media |
| `hotelImage` | Media |
| `datasheet` | Media (PDF) |
| `destination` | Referencia a `destination` |

> Nota: en el proyecto Gatsby `description` era un Long text anidado; aquí se lee
> directamente como texto. Si tu campo actual es "Long text", funciona sin cambios.

### Nuevas (créalas en Contentful para aprovechar todo el sitio)

**`travelPlan`** — Plan de viaje (ID del content type: `travelPlan`)

| Campo | Tipo | Notas |
| --- | --- | --- |
| `title` | Short text | Nombre del plan |
| `slug` | Short text (único) | URL: `/planes/<slug>` |
| `price` | Number (integer) | Precio en COP |
| `priceDetails` | Short text | Ej: "por noche por persona" |
| `duration` | Short text | Ej: "4 días / 3 noches" |
| `includes` | Short text, list | Qué incluye el plan |
| `description` | Long text (Markdown) | Descripción completa |
| `coverImage` | Media | Imagen principal |
| `featured` | Boolean | Aparece en la portada |
| `destination` | Referencia a `destination` | Opcional |

**`testimonial`** — Testimonio (ID: `testimonial`)

| Campo | Tipo | Notas |
| --- | --- | --- |
| `name` | Short text | Nombre del cliente |
| `message` | Long text | El testimonio |
| `rating` | Number (integer 1–5) | Estrellas |
| `tripName` | Short text | Viaje que hizo (opcional) |

Si estos content types no existen todavía, el sitio simplemente omite esas secciones.

## Despliegue

Compatible con Vercel, Netlify o cualquier hosting estático. En Vercel: framework *Astro*,
comando `npm run build`, directorio `dist/`, y configura las variables de entorno.
Recuerda configurar un **webhook de Contentful → deploy** para que el sitio se reconstruya
al publicar contenido nuevo.
