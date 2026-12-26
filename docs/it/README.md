# Departamento IT — Takt Supply

## 1. Estado Actual (Auditoría Fase 0)
- **Repositorio:** `https://github.com/sac20/takt-supply-web.git` (rama `main`).
- **Despliegue:** GitHub Pages con dominio personalizado `taktsupply.de` (`CNAME`).
- **Stack actual:**
  - Sitio estático en un único archivo `index.html` (~1.948 líneas).
  - Estilos mediante Tailwind Play CDN (`https://cdn.tailwindcss.com`) + `<style>` embebido.
  - Fuentes cargadas externamente desde `fonts.googleapis.com` (`Plus Jakarta Sans`, `IBM Plex Sans`, `IBM Plex Mono`).
  - Traducción ES/DE gestionada en cliente mediante objeto JS (`const translations`).
  - Formulario `#rfq-form` procesado en cliente (`handleRfqSubmit`), que genera un resumen y abre `mailto:` o WhatsApp (`wa.me/491741754020`).
  - Sin proceso de build, sin tests automatizados y sin separación de componentes.

## 2. Hallazgos Técnicos Clave
1. **Tailwind Play CDN en producción (`Crítico/Alto`):** `cdn.tailwindcss.com` descarga y compila estilos en el navegador del cliente, penalizando LCP/rendimiento y creando una petición a un tercero (también relevante para Legal/DSGVO).
2. **Archivo monolítico (`Alto`):** `index.html` concentra estructura, CSS, traducciones ES/DE, textos legales y lógica RFQ. Al crecer hacia páginas legales y landings SEO/DE, duplicar HTML manualmente generará errores.
3. **Dependencia de fuentes externas (`Crítico` — coordinado con Legal):** Las fuentes deben auto-hospedarse en `/assets/fonts/` (`.woff2`).
4. **Persistencia RFQ (`Medio`):** El flujo actual depende de que el usuario confirme el envío en su app de correo o WhatsApp; no hay registro automático centralizado de leads.

## 3. Backlog IT
- [x] **IT-01 (P0):** Compilar Tailwind CSS localmente (`npm run build:css` → `assets/css/styles.css`, 25 KB minificado) y eliminar `cdn.tailwindcss.com`.
- [x] **LEG-01 (P0 — soporte IT):** Descargar y servir localmente las fuentes `Plus Jakarta Sans`, `IBM Plex Sans` e `IBM Plex Mono` en formato `.woff2` (`assets/fonts/` + `assets/css/fonts.css`).
- [x] **LEG-02 (P0 — soporte IT):** Crear rutas estáticas `/impressum/index.html` y `/datenschutz/index.html`.
- [ ] **IT-02 (P1):** Modularizar el sitio (separar CSS, JS y definir si se mantiene HTML estático modular o un generador estático ligero como Astro/Eleventy compatible con GitHub Pages).
- [ ] **SEO-02 (P1 — soporte IT):** Implementar estructura de rutas bilingües (`/` y `/de/`).
- [ ] **MKT-01 (P1 — soporte IT):** Evaluar backend ligero o formulario serverless/webhook compatible con DSGVO para recibir RFQs directamente + registro en Google Sheets.
- [ ] **IT-03 (P2):** Configurar GitHub Actions (build automático a GitHub Pages + validación de enlaces/HTML) y etiquetas de Issues por departamento.

## 4. Registro de Decisiones Técnicas (ADR)
- **ADR-001 (Fase 0):** Mantener hosting estático en GitHub Pages (`taktsupply.de`) por simplicidad, costo cero y alta disponibilidad, asegurando que cualquier paso futuro a build/SSG genere salida estática compatible.
