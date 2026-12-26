# Departamento SEO — Takt Supply

## 1. Estado Actual (Auditoría Fase 0 + Cierre P0)
- **Dominio:** `https://taktsupply.de/`
- **Base SEO técnica implementada (P0):**
  - `robots.txt` permite rastreo total (`Allow: /`) y declara `Sitemap: https://taktsupply.de/sitemap.xml`.
  - `sitemap.xml` publicado con `/`, `/impressum/` y `/datenschutz/`.
  - `<link rel="canonical">`, Open Graph (`og:*`), Twitter Cards y favicons configurados en `index.html`.
  - JSON-LD ampliado con `WebSite` + `Organization` (ubicación Leipzig, contacto, `areaServed: ["CO", "DE"]`).

## 2. Brechas SEO Pendientes (P1 / P2)
1. **Idioma alemán (DE) invisible para buscadores (`P1`):**
   - El cambio ES/DE ocurre solo en JavaScript dentro de la misma URL (`/`). Los buscadores indexan principalmente el HTML inicial (español) y no pueden posicionar búsquedas en alemán ni aplicar `hreflang`.
2. **Imagen social dedicada (`P1`):**
   - Reemplazar `og:image` actual (`favicon-144x144.png`) por un banner corporativo `1200x630` (`/assets/og-image.png`) optimizado para LinkedIn/WhatsApp.
3. **Datos estructurados comerciales (`P1`):**
   - Ampliar JSON-LD con `Service` y `FAQPage`.
4. **Profundidad de contenido indexable (`P2`):**
   - Crear landing pages por sectores industriales y familias de componentes críticos.

## 3. Backlog SEO
- [x] **SEO-01 (P0):** Añadir `canonical`, Open Graph, Twitter Cards, `Organization` JSON-LD, crear `sitemap.xml` y declarar `Sitemap:` en `robots.txt`.
- [x] **SEO-02 (P1):** Diseñar e implementar arquitectura bilingüe indexable (`/` para ES y `/de/` para DE) con etiquetas `hreflang` recíprocas (`es-CO`, `es`, `de-DE`, `de`, `x-default`) y `sitemap.xml` multilingüe.
- [x] **SEO-03 (P1):** Enriquecer datos estructurados JSON-LD (`Organization`, `Service` en ES y DE) y generar imagen social corporativa `og:image` `1200x630` (`/assets/og-image.png`).
- [x] **SEO-04 (P1):** Matriz inicial de 24 palabras clave B2B (16 ES Colombia + 8 DE Alemania) y plan de 6 landing pages P2 publicados en Google Sheets (`Takt Supply — Operación RFQ & SEO B2B`, pestañas `SEO_Keywords_ES_DE` y `Plan_Landings_P2`).
- [x] **SEO-05 (P2):** Publicadas las 6 parejas de páginas temáticas bilingües (12 URLs) con `hreflang`, `BreadcrumbList`, `Service` + `FAQPage` JSON-LD, cross-linking interno y `sitemap.xml` actualizado (16 URLs totales).
