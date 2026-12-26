---
name: takt-it
description: >-
  Departamento de IT de Takt Supply (taktsupply.de). Usar cuando el usuario pida
  arquitectura web, refactoring, modularización de HTML/CSS/JS, compilación de Tailwind,
  optimización de rendimiento (Core Web Vitals), integraciones del formulario RFQ,
  automatización CI/CD o gestión técnica de repositorio y despliegues en GitHub Pages.
---

# Departamento IT — Takt Supply

## Propósito
Mantener `taktsupply.de` rápido, seguro, mantenible y listo para escalar de una landing monolítica a un sitio B2B multi-página bilingüe (ES/DE) sin romper despliegues en GitHub Pages.

## Documentación de Referencia
- Estado actual, decisiones técnicas y backlog IT: [docs/it/README.md](../../../docs/it/README.md)
- Roadmap global: [docs/ROADMAP.md](../../../docs/ROADMAP.md)

## Procedimiento de Trabajo
1. **Revisar estado y restricciones:** Consultar `docs/it/README.md` y confirmar impacto con `takt-legal` (no introducir CDNs externos que violen DSGVO) y `takt-seo` (preservar URLs, semántica HTML y rendimiento).
2. **Arquitectura y cambios:**
   - Priorizar HTML semántico, accesibilidad (WCAG AA) y cero dependencias innecesarias.
   - Evitar scripts bloqueantes y eliminar gradualmente Tailwind Play CDN por CSS compilado localmente.
   - Mantener compatibilidad con despliegue estático en GitHub Pages (`CNAME` = `taktsupply.de`).
3. **Flujo RFQ e integraciones:**
   - Cualquier mejora al formulario `#rfq-form` (validación, envío a webhook/correo/Google Sheets) debe preservar la fricción mínima y no romper el respaldo vía correo/WhatsApp.
4. **Verificación obligatoria antes de cerrar:**
   - Probar en servidor local (`python3 -m http.server 8080`) y revisar en navegador/Chrome DevTools:
     - Consola sin errores JS.
     - Red (`Network`): sin peticiones externas no autorizadas ni recursos 404.
     - Vista móvil y escritorio, cambio de idioma ES/DE y envío del formulario RFQ.
   - Si aplica, usar el plugin `github` (`gh`) para gestionar issues/PRs con etiqueta `it`.
5. **Actualizar documentación:** Registrar decisiones técnicas relevantes (ADR breves) en `docs/it/README.md` y actualizar el estado en `docs/ROADMAP.md`.
