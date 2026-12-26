# Departamento Marketing & Conversión RFQ — Takt Supply

## 1. Posicionamiento Actual (Auditoría Fase 0)
- **Propuesta de valor central:** *"Tu oficina de compras técnicas en Alemania para repuestos industriales críticos."*
- **Pilares comunicados en la web:**
  1. Alternativa rápida cuando el canal oficial da plazos de 8 a 16 semanas.
  2. Facturación en EUR sin IVA alemán de exportación (cuando aplica).
  3. Validación de disponibilidad previa antes de decidir.
  4. Rastreo de marcas/componentes críticos, de entrega larga o descatalogados.
  5. Respuesta objetivo de primera cotización en 48h.
- **Canales de contacto actuales:** Formulario RFQ (`#rfq-form` → resumen → Email/WhatsApp), correo `cotizaciones@taktsupply.de` y WhatsApp `+49 174 1754020`.

## 2. Hallazgos de Conversión (CRO) y Marca
1. **Sin medición de conversión (`Alto`):** Actualmente no se mide cuántas visitas llegan, cuántos usuarios interactúan con el formulario RFQ ni qué canal prefieren (WhatsApp vs. correo).
2. **Fricción en el cierre del RFQ (`Alto`):** El formulario genera un resumen en pantalla que obliga al usuario a dar un segundo paso en su cliente de correo o WhatsApp. En equipos corporativos sin cliente `mailto:` configurado, esto puede hacer perder leads valiosos.
3. **Prueba de confianza B2B (`Medio`):** En compras industriales internacionales, los jefes de planta buscan señales concretas de solvencia: ejemplos anonimizados de repuestos conseguidos (tiempo de ahorro vs. canal oficial), flujo documental claro (proforma, exportación, Incoterms) y perfil corporativo activo en LinkedIn.
4. **Cobertura de nichos (`Medio`):** Una sola landing cubre la propuesta general, pero páginas específicas por sector (alimentos, manufactura, minería, energía, empaque) o tipo de urgencia mejoran tanto la tasa de conversión como el SEO.

## 3. Backlog Marketing & RFQ
- [x] **MKT-01 (P1):** Creado Google Sheet maestro (`RFQ_Pipeline`, ID `1hL4VmE7ebQ97W-5yzcp8anWWFOx-wNSa0aSZWKwKZGI`), script de Google Apps Script ([docs/it/rfq-apps-script.gs](../it/rfq-apps-script.gs)) y soporte de envío directo en `assets/js/main.js` (ver guía [docs/it/SETUP-INTEGRACIONES.md](../it/SETUP-INTEGRACIONES.md)).
- [x] **MKT-02 (P1):** Integrado soporte para Cloudflare Web Analytics sin cookies en `assets/js/main.js` y documentado en `/datenschutz/`.
- [x] **MKT-03 (P2):** Publicadas las 6 landing pages comerciales bilingües (12 páginas ES/DE) mediante generador modular `scripts/build-landings.mjs` (`npm run build:landings`): Descatalogados, Siemens, Festo, SEW-Eurodrive, Bosch Rexroth y Sector Alimentos/Empaque.
- [x] **MKT-04 (P2):** Estrategia B2B 100% marca (sin LinkedIn personal): Email corporativo (`cotizaciones@taktsupply.de`), kit WhatsApp Business (`+49 174 1754020`) y SEO/Google en [ESTRATEGIA-B2B-MKT04.md](./ESTRATEGIA-B2B-MKT04.md), correos listos en [CORREOS-LOTE-1.md](./CORREOS-LOTE-1.md) y pestaña `Prospeccion_B2B` en Google Sheets.
- [x] **MKT-05 (P2):** Construida hoja de seguimiento de leads/RFQ en Google Sheets (`RFQ_Pipeline` con validación de estados).

## 4. Mensajes Clave y Glosario Aprobado
- **Idioma principal comercial:** Español técnico colombiano/latinoamericano (evitar modismos informales; priorizar terminología de mantenimiento y compras: *número de parte / referencia, tiempo de entrega / lead time, parada de planta, repuesto obsoleto/descatalogado, cotización formal / RFQ*).
- **Idioma alemán (DE):** Enfoque institucional y técnico (*Technisches Beschaffungsbüro in Leipzig*, *Industrieersatzteile*, *Export nach Kolumbien*).
