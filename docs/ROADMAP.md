# Roadmap Maestro — Takt Supply (`taktsupply.de`)

Tablero centralizado por departamentos (**IT, Marketing, SEO y Legal**) con las prioridades iniciales derivadas de la auditoría de Fase 0 sobre el estado actual del repositorio.

---

## Mapa de Departamentos

- **IT:** [docs/it/README.md](./it/README.md) — Skill `.agents/skills/takt-it`
- **Marketing & Conversión RFQ:** [docs/marketing/README.md](./marketing/README.md) — Skill `.agents/skills/takt-marketing`
- **SEO:** [docs/seo/README.md](./seo/README.md) — Skill `.agents/skills/takt-seo`
- **Legal & Cumplimiento:** [docs/legal/README.md](./legal/README.md) — Skill `.agents/skills/takt-legal`

---

## Prioridades P0 — Críticas (Cumplimiento, Base Técnica e Indexación)

| ID | Depto | Tarea | Impacto | Estado |
| :--- | :--- | :--- | :--- | :--- |
| `LEG-01` | Legal + IT | Auto-hospedar Google Fonts localmente (`/assets/fonts/`) y eliminar peticiones a `fonts.googleapis.com` / `fonts.gstatic.com` | Elimina riesgo directo de *Abmahnung* (DSGVO en Alemania) | Completado (#1) |
| `LEG-02` | Legal + IT | Extraer **Impressum** y **Datenschutz / Privacidad** de modales JS a páginas dedicadas (`/impressum/`, `/datenschutz/`) enlazadas desde el footer | Cumplimiento estándar § 5 DDG y DSGVO + accesibilidad directa | Completado (#3) |
| `IT-01` | IT | Reemplazar Tailwind Play CDN (`cdn.tailwindcss.com`) por CSS compilado localmente en producción | Mejora LCP/rendimiento y elimina dependencia externa en runtime | Completado (#2) |
| `SEO-01` | SEO | Añadir `<link rel="canonical">`, Open Graph (`og:*`), Twitter Cards, `sitemap.xml` y directiva `Sitemap:` en `robots.txt` | Indexación limpia y vista previa profesional al compartir en LinkedIn/WhatsApp | Completado (#4) |

---

## Prioridades P1 — Alto Valor (Crecimiento B2B, SEO Bilingüe y Conversión RFQ)

| ID | Depto | Tarea | Impacto | Estado |
| :--- | :--- | :--- | :--- | :--- |
| `SEO-02` | SEO + IT | Separar versiones ES y DE en URLs indexables (ej. `/` para ES y `/de/` para DE) con etiquetas `hreflang` recíprocas | Permite que Google indexe ambos idiomas correctamente | Completado (#6) |
| `IT-02` | IT | Modularizar `index.html` (~1.948 líneas) separando estilos, scripts y contenido reutilizable (header/footer) | Mantenibilidad para sitio multi-página | Completado (#5) |
| `MKT-01` | Marketing + IT | Evaluar y mejorar flujo RFQ (envío directo a Google Apps Script + registro en Google Sheets + alerta por correo) | Más cotizaciones completas y trazabilidad comercial | Completado (#8) |
| `SEO-03` | SEO | Ampliar Schema.org con `Organization`, `Service` y `FAQPage` (además de `WebSite`) | Mejor comprensión semántica y rich snippets | Completado (#7) |
| `LEG-03` | Legal | Completar y validar datos legales obligatorios en Impressum (`USt-IdNr.` y dirección postal en Leipzig cuando estén disponibles) | Blindaje jurídico transfronterizo | En espera (`USt-IdNr.`) |
| `MKT-02` | Marketing | Instalar analítica sin cookies compatible con DSGVO (Cloudflare Web Analytics + actualización en `/datenschutz/`) | Visibilidad real de tráfico y conversión RFQ | Completado (#9) |
| `SEO-04` | SEO | Crear matriz inicial de palabras clave B2B (ES/DE) en Google Sheets + plan de landings P2 | Hoja de ruta clara de captación orgánica | Completado (#10) |
| `IT-04` | IT + Todos | Construir **Admin Command Center** local privado (`npm run admin` en `127.0.0.1:3030`, `_admin/`) | Control unificado de los 4 departamentos, CRM RFQ, salud DSGVO y Radar SEO | Completado |

---

## Prioridades P2 — Escalado y Autoridad B2B

| ID | Depto | Tarea | Impacto | Estado |
| :--- | :--- | :--- | :--- | :--- |
| `MKT-03` | Marketing + SEO | Crear 6 landing pages comerciales bilingües (12 páginas ES+DE: Descatalogados, Siemens, Festo, SEW, Bosch Rexroth, Alimentos/Empaque) | Captación orgánica de nicho con alta intención de compra | Completado (#12, #13) |
| `MKT-04` | Marketing | Estrategia B2B sin redes personales (Email corporativo + WhatsApp Business + SEO/Google Ads), correos Lote 1 y pestaña `Prospeccion_B2B` | Generación de demanda outbound/inbound | Completado (#14) |
| `IT-03` | IT | Configurar GitHub Actions para validación automática (HTML, enlaces rotos, build CSS, DSGVO) y etiquetas de Issues | Flujo profesional de calidad continua | Completado (#11) |
| `LEG-04` | Legal | Publicar borrador estructurado de condiciones generales B2B (`/agb/` DE/ES: § 14 BGB, RFQ no vinculante, Incoterms® 2020, 0% MwSt) — pendiente revisión jurídica final | Claridad contractual en operaciones de exportación | Completado (#15) |

---

## Cómo trabajar con Antigravity en este proyecto

- **Por departamento:** Pide directamente *"Trabajemos en `LEG-01`"* o *"Audita el SEO de la home"*; Antigravity activará el skill correspondiente (`.agents/skills/takt-*`).
- **En paralelo:** Usa `/teamwork` cuando quieras ejecutar tareas independientes entre departamentos (por ejemplo, IT + SEO + Legal a la vez).
- **Antes de cambios grandes:** Usa `/plan` o `/grill-me` (por ejemplo, antes de definir la arquitectura multi-página ES/DE).
- **Verificación real:** Usa Chrome DevTools / `/browser` para comprobar rendimiento, responsive y cero peticiones externas no autorizadas antes de publicar en `main`.
