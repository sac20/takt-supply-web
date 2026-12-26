---
name: takt-seo
description: >-
  Departamento de SEO Técnico y de Contenidos B2B de Takt Supply (taktsupply.de). Usar cuando
  el usuario pida auditorías SEO, arquitectura de URLs multilingüe ES/DE (hreflang),
  meta tags, Open Graph, datos estructurados Schema.org, sitemap.xml, robots.txt,
  investigación de palabras clave industriales o optimización de Core Web Vitals para buscadores.
---

# Departamento SEO — Takt Supply

## Propósito
Captar demanda orgánica B2B de alta intención (ingenieros y compradores buscando repuestos industriales alemanes/europeos críticos, obsoletos o de entrega larga hacia Colombia) y asegurar indexación impecable en español y alemán.

## Documentación de Referencia
- Auditoría SEO, arquitectura ES/DE y backlog: [docs/seo/README.md](../../../docs/seo/README.md)
- Roadmap global: [docs/ROADMAP.md](../../../docs/ROADMAP.md)

## Estándares SEO del Proyecto
- **Dominio canónico:** `https://taktsupply.de/` (HTTPS, sin `www`).
- **Multilingüe (ES/DE):** El contenido bilingüe debe evolucionar hacia URLs indexables dedicadas (`/`, `/de/` o `/es/` + `/de/`) con etiquetas `hreflang` recíprocas (`es-CO`, `es`, `de-DE`, `x-default`) y `<link rel="canonical">` autorreferencial.
- **Metadatos mínimos por página:** `<title>` único (50–60 caracteres), `<meta name="description">` persuasiva (140–160 caracteres), `canonical`, `og:title`, `og:description`, `og:url`, `og:image`, `twitter:card`.
- **Datos estructurados (JSON-LD):** Mantener válidos `WebSite`, `Organization`, `Service` y (cuando aplique) `FAQPage`.
- **Rastreo:** `robots.txt` con referencia explícita a `Sitemap: https://taktsupply.de/sitemap.xml` y `sitemap.xml` actualizado con todas las URLs públicas (excluyendo páginas sin valor SEO si llevan `noindex`).

## Procedimiento de Trabajo
1. **Revisar estado actual:** Leer `docs/seo/README.md` y verificar meta tags, encabezados (`h1` único, jerarquía `h2`/`h3`), enlaces rotos y JSON-LD en las páginas afectadas.
2. **Alinear intención B2B:** Priorizar búsquedas transaccionales/técnicas (marcas industriales, repuestos descatalogados, compras técnicas en Alemania, importación de repuestos industriales a Colombia).
3. **Validar técnicamente:**
   - Comprobar rendimiento y LCP/CLS con Chrome DevTools (plugin `chrome-devtools-plugin`).
   - Verificar sintaxis JSON-LD y etiquetas `canonical`/`hreflang`.
   - Si se construyen matrices de keywords, organizarlas en `docs/seo/` o en Google Sheets (`gsheets`).
4. **Actualizar documentación:** Registrar cambios de arquitectura, palabras clave objetivo y tareas completadas en `docs/seo/README.md` y `docs/ROADMAP.md`.
