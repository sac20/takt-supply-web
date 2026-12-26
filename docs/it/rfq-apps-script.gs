/**
 * Takt Supply — Google Apps Script Web App para registro automático de RFQ
 *
 * Instalación (2 minutos):
 * 1. Abre tu Google Sheet "Takt Supply — Operación RFQ & SEO B2B".
 * 2. Ve a Extensiones -> Apps Script.
 * 3. Reemplaza el contenido por este archivo y guarda.
 * 4. Haz clic en Implementar -> Nueva implementación -> Aplicación web:
 *    - Ejecutar como: Yo (tu cuenta)
 *    - Quién tiene acceso: Cualquier persona
 * 5. Copia la URL de la aplicación web y pégala en RFQ_ENDPOINT_URL dentro de assets/js/main.js.
 */

const SHEET_NAME = 'RFQ_Pipeline';
const NOTIFY_EMAIL = 'cotizaciones@taktsupply.de';

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];

    const now = new Date();
    const tz = 'Europe/Berlin';
    const fecha = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm');
    const rfqId = 'RFQ-' + Utilities.formatDate(now, tz, 'yyyyMMdd-HHmmss');

    const itemsResumen = Array.isArray(data.items)
      ? data.items.map((it, idx) => `${idx + 1}. ${it.brand || '-'} | Ref: ${it.part || '-'} | Qty: ${it.qty || 1} | ${it.urgency || ''}`).join('\n')
      : (data.itemsSummary || '');

    sheet.appendRow([
      fecha,
      rfqId,
      (data.lang || 'es').toUpperCase(),
      data.name || '',
      data.company || '',
      data.email || '',
      data.city || '',
      data.phone ? (String(data.phone).startsWith('+') ? "'" + data.phone : data.phone) : '',
      data.incoterm || '',
      itemsResumen,
      data.fileName || '',
      data.notes || '',
      'Recibido',
      '',
      ''
    ]);

    // Alerta inmediata por correo a cotizaciones@taktsupply.de
    const subject = `[${rfqId}] Nueva RFQ B2B — ${data.company || data.name || 'Cliente'}`;
    const body = [
      `Nueva solicitud de cotización recibida desde taktsupply.de (${(data.lang || 'es').toUpperCase()})`,
      `ID: ${rfqId}`,
      `Fecha (DE): ${fecha}`,
      '',
      `Nombre: ${data.name || ''}`,
      `Empresa: ${data.company || ''}`,
      `Email: ${data.email || ''}`,
      `Ciudad: ${data.city || ''}`,
      `Teléfono / WhatsApp: ${data.phone || ''}`,
      `Incoterm deseado: ${data.incoterm || ''}`,
      `Archivo referenciado: ${data.fileName || 'Ninguno'}`,
      '',
      '--- ÍTEMS SOLICITADOS ---',
      itemsResumen || 'Sin detalle',
      '',
      '--- NOTAS ---',
      data.notes || 'Ninguna',
      '',
      `Abrir Google Sheet: ${ss.getUrl()}`
    ].join('\n');

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: data.email || NOTIFY_EMAIL,
      subject: subject,
      body: body
    });

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, rfqId: rfqId }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
