---
description: Constitución y reglas globales del proyecto Takt Supply (taktsupply.de)
---

# Takt Supply (`taktsupply.de`) — Reglas del Proyecto

## 1. Contexto de Negocio
- **Marca:** Takt Supply (`https://taktsupply.de`)
- **Propuesta de valor:** Oficina de compras técnicas B2B en **Leipzig, Alemania** especializada en abastecimiento de repuestos industriales críticos, de entrega larga o descatalogados hacia **Colombia** (facturación en EUR sin IVA alemán de exportación cuando aplica).
- **Idiomas:** Español (`es`, principal para compradores industriales en Colombia/LATAM) y Alemán (`de`, para proveedores, socios y cumplimiento local en Alemania).
- **Contacto oficial:** `cotizaciones@taktsupply.de` | WhatsApp `+49 174 1754020`.
- **Hosting / Repo:** GitHub Pages desde `main` (`https://github.com/sac20/takt-supply-web.git`, dominio en `CNAME`).

## 2. Identidad Visual y Tono
- **Paleta oficial:**
  - Navy: `#09101C` (`950`), `#0F1A2C` (`900`), `#17263D` (`800`), `#233654` (`700`)
  - Takt Orange: `#FF6600` (acento), `#E65C00` (hover), `#C44900` (texto accesible sobre claro)
  - Neutros: `#475569` (slate), `#D0D6DF` (border), `#F8FAFC` (surface)
- **Tipografías:** `Plus Jakarta Sans` (display), `IBM Plex Sans` (cuerpo), `IBM Plex Mono` (etiquetas técnicas, códigos, datos).
- **Tono de voz:** Técnico, sobrio, directo y confiable (B2B industrial). Evitar lenguaje comercial exagerado, promesas vagas o jerga de marketing genérica.

## 3. Organización por Departamentos
El proyecto opera con **4 departamentos** documentados en `docs/` y respaldados por skills en `.agents/skills/`:

| Departamento | Skill | Documentación | Alcance principal |
| :--- | :--- | :--- | :--- |
| **IT** | `takt-it` | `docs/it/` | Arquitectura web, rendimiento, modularización, formularios/integraciones RFQ, CI/CD y GitHub. |
| **Marketing** | `takt-marketing` | `docs/marketing/` | Posicionamiento B2B, copywriting ES/DE, conversión del flujo RFQ (CRO), confianza y canales (LinkedIn). |
| **SEO** | `takt-seo` | `docs/seo/` | SEO técnico, arquitectura ES/DE (`hreflang`), `sitemap.xml`, Schema.org, palabras clave industriales. |
| **Legal** | `takt-legal` | `docs/legal/` | Cumplimiento Alemania (`.de`: Impressum § 5 DDG, DSGVO/GDPR, cero fugas de IP a terceros sin consentimiento) y Colombia (Ley 1581 / Habeas Data). |

El tablero maestro de prioridades vive en `docs/ROADMAP.md`.

## 4. Reglas Operativas Obligatorias
1. **Activar el skill del departamento correspondiente** antes de ejecutar auditorías, cambios o documentos de un área.
2. **Bilingüismo coherente:** Todo cambio visible al usuario debe revisarse en **ES y DE** (nunca dejar textos a medias o sin traducir).
3. **Privacidad por diseño (DSGVO):** No añadir CDNs externos que transfieran IPs de visitantes (Google Fonts, scripts de terceros, trackers o analítica con cookies) sin validación previa bajo `takt-legal`.
4. **Criterio legal responsable:** Antigravity prepara estructura técnica, checklists y borradores; todo texto jurídico final para Alemania debe marcarse para revisión legal profesional antes de considerarse definitivo.
5. **Trazabilidad:** Al cerrar hitos relevantes, actualizar `docs/ROADMAP.md` y el documento del departamento afectado. Usar commits claros (p. ej. `feat(seo): ...`, `fix(legal): ...`, `docs(marketing): ...`).
6. **Validación antes de publicar:** Verificar cambios visuales, responsive y peticiones de red con Chrome DevTools / navegador antes de subir a `main`.
