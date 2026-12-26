# Guía de Activación de Integraciones (`MKT-01` y `MKT-02`)

Google Sheet maestro de Takt Supply:
- **Nombre:** `Takt Supply — Operación RFQ & SEO B2B`
- **URL:** `https://docs.google.com/spreadsheets/d/1hL4VmE7ebQ97W-5yzcp8anWWFOx-wNSa0aSZWKwKZGI/edit`
- **Pestañas:** `RFQ_Pipeline`, `SEO_Keywords_ES_DE`, `Plan_Landings_P2`

---

## 1. Activar envío directo de RFQ a Google Sheets (`MKT-01`)

1. Abre el Google Sheet arriba y entra en **Extensiones → Apps Script**.
2. Borra el código por defecto y pega el contenido completo de [rfq-apps-script.gs](./rfq-apps-script.gs).
3. Guarda el proyecto y haz clic en **Implementar → Nueva implementación → Aplicación web**:
   - **Ejecutar como:** Yo (`sagudelo20@gmail.com`)
   - **Quién tiene acceso:** Cualquier persona
4. Autoriza los permisos (Sheets + envío de correo) y copia la **URL de la aplicación web** (`https://script.google.com/macros/s/.../exec`).
5. Pega esa URL en `RFQ_ENDPOINT_URL` al inicio de [assets/js/main.js](../../assets/js/main.js) y haz `git push origin main`.

*Mientras `RFQ_ENDPOINT_URL` esté vacío, el formulario sigue funcionando 100% local mediante resumen + WhatsApp + Email sin errores ni peticiones externas.*

---

## 2. Activar Cloudflare Web Analytics sin cookies (`MKT-02`)

1. Entra a tu cuenta gratuita de **Cloudflare Dashboard → Analytics & Logs → Web Analytics → Add a site**.
2. Registra `taktsupply.de` y copia el **token** que aparece en `data-cf-beacon='{"token": "TU_TOKEN"}'`.
3. Pega ese token en `CF_ANALYTICS_TOKEN` al inicio de [assets/js/main.js](../../assets/js/main.js) y haz `git push origin main`.

*Ventaja DSGVO:* Cloudflare Web Analytics no utiliza cookies ni almacena direcciones IP completas, y mientras `CF_ANALYTICS_TOKEN` esté vacío el sitio mantiene **0 peticiones externas**.
