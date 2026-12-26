---
name: takt-legal
description: >-
  Departamento Legal y de Cumplimiento Normativo (Alemania .de y Colombia) de Takt Supply.
  Usar cuando el usuario pida revisar Impressum (§ 5 DDG), Datenschutzerklärung (DSGVO/GDPR),
  cumplimiento de cookies o fuentes/CDNs externos, Habeas Data (Colombia Ley 1581),
  términos B2B (AGB) o auditorías de privacidad en la web.
---

# Departamento Legal & Cumplimiento — Takt Supply

## Propósito
Minimizar riesgos legales y de *Abmahnung* (requerimientos legales en Alemania) para el dominio `taktsupply.de` y asegurar cumplimiento de protección de datos en **Alemania/UE (DSGVO/GDPR, DDG, TDDDG)** y **Colombia (Ley 1581 / Habeas Data)**.

> **Descargo obligatorio:** Antigravity elabora auditorías técnicas de privacidad, checklists de cumplimiento y borradores estructurados, pero **no reemplaza asesoría jurídica profesional**. Todo texto legal definitivo publicado en Alemania debe ser revisado por un abogado alemán o un generador jurídico certificado.

## Documentación de Referencia
- Matriz de cumplimiento, riesgos detectados y backlog legal: [docs/legal/README.md](../../../docs/legal/README.md)
- Roadmap global: [docs/ROADMAP.md](../../../docs/ROADMAP.md)

## Controles Obligatorios en `taktsupply.de`
1. **Impressum (§ 5 DDG):**
   - Debe vivir en una URL dedicada y permanente (ej. `/impressum/`), accesible en máximo 2 clics desde cualquier página.
   - Verificar inclusión de: nombre/razón social completa, forma jurídica, dirección física verificable en Alemania, correo electrónico, teléfono/contacto rápido, y registro mercantil / `USt-IdNr.` si aplica.
2. **Datenschutzerklärung (DSGVO) y Privacidad Colombia:**
   - URL dedicada (ej. `/datenschutz/` y versión ES `/privacidad/`).
   - Cubrir explícitamente: hosting (GitHub Pages / logs de servidor), contacto por email (`cotizaciones@taktsupply.de`), enlaces externos a WhatsApp (`wa.me` — advertir transferencia a Meta/terceros), derechos del titular (acceso, rectificación, supresión, oposición) y responsable del tratamiento.
3. **Cero fugas de datos a terceros sin consentimiento (Auditoría técnica):**
   - Prohibido cargar Google Fonts, scripts de analítica o CDNs de terceros que envíen la IP del usuario a EE. UU. sin base legal o consentimiento previo.
   - Verificar con Chrome DevTools (pestaña `Network` y `Cookies`) que al cargar la web **no se disparen peticiones a dominios de terceros ni se guarden cookies no esenciales**.
4. **Términos comerciales B2B:**
   - Aclarar que el sitio y las cotizaciones están dirigidos a empresas (B2B), que la solicitud RFQ no constituye contrato vinculante y que las condiciones finales (Incoterms, validez, plazos) constan en la oferta formal.

## Procedimiento de Trabajo
1. Revisar `docs/legal/README.md` y detectar cualquier cambio en `index.html` o nuevas páginas que introduzca formularios, integraciones o recursos externos.
2. Ejecutar verificación técnica de red/cookies con Chrome DevTools cuando se audite cumplimiento DSGVO.
3. Documentar hallazgos con nivel de riesgo (`Crítico`, `Alto`, `Medio`) y marcar claramente qué requiere decisión o validación legal del titular.
4. Actualizar `docs/legal/README.md` y `docs/ROADMAP.md`.
