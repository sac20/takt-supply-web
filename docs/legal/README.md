# Departamento Legal & Cumplimiento — Takt Supply

> **Aviso importante:** Este documento registra auditorías técnicas de privacidad, requisitos conocidos y tareas de cumplimiento para `taktsupply.de`. **No constituye asesoría jurídica.** Los textos legales definitivos (*Impressum*, *Datenschutzerklärung*, *AGB*) deben ser revisados por un abogado alemán o generador jurídico certificado.

## 1. Marco Normativo Aplicable
- **Alemania / UE (prioritario por dominio `.de` y operación en Leipzig):**
  - **DDG (§ 5 Digitale-Dienste-Gesetz):** Obligación de *Impressum* accesible y completo.
  - **DSGVO / GDPR y TDDDG:** Protección de datos personales, base legal de transferencias a terceros y reglas sobre cookies/almacenamiento local.
- **Colombia (mercado objetivo principal):**
  - **Ley 1581 de 2012 (Habeas Data):** Información clara sobre finalidad del tratamiento de datos de contacto/RFQ y derechos del titular.

## 2. Auditoría Inicial de Riesgos (Fase 0)

| Hallazgo | Riesgo | Detalle técnico encontrado | Acción requerida |
| :--- | :--- | :--- | :--- |
| **Google Fonts desde CDN externo** (`fonts.googleapis.com` / `fonts.gstatic.com`) | **Crítico** | Al cargar `index.html`, el navegador envía la IP del visitante a servidores de Google sin consentimiento previo. Es una causa frecuente de *Abmahnung* en Alemania. | `LEG-01`: Descargar fuentes `.woff2` y servirlas localmente desde el mismo dominio. |
| **Tailwind Play CDN** (`cdn.tailwindcss.com`) | **Alto** | Carga un script de terceros en cada visita, transfiriendo la IP del usuario a un CDN externo. | `IT-01`: Compilar Tailwind localmente y eliminar el script externo. |
| **Impressum y Datenschutz solo en modales JS** | **Alto** | Actualmente viven dentro de un modal activado por JavaScript en `index.html`, sin URL propia directa (`/impressum/`, `/datenschutz/`). | `LEG-02`: Crear páginas HTML dedicadas y enlazables directamente desde el footer de todas las páginas. |
| **Enlaces a WhatsApp (`wa.me`)** | **Medio** | Hacer clic abre un servicio de Meta fuera del sitio; debe informarse claramente en la política de privacidad (DSGVO) que al iniciar el chat se transfieren datos a WhatsApp/Meta. | `LEG-03`: Incluir cláusula específica de WhatsApp + aviso claro antes/junto al canal. |
| **Hosting en GitHub Pages** | **Medio** | GitHub (Microsoft/EE. UU.) procesa logs de servidor (IP, fecha, agente) por razones técnicas/seguridad. | `LEG-03`: Declarar el proveedor de hosting (GitHub Pages) y base legal (Art. 6 Abs. 1 lit. f DSGVO) en la `Datenschutzerklärung`. |

## 3. Backlog Legal
- [x] **LEG-01 (P0):** Eliminar peticiones a `fonts.googleapis.com` / `fonts.gstatic.com` auto-hospedando las fuentes localmente (verificado: 0 peticiones externas en navegador).
- [x] **LEG-02 (P0):** Publicar páginas independientes `/impressum/` y `/datenschutz/` (bilingües DE/ES) accesibles en 1 clic desde el footer.
- [ ] **LEG-03 (P1):** Revisar y completar campos obligatorios del *Impressum* (razón social/titular, dirección física completa en Leipzig, contacto, registro/`USt-IdNr.` si aplica) y validación jurídica final de *Datenschutzerklärung* (GitHub Pages, email, WhatsApp, formulario RFQ, derechos DSGVO + Ley 1581 Colombia).
- [x] **LEG-04 (P2):** Publicado borrador estructurado bilingüe (DE/ES) de Condiciones Generales B2B en `/agb/` (alcance exclusivo § 14 BGB, RFQ no vinculante, Incoterms® 2020, exportación EUR 0% MwSt, inspección § 377 HGB). *(Marcar para validación jurídica profesional junto con `LEG-03`).*

## 4. Verificación Técnica DSGVO (con Chrome DevTools)
Cada vez que se publique un cambio en `main`, comprobar en modo incógnito:
1. Pestaña **Network**: 0 peticiones a dominios de terceros no autorizados (sin `googleapis`, `gstatic`, `cdn.tailwindcss.com`, trackers).
2. Pestaña **Application → Cookies**: 0 cookies de seguimiento antes de consentimiento.
3. Enlaces del footer a **Impressum** y **Datenschutz** funcionando con código HTTP `200`.
