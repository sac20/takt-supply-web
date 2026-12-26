// ---------- STATE ----------
let currentLang = document.documentElement.lang === 'de' ? 'de' : 'es';
let activeCategory = 'all';
let selectedFileName = '';
let partRowCount = 0;
let lastFocusedElement = null;
let activeModalEl = null;

// Takt Supply official WhatsApp & Email
const WHATSAPP_NUMBER = '+491741754020';
const CONTACT_EMAIL = 'cotizaciones@taktsupply.de';

// Optional Integrations (ver docs/it/SETUP-INTEGRACIONES.md)
// Mientras estén vacíos, el sitio opera 100% local con 0 peticiones externas.
const RFQ_ENDPOINT_URL = 'https://script.google.com/macros/s/AKfycbz1uyV54Wca6v-2qI3MBe58xVncDHaLkKk6XqGTuUKs0y2Qebro3W-pyVux4FI8_6-m/exec';
const CF_ANALYTICS_TOKEN = 'dd2abfb912774a3a842180e6e3d1ea39';

function initCloudflareAnalytics() {
  if (!CF_ANALYTICS_TOKEN) return;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_ANALYTICS_TOKEN }));
  document.body.appendChild(s);
}

// Screen-reader status announcements (Barrierefreiheit)
function announceStatus(message) {
  const region = document.getElementById('a11y-live-region');
  if (!region) return;
  region.textContent = '';
  setTimeout(() => {
    region.textContent = message;
  }, 30);
}

// ---------- I18N DICTIONARY (ES / DE) ----------
const I18N = {
  es: {
    skip_to_content: 'Saltar al contenido principal',
    nav_brands: 'Marcas',
    nav_process: 'Cómo funciona',
    nav_industries: 'Sectores',
    nav_rfq: 'Cotizar RFQ',
    nav_cta: 'Solicitar Cotización (48h)',
    hero_badge: 'BASE OPERATIVA EN LEIPZIG, ALEMANIA · EXPORTACIÓN A COLOMBIA',
    hero_title: 'Tu oficina de compras técnicas en Alemania para repuestos industriales críticos.',
    hero_subtitle: 'Localizamos componentes originales, de entrega larga o descatalogados directamente con mayoristas y brokers alemanes. Confirmación de disponibilidad real y precio en menos de 48 horas.',
    hero_cta_primary: 'Cotizar una referencia (48h)',
    hero_cta_secondary: 'Enviar foto de placa por WhatsApp',
    trust_1_top: '< 48h',
    trust_1_sub: 'Respuesta RFQ',
    trust_2_top: '100% DE / UE',
    trust_2_sub: 'Origen verificado',
    trust_3_sub: 'El Dorado / Planta',
    trust_4_top: 'OEM & Legado',
    trust_4_sub: 'Nuevo & Refurbished',
    spec_header: 'MONITOR DE SOURCING · DE → CO',
    spec_item1_desc: 'CPU 315-2 PN/DP · Serie S7-300 (Legado)',
    spec_status_avail: 'Disponible DE',
    spec_cond_label: 'CONDICIÓN',
    spec_item1_cond: 'Refurbished Cert.',
    spec_lead_label: 'TRÁNSITO AÉREO',
    spec_item1_lead: '5–7 días hábiles',
    spec_incoterm_label: 'INCOTERM',
    spec_item2_desc: 'Sensor Fotoeléctrico Industrial · Carcasa Metálica',
    spec_status_stock: 'Stock Alemania',
    spec_item2_cond: 'Nuevo OEM',
    spec_item2_lead: '4–6 días hábiles',
    spec_footer_note: 'Ejemplos reales de referencias rastreadas en red alemana.',
    spec_footer_cta: 'Cotizar →',
    val1_num: '01 / PIEZAS DIFÍCILES Y OBSOLETAS',
    val1_title: 'Cuando el canal oficial da 8 a 16 semanas',
    val1_desc: 'Acceso directo a mayoristas técnicos alemanes (Technischer Handel) y especialistas en componentes legados o reacondicionados con garantía para evitar paradas prolongadas de planta.',
    val2_num: '02 / EXPORTACIÓN LIMPIA Y DIRECTA',
    val2_title: 'Facturación en EUR sin IVA alemán',
    val2_desc: 'Cotizaciones claras sin IVA alemán (0% MwSt en exportación) bajo Incoterms EXW Alemania, FCA Aeropuerto o CIP El Dorado, listas para nacionalizar con tu propia agencia de aduanas.',
    val3_num: '03 / PRUEBA SIN COMPROMISO',
    val3_title: 'Valida disponibilidad antes de decidir',
    val3_desc: 'Sin contratos de exclusividad ni volumen mínimo. Envíanos 1 o 2 referencias críticas hoy mismo y comprueba nuestra velocidad de respuesta y trazabilidad desde Alemania.',
    brands_kicker: 'CATÁLOGO DE SOURCING',
    brands_title: 'Marcas y componentes que rastreamos',
    brands_subtitle: 'Cubrimos tanto componentes transversales de automatización y movimiento como repuestos específicos de maquinaria alemana instalada en Colombia.',
    brands_disclaimer: 'Takt Supply opera como comercializador técnico independiente de abastecimiento (sourcing) en Alemania. Las marcas mencionadas pertenecen a sus respectivos propietarios.',
    ind_kicker: 'APLICACIÓN INDUSTRIAL',
    ind_title: 'Sectores industriales que atendemos',
    ind_subtitle: 'Enfocados en plantas de manufactura continua en Bogotá, Sabana, Medellín, Cali y Barranquilla donde cada hora de máquina detenida cuesta millones.',
    ind1_title: 'Alimentos, Bebidas y Cárnicos',
    ind1_desc: 'Líneas de empaque al vacío, termoformado, llenado, etiquetado y proceso continuo con alta exigencia sanitaria y cero tolerancia a paradas.',
    ind2_title: 'Plásticos y Empaques Flexibles',
    ind2_desc: 'Inyectoras, extrusoras, flexografía, control térmico, válvulas proporcionales y servodrives para plantas de envases y películas.',
    ind3_title: 'Artes Gráficas y Cartón',
    ind3_desc: 'Prensas offset alemanas, guillotinas, tarjetas electrónicas, sensores de registro y componentes mecánicos de generaciones vigentes y legadas.',
    ind4_title: 'Farmacéutica y Cosmética',
    ind4_desc: 'Repuestos originales OEM con trazabilidad para líneas certificadas BPM / INVIMA donde no se permiten adaptaciones genéricas.',
    ind5_title: 'Madera Industrial y Metalmecánica CNC',
    ind5_desc: 'Centros de mecanizado, husillos, servodrives, módulos CNC, sistemas de corte láser y seguridad industrial para talleres de precisión y mobiliario.',
    ind6_title: 'Química, Recubrimientos y Procesos',
    ind6_desc: 'Bombas dosificadoras, sistemas de vacío, instrumentación de proceso y válvulas especiales para plantas químicas, pinturas y tratamiento de aguas.',
    proc_kicker: 'FLUJO OPERATIVO',
    proc_title: 'Cómo funciona el abastecimiento',
    proc_subtitle: 'Un proceso directo, sin burocracia innecesaria y con visibilidad completa desde la solicitud hasta el arribo aéreo.',
    proc1_tag: 'ENTRADA RFQ',
    proc1_title: 'Envías la referencia o foto de placa',
    proc1_desc: 'Compártenos el número de parte exacto (o una foto legible de la placa técnica), la cantidad requerida y si se trata de una urgencia por parada de planta.',
    proc2_title: 'Rastreo en red alemana y cotización',
    proc2_desc: 'Verificamos stock real en Alemania (nuevo OEM o reacondicionado certificado) y te enviamos cotización formal en EUR con tiempo de entrega real en menos de 48 horas.',
    proc3_title: 'Despacho aéreo con trazabilidad',
    proc3_desc: 'Despachamos vía aérea desde Alemania con factura comercial sin IVA alemán y guía aérea directa hacia tu agencia de aduanas en El Dorado o tu planta.',
    rfq_kicker: 'SOLICITUD DE COTIZACIÓN',
    rfq_title: 'Solicita tu primera cotización en 48h',
    rfq_subtitle: 'Sin compromiso. Ponnos a prueba con 1 o 2 referencias que hoy te estén cotizando a meses o que te hayan reportado como obsoletas.',
    contact_role: 'Sourcing Técnico Industrial',
    contact_hours_label: 'Horario de Atención',
    contact_hours_val: 'Lun–Vie · Cobertura cruzada CET (Alemania) y COT (Colombia).',
    contact_whatsapp_btn: 'Hablar por WhatsApp',
    form_header: 'FORMULARIO TÉCNICO DE COTIZACIÓN (RFQ)',
    form_name: 'Nombre completo *',
    form_role: 'Cargo *',
    role_opt1: 'Mantenimiento / Confiabilidad',
    role_opt2: 'Compras Técnicas / Importaciones',
    role_opt3: 'Gerencia de Planta / Operaciones',
    role_opt4: 'Otro',
    form_company: 'Empresa *',
    form_city: 'Ciudad en Colombia *',
    form_email: 'Correo corporativo *',
    form_phone: 'Teléfono / WhatsApp *',
    form_parts_title: 'Referencias solicitadas *',
    form_add_part: 'Agregar otra referencia',
    form_file_label: 'Foto de placa técnica (Opcional)',
    form_file_hint: 'Haz clic para adjuntar JPG, PNG o PDF',
    form_incoterm_label: 'Incoterm preferido',
    incoterm_help: 'Necesito asesoría con el envío',
    form_incoterm_note: 'Tu agencia de aduanas en Colombia nacionaliza con nuestra factura comercial (0% IVA alemán).',
    form_submit: 'Generar Solicitud de Cotización (48h)',
    footer_rights: 'Abastecimiento técnico independiente MRO.',
    footer_legal: 'Aviso Legal / Impressum',
    footer_privacy: 'Privacidad',
    modal_title: 'RESUMEN RFQ GENERADO',
    modal_intro: 'Tu solicitud técnica está lista. Elige el canal más rápido para enviárnosla y recibir confirmación de disponibilidad desde Alemania en menos de 48 horas:',
    modal_copy: 'Copiar resumen',
    modal_whatsapp: 'Enviar por WhatsApp',
    modal_email: 'Enviar por correo',
    part_brand_ph: 'Marca (ej. Siemens)',
    part_ref_ph: 'Referencia / N° de parte *',
    part_qty_ph: 'Cant.',
    part_urg_label: 'Urgencia',
    part_remove_label: 'Eliminar referencia',
    urg_normal: 'Reposición normal',
    urg_urgent: 'Urgente / Parada planta',
    urg_legacy: 'Obsoleto / Acepta Refurb.',
    brand_quote_cta: 'Cotizar marca →'
  },
  de: {
    skip_to_content: 'Zum Hauptinhalt springen',
    nav_brands: 'Marken',
    nav_process: 'Ablauf',
    nav_industries: 'Branchen',
    nav_rfq: 'RFQ Anfrage',
    nav_cta: 'Angebot anfordern (48h)',
    hero_badge: 'OPERATIVE BASIS IN LEIPZIG, DEUTSCHLAND · EXPORT NACH KOLUMBIEN',
    hero_title: 'Ihr technisches Einkaufsbüro in Deutschland für kritische Industrieersatzteile.',
    hero_subtitle: 'Wir beschaffen Originalteile, Komponenten mit langen Lieferzeiten oder abgekündigte Baugruppen direkt über deutsche Fachgroßhändler. Bestätigung von Verfügbarkeit und Preis in unter 48 Stunden.',
    hero_cta_primary: 'Teilenummer anfragen (48h)',
    hero_cta_secondary: 'Typenschild per WhatsApp senden',
    trust_1_top: '< 48h',
    trust_1_sub: 'RFQ-Antwortzeit',
    trust_2_top: '100% DE / EU',
    trust_2_sub: 'Geprüfte Herkunft',
    trust_3_sub: 'El Dorado / Werk',
    trust_4_top: 'OEM & Legacy',
    trust_4_sub: 'Neu & Generalüberholt',
    spec_header: 'SOURCING-MONITOR · DE → CO',
    spec_item1_desc: 'CPU 315-2 PN/DP · Serie S7-300 (Abgekündigt)',
    spec_status_avail: 'Verfügbar DE',
    spec_cond_label: 'ZUSTAND',
    spec_item1_cond: 'Refurbished Zert.',
    spec_lead_label: 'LUFTFRACHT',
    spec_item1_lead: '5–7 Werktage',
    spec_incoterm_label: 'INCOTERM',
    spec_item2_desc: 'Industrie-Lichtschranke · Metallgehäuse',
    spec_status_stock: 'Lager Deutschland',
    spec_item2_cond: 'Neu OEM',
    spec_item2_lead: '4–6 Werktage',
    spec_footer_note: 'Reale Beispiele aus unserem deutschen Beschaffungsnetzwerk.',
    spec_footer_cta: 'Anfragen →',
    val1_num: '01 / ENGPASS- & ABGEKÜNDIGTE TEILE',
    val1_title: 'Wenn der offizielle Kanal 8 bis 16 Wochen nennt',
    val1_desc: 'Direkter Zugang zum deutschen Technischen Handel und Spezialisten für abgekündigte oder zertifiziert generalüberholte Baugruppen gegen teure Anlagenstillstände.',
    val2_num: '02 / DIREKTER & SAUBERER EXPORT',
    val2_title: 'Fakturierung in EUR ohne deutsche MwSt.',
    val2_desc: 'Transparente Angebote steuerfrei im Export (0% MwSt.) gemäß EXW Deutschland, FCA Flughafen oder CIP El Dorado – bereit für die Verzollung in Kolumbien.',
    val3_num: '03 / UNVERBINDLICHER TESTLAUF',
    val3_title: 'Verfügbarkeit prüfen, bevor Sie entscheiden',
    val3_desc: 'Keine Exklusivverträge, kein Mindestvolumen. Senden Sie uns 1–2 kritische Teilenummern und testen Sie unsere Reaktionszeit und Liefertransparenz aus Deutschland.',
    brands_kicker: 'BESCHAFFUNGSKATALOG',
    brands_title: 'Marken und Baugruppen in unserem Fokus',
    brands_subtitle: 'Wir liefern sowohl herstellerübergreifende Automatisierungs- und Antriebstechnik als auch spezifische Ersatzteile für deutsche Maschinenanlagen in Kolumbien.',
    brands_disclaimer: 'Takt Supply agiert als unabhängiger technischer Beschaffungsdienstleister (Sourcing) in Deutschland. Alle genannten Marken sind Eigentum ihrer jeweiligen Inhaber.',
    ind_kicker: 'INDUSTRIEANWENDUNGEN',
    ind_title: 'Industriebranchen, die wir beliefern',
    ind_subtitle: 'Fokussiert auf Produktionswerke in Bogotá, Medellín, Cali und Barranquilla, in denen jede Stunde Maschinenstillstand hohe Kosten verursacht.',
    ind1_title: 'Lebensmittel-, Getränke- & Fleischindustrie',
    ind1_desc: 'Vakuumverpackung, Tiefziehanlagen, Abfüll- und Etikettierlinien im Dauerbetrieb mit höchsten Hygiene- und Verfügbarkeitsanforderungen.',
    ind2_title: 'Kunststoff & Flexible Verpackungen',
    ind2_desc: 'Spritzgießmaschinen, Extruder, Flexodruck, Temperierung, Proportionalventile und Servoantriebe für Folien- und Verpackungswerke.',
    ind3_title: 'Druckindustrie & Kartonverarbeitung',
    ind3_desc: 'Deutsche Offsetdruckmaschinen, Schneidemaschinen, Elektronikplatinen, Registersensoren und Mechanik aktueller sowie älterer Baureihen.',
    ind4_title: 'Pharma- & Kosmetikindustrie',
    ind4_desc: 'Rückverfolgbare OEM-Originalteile für GMP-/INVIMA-zertifizierte Produktionslinien ohne unzulässige Nachbauten.',
    ind5_title: 'Holzindustrie & CNC-Metallbearbeitung',
    ind5_desc: 'Bearbeitungszentren, Spindeln, Servoverstärker, CNC-Baugruppen, Laserschneidanlagen und Sicherheitstechnik.',
    ind6_title: 'Chemie, Beschichtungen & Prozesstechnik',
    ind6_desc: 'Dosierpumpen, Vakuumsysteme, Prozessmesstechnik und Spezialventile für Chemie-, Farben- und Wasseraufbereitungsanlagen.',
    proc_kicker: 'OPERATIVER ABLAUF',
    proc_title: 'So funktioniert die Beschaffung',
    proc_subtitle: 'Ein direkter Prozess ohne unnötige Bürokratie – mit voller Transparenz von der Anfrage bis zur Luftfrachtankunft.',
    proc1_tag: 'RFQ EINGANG',
    proc1_title: 'Teilenummer oder Typenschild senden',
    proc1_desc: 'Übermitteln Sie uns die exakte Artikelnummer (oder ein gut lesbares Foto des Typenschilds), die benötigte Menge und die Dringlichkeit.',
    proc2_title: 'Prüfung im deutschen Netzwerk & Angebot',
    proc2_desc: 'Wir prüfen reale Lagerbestände in Deutschland (Neu OEM oder zertifiziert generalüberholt) und senden innerhalb von 48 Stunden ein verbindliches EUR-Angebot.',
    proc3_title: 'Luftfrachtversand mit Sendungsverfolgung',
    proc3_desc: 'Direkter Luftfrachtversand ab Deutschland mit steuerfreier Handelsrechnung (0% MwSt.) und AWB an Ihren Zollagenten in El Dorado oder Ihr Werk.',
    rfq_kicker: 'ANGEBOTSANFRAGE (RFQ)',
    rfq_title: 'Fordern Sie Ihr erstes Angebot in 48h an',
    rfq_subtitle: 'Unverbindlich. Testen Sie uns mit 1 oder 2 Teilenummern, die aktuell monatelange Lieferzeiten haben oder als abgekündigt gelten.',
    contact_role: 'Technischer Industrieeinkauf',
    contact_hours_label: 'Erreichbarkeit',
    contact_hours_val: 'Mo–Fr · Überlappende Betreuung CET (Deutschland) & COT (Kolumbien).',
    contact_whatsapp_btn: 'Per WhatsApp kontaktieren',
    form_header: 'TECHNISCHES ANFRAGEFORMULAR (RFQ)',
    form_name: 'Vollständiger Name *',
    form_role: 'Position / Abteilung *',
    role_opt1: 'Instandhaltung / Zuverlässigkeit',
    role_opt2: 'Technischer Einkauf / Import',
    role_opt3: 'Werksleitung / Betrieb',
    role_opt4: 'Sonstige',
    form_company: 'Unternehmen *',
    form_city: 'Stadt in Kolumbien *',
    form_email: 'Geschäftliche E-Mail *',
    form_phone: 'Telefon / WhatsApp *',
    form_parts_title: 'Angefragte Teilenummern *',
    form_add_part: 'Weitere Position hinzufügen',
    form_file_label: 'Foto vom Typenschild (Optional)',
    form_file_hint: 'Klicken, um JPG, PNG oder PDF auszuwählen',
    form_incoterm_label: 'Bevorzugter Incoterm',
    incoterm_help: 'Beratung zum Versand gewünscht',
    form_incoterm_note: 'Ihr Zollagent in Kolumbien verzollt direkt mit unserer Export-Handelsrechnung (0% deutsche MwSt.).',
    form_submit: 'RFQ-Anfrage erstellen (48h)',
    footer_rights: 'Unabhängige technische MRO-Beschaffung.',
    footer_legal: 'Impressum / Rechtliches',
    footer_privacy: 'Datenschutz',
    modal_title: 'RFQ-ZUSAMMENFASSUNG ERSTELLT',
    modal_intro: 'Ihre technische Anfrage ist bereit. Wählen Sie den gewünschten Kanal für eine Rückmeldung aus Deutschland innerhalb von 48 Stunden:',
    modal_copy: 'Text kopieren',
    modal_whatsapp: 'Per WhatsApp senden',
    modal_email: 'Per E-Mail senden',
    part_brand_ph: 'Marke (z.B. Siemens)',
    part_ref_ph: 'Teilenummer / Referenz *',
    part_qty_ph: 'Menge',
    part_urg_label: 'Dringlichkeit',
    part_remove_label: 'Position entfernen',
    urg_normal: 'Regulärer Bedarf',
    urg_urgent: 'Dringend / Stillstand',
    urg_legacy: 'Abgekündigt / Refurb. OK',
    brand_quote_cta: 'Marke anfragen →'
  }
};

// ---------- BRAND CATALOG DATA ----------
const BRAND_CATEGORIES = [
  { id: 'all', es: 'Todas las categorías', de: 'Alle Kategorien' },
  { id: 'automation', es: 'Automatización y Control', de: 'Automatisierung & Steuerung' },
  { id: 'motion', es: 'Movimiento, Neumática e Hidráulica', de: 'Antrieb, Pneumatik & Hydraulik' },
  { id: 'sensors', es: 'Sensores y Seguridad', de: 'Sensorik & Sicherheit' },
  { id: 'machinery', es: 'Maquinaria Alemana OEM', de: 'Deutscher Maschinenbau OEM' }
];

const BRANDS = [
  {
    name: 'Siemens',
    category: 'automation',
    tagEs: 'PLC · CNC · Drives',
    tagDe: 'SPS · CNC · Antriebe',
    descEs: 'Simatic S7-300/400/1200/1500, Sinamics, Simodrive, HMI Comfort y módulos Sinumerik nuevos o legados.',
    descDe: 'Simatic S7-300/400/1200/1500, Sinamics, Simodrive, HMI Panels und Sinumerik CNC-Baugruppen.'
  },
  {
    name: 'Beckhoff',
    category: 'automation',
    tagEs: 'EtherCAT · IPC · I/O',
    tagDe: 'EtherCAT · IPC · I/O',
    descEs: 'Terminales EtherCAT, PCs industriales embebidos, servodrives AX5000/AX8000 y tarjetas TwinCAT.',
    descDe: 'EtherCAT-Klemmen, Industrie-PCs, AX5000/AX8000 Servoverstärker und Steuerungsbaugruppen.'
  },
  {
    name: 'Bosch Rexroth',
    category: 'motion',
    tagEs: 'Hidráulica · Servo · Lineal',
    tagDe: 'Hydraulik · Servo · Linear',
    descEs: 'Válvulas proporcionales, bombas axiales, servodrives IndraDrive y guías lineales de precisión.',
    descDe: 'Proportionalventile, Axialkolbenpumpen, IndraDrive-Regler und Linearführungen.'
  },
  {
    name: 'Festo',
    category: 'motion',
    tagEs: 'Neumática · Islas de Válvulas',
    tagDe: 'Pneumatik · Ventilinseln',
    descEs: 'Terminales de válvulas CPX/MPA, actuadores especiales, posicionadores y unidades de mantenimiento.',
    descDe: 'CPX/MPA-Ventilinseln, Sonderzylinder, Stellungsregler und Druckluftaufbereitung.'
  },
  {
    name: 'SEW-Eurodrive',
    category: 'motion',
    tagEs: 'Motorreductores · Variadores',
    tagDe: 'Getriebemotoren · Umrichter',
    descEs: 'Variadores Movidrive, Movitrac, Movimot, frenos electromagnéticos, encoders y repuestos por serie.',
    descDe: 'Movidrive, Movitrac, Movimot, Bremsen, Geber und Ersatzteile nach Typenschild.'
  },
  {
    name: 'SICK',
    category: 'sensors',
    tagEs: 'Sensórica · Cortinas · Encoders',
    tagDe: 'Sensorik · Lichtgitter · Encoder',
    descEs: 'Sensores fotoeléctricos, lectores de código, encoders absolutos y escáneres láser de seguridad.',
    descDe: 'Lichtschranken, Codeleser, Absolutwertgeber und Sicherheits-Laserscanner.'
  },
  {
    name: 'Pilz & Euchner',
    category: 'sensors',
    tagEs: 'Seguridad de Máquinas',
    tagDe: 'Maschinensicherheit',
    descEs: 'Relés PNOZ, controladores PNOZmulti, bloqueos codificados RFID y botoneras de habilitación.',
    descDe: 'PNOZ-Sicherheitsrelais, PNOZmulti, RFID-Sicherheitsschalter und Zuhaltungen.'
  },
  {
    name: 'IFM & Turck',
    category: 'sensors',
    tagEs: 'IO-Link · Proceso · Buses',
    tagDe: 'IO-Link · Prozess · Feldbus',
    descEs: 'Sensores de presión, flujo y temperatura sanitarios, maestros IO-Link y conectividad industrial M12.',
    descDe: 'Druck-, Strömungs- und Temperatursensoren, IO-Link-Master und Feldbusmodule.'
  },
  {
    name: 'Phoenix Contact & Weidmüller',
    category: 'automation',
    tagEs: 'Fuentes · Relés · Redes',
    tagDe: 'Netzteile · Relais · Netzwerk',
    descEs: 'Fuentes Quint Power, switches gestionables, aisladores de señal y electrónica de tablero.',
    descDe: 'Quint-Stromversorgungen, Industrial Ethernet Switches, Trennverstärker und Relais.'
  },
  {
    name: 'Multivac & Krones',
    category: 'machinery',
    tagEs: 'Empaque y Embotellado',
    tagDe: 'Verpackung & Abfülltechnik',
    descEs: 'Sellado, vacío, cuchillas, válvulas higiénicas y módulos electrónicos para líneas de alimentos y bebidas.',
    descDe: 'Siegeltechnik, Vakuumkomponenten, Messer, Hygieneventile und Elektronikmodule.'
  },
  {
    name: 'Heidelberg & Polar',
    category: 'machinery',
    tagEs: 'Artes Gráficas y Corte',
    tagDe: 'Druck- & Schneidemaschinen',
    descEs: 'Tarjetas electrónicas, servomotores, pinzas, sensores y neumáticos para prensas y guillotinas.',
    descDe: 'Elektronikplatinen, Antriebe, Greifer und Sensorik für Offsetdruck und Schnellschneider.'
  },
  {
    name: 'Arburg, Homag & Trumpf',
    category: 'machinery',
    tagEs: 'Inyección · Madera · Láser CNC',
    tagDe: 'Spritzguss · Holz · Laser-CNC',
    descEs: 'Componentes OEM y subproveedores alemanes para inyectoras de plástico, centros CNC y corte láser.',
    descDe: 'OEM-Ersatzteile und deutsche Zulieferkomponenten für Spritzguss, Holz-CNC und Lasertechnik.'
  }
];

// ---------- LANGUAGE & UI RENDERING ----------
function setLanguage(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  document.documentElement.lang = lang;

  const dict = I18N[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  // Update language toggle buttons
  const pairs = [
    ['lang-es', 'lang-de', false],
    ['lang-es-mobile', 'lang-de-mobile', true]
  ];
  pairs.forEach(([esId, deId, isMobile]) => {
    const esBtn = document.getElementById(esId);
    const deBtn = document.getElementById(deId);
    if (!esBtn || !deBtn) return;
    const sizeCls = isMobile ? 'min-w-[36px] min-h-[36px] px-2 py-1' : 'px-2.5 py-1.5';
    if (lang === 'es') {
      esBtn.className = `${sizeCls} rounded font-semibold transition-all bg-navy-900 text-white`;
      deBtn.className = `${sizeCls} rounded font-semibold transition-all text-[#475569] hover:text-navy-900`;
      esBtn.setAttribute('aria-pressed', 'true');
      deBtn.setAttribute('aria-pressed', 'false');
    } else {
      deBtn.className = `${sizeCls} rounded font-semibold transition-all bg-navy-900 text-white`;
      esBtn.className = `${sizeCls} rounded font-semibold transition-all text-[#475569] hover:text-navy-900`;
      deBtn.setAttribute('aria-pressed', 'true');
      esBtn.setAttribute('aria-pressed', 'false');
    }
  });

  // Refresh dynamic sections
  renderBrandTabs();
  renderBrandsGrid();
  updatePartRowPlaceholders();
  if (!selectedFileName) {
    const fileLabel = document.getElementById('file-label-text');
    if (fileLabel) fileLabel.textContent = dict.form_file_hint;
  }
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const btn = document.getElementById('mobile-menu-btn');
  const openIcon = document.getElementById('menu-icon-open');
  const closeIcon = document.getElementById('menu-icon-close');
  if (!menu) return;
  const isHidden = menu.classList.toggle('hidden');
  if (btn) btn.setAttribute('aria-expanded', String(!isHidden));
  if (openIcon && closeIcon) {
    openIcon.classList.toggle('hidden', !isHidden);
    closeIcon.classList.toggle('hidden', isHidden);
  }
}

// ---------- BRAND CATALOG ----------
function renderBrandTabs() {
  const tabsContainer = document.getElementById('brand-tabs');
  if (!tabsContainer) return;

  tabsContainer.innerHTML = BRAND_CATEGORIES.map((cat) => {
    const isActive = cat.id === activeCategory;
    const label = currentLang === 'de' ? cat.de : cat.es;
    const classes = isActive
      ? 'min-h-[40px] px-3.5 py-2 rounded-md font-mono text-xs font-semibold bg-navy-900 text-white shadow-sm transition-all'
      : 'min-h-[40px] px-3.5 py-2 rounded-md font-mono text-xs font-medium bg-white text-[#475569] border border-[#D0D6DF] hover:border-navy-900/40 hover:text-navy-900 transition-all';
    return `<button type="button" onclick="selectBrandCategory('${cat.id}')" aria-pressed="${isActive}" class="${classes}">${label}</button>`;
  }).join('');
}

function selectBrandCategory(categoryId) {
  activeCategory = categoryId;
  renderBrandTabs();
  renderBrandsGrid();
  const count = categoryId === 'all' ? BRANDS.length : BRANDS.filter((b) => b.category === categoryId).length;
  const msg = currentLang === 'de'
    ? `${count} Marken in dieser Kategorie angezeigt.`
    : `Mostrando ${count} marcas en esta categoría.`;
  announceStatus(msg);
}

const BRAND_LANDINGS = {
  'Siemens': { es: '/marcas/siemens-automatizacion/', de: '/de/marken/siemens/' },
  'Bosch Rexroth': { es: '/marcas/bosch-rexroth/', de: '/de/marken/bosch-rexroth/' },
  'Festo': { es: '/marcas/festo-neumatica/', de: '/de/marken/festo/' },
  'SEW-Eurodrive': { es: '/marcas/sew-eurodrive/', de: '/de/marken/sew-eurodrive/' }
};

function renderBrandsGrid() {
  const grid = document.getElementById('brands-grid');
  if (!grid) return;

  const filtered = activeCategory === 'all'
    ? BRANDS
    : BRANDS.filter((b) => b.category === activeCategory);

  const ctaLabel = I18N[currentLang].brand_quote_cta;
  const pageLabel = currentLang === 'de' ? 'Fachseite &rarr;' : 'Ver guía técnica &rarr;';

  grid.innerHTML = filtered.map((b) => {
    const tag = currentLang === 'de' ? b.tagDe : b.tagEs;
    const desc = currentLang === 'de' ? b.descDe : b.descEs;
    const safeBrand = b.name.replace(/'/g, "\\'");
    const landing = BRAND_LANDINGS[b.name];
    const landingHref = landing ? (currentLang === 'de' ? landing.de : landing.es) : null;
    return `
      <div class="p-5 rounded-lg bg-white border border-[#D0D6DF] hover:border-navy-900/40 shadow-sm flex flex-col justify-between transition-all">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <h3 class="font-display text-base font-extrabold text-navy-900 tracking-tight">${landingHref ? `<a href="${landingHref}" class="hover:text-[#C44900] transition-colors">${b.name}</a>` : b.name}</h3>
            <span class="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-[#475569]">${tag}</span>
          </div>
          <p class="text-xs text-[#475569] leading-relaxed">${desc}</p>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center ${landingHref ? 'justify-between' : 'justify-end'} gap-2">
          ${landingHref ? `<a href="${landingHref}" class="font-mono text-xs font-semibold text-navy-900 hover:text-[#C44900] underline decoration-slate-300 underline-offset-2 transition-colors">${pageLabel}</a>` : ''}
          <button type="button" onclick="prefillBrandInRfq('${safeBrand}')" class="font-mono text-xs font-semibold text-[#C44900] hover:text-[#9A3800] transition-colors">
            ${ctaLabel}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function prefillBrandInRfq(brandName) {
  const firstBrandInput = document.querySelector('#parts-container .part-brand');
  if (firstBrandInput && !firstBrandInput.value.trim()) {
    firstBrandInput.value = brandName;
  } else {
    addPartRow(brandName);
  }
  const rfqSection = document.getElementById('rfq');
  if (rfqSection) {
    rfqSection.scrollIntoView({ behavior: 'smooth' });
  }
}

// ---------- DYNAMIC RFQ PART ROWS ----------
function addPartRow(prefillBrand = '') {
  partRowCount += 1;
  const rowId = `part-row-${partRowCount}`;
  const container = document.getElementById('parts-container');
  if (!container) return;

  const dict = I18N[currentLang];
  const row = document.createElement('div');
  row.id = rowId;
  row.className = 'part-row grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-md bg-[#F8FAFC] border border-[#D0D6DF] items-center';
  row.innerHTML = `
    <div class="sm:col-span-3">
      <input type="text" value="${prefillBrand}" placeholder="${dict.part_brand_ph}" aria-label="${dict.part_brand_ph}" class="part-brand w-full min-h-[40px] px-3 py-2 rounded border border-[#D0D6DF] bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF6600]/25 focus:border-[#C44900]" />
    </div>
    <div class="sm:col-span-4">
      <input type="text" required placeholder="${dict.part_ref_ph}" aria-label="${dict.part_ref_ph}" class="part-ref w-full min-h-[40px] px-3 py-2 rounded border border-[#D0D6DF] bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6600]/25 focus:border-[#C44900]" />
    </div>
    <div class="sm:col-span-2">
      <input type="number" min="1" value="1" required placeholder="${dict.part_qty_ph}" aria-label="${dict.part_qty_ph}" class="part-qty w-full min-h-[40px] px-3 py-2 rounded border border-[#D0D6DF] bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6600]/25 focus:border-[#C44900]" />
    </div>
    <div class="sm:col-span-2">
      <select aria-label="${dict.part_urg_label}" class="part-urgency w-full min-h-[40px] px-2.5 py-2 rounded border border-[#D0D6DF] bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6600]/25 focus:border-[#C44900]">
        <option value="Urgente / Parada" class="opt-urg">${dict.urg_urgent}</option>
        <option value="Reposición normal" class="opt-norm" selected>${dict.urg_normal}</option>
        <option value="Obsoleto / Refurb OK" class="opt-leg">${dict.urg_legacy}</option>
      </select>
    </div>
    <div class="sm:col-span-1 flex justify-end">
      <button type="button" onclick="removePartRow('${rowId}')" class="remove-part-btn min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded text-[#475569] hover:text-red-700 hover:bg-red-50 transition-colors" title="${dict.part_remove_label}" aria-label="${dict.part_remove_label}">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
  `;
  container.appendChild(row);
  refreshRemoveButtons();
}

function removePartRow(rowId) {
  const container = document.getElementById('parts-container');
  if (!container || container.querySelectorAll('.part-row').length <= 1) return;
  const row = document.getElementById(rowId);
  if (row) row.remove();
  refreshRemoveButtons();
}

function refreshRemoveButtons() {
  const rows = document.querySelectorAll('#parts-container .part-row');
  rows.forEach((row) => {
    const btn = row.querySelector('.remove-part-btn');
    if (btn) {
      btn.disabled = rows.length <= 1;
      btn.classList.toggle('opacity-30', rows.length <= 1);
      btn.classList.toggle('pointer-events-none', rows.length <= 1);
    }
  });
}

function updatePartRowPlaceholders() {
  const dict = I18N[currentLang];
  document.querySelectorAll('#parts-container .part-row').forEach((row) => {
    const brand = row.querySelector('.part-brand');
    const ref = row.querySelector('.part-ref');
    const qty = row.querySelector('.part-qty');
    const urg = row.querySelector('.part-urgency');
    const rem = row.querySelector('.remove-part-btn');
    const optUrg = row.querySelector('.opt-urg');
    const optNorm = row.querySelector('.opt-norm');
    const optLeg = row.querySelector('.opt-leg');
    if (brand) {
      brand.placeholder = dict.part_brand_ph;
      brand.setAttribute('aria-label', dict.part_brand_ph);
    }
    if (ref) {
      ref.placeholder = dict.part_ref_ph;
      ref.setAttribute('aria-label', dict.part_ref_ph);
    }
    if (qty) {
      qty.placeholder = dict.part_qty_ph;
      qty.setAttribute('aria-label', dict.part_qty_ph);
    }
    if (urg) urg.setAttribute('aria-label', dict.part_urg_label);
    if (rem) {
      rem.setAttribute('aria-label', dict.part_remove_label);
      rem.title = dict.part_remove_label;
    }
    if (optUrg) optUrg.textContent = dict.urg_urgent;
    if (optNorm) optNorm.textContent = dict.urg_normal;
    if (optLeg) optLeg.textContent = dict.urg_legacy;
  });
}

function handleFileSelect(event) {
  const file = event.target.files && event.target.files[0];
  const label = document.getElementById('file-label-text');
  if (file) {
    selectedFileName = file.name;
    if (label) label.textContent = `📎 ${file.name}`;
    announceStatus(currentLang === 'de' ? `Datei ausgewählt: ${file.name}` : `Archivo adjunto: ${file.name}`);
  } else {
    selectedFileName = '';
    if (label) label.textContent = I18N[currentLang].form_file_hint;
  }
}

// ---------- MODAL ACCESSIBILITY & FOCUS TRAP ----------
function openAccessibleModal(modalEl, initialFocusEl, triggerEl = null) {
  lastFocusedElement = triggerEl || document.activeElement;
  activeModalEl = modalEl;
  modalEl.classList.remove('hidden');
  modalEl.classList.add('flex');
  document.body.style.overflow = 'hidden';
  if (initialFocusEl) {
    setTimeout(() => initialFocusEl.focus(), 20);
  }
}

function closeAccessibleModal(modalEl) {
  if (!modalEl || modalEl.classList.contains('hidden')) return;
  modalEl.classList.add('hidden');
  modalEl.classList.remove('flex');
  document.body.style.overflow = '';
  activeModalEl = null;
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

function trapModalFocus(event) {
  if (!activeModalEl || event.key !== 'Tab') return;
  const focusable = activeModalEl.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])');
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey) {
    if (document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }
  } else if (document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

// ---------- WHATSAPP & RFQ SUBMISSION ----------
function openQuickWhatsApp() {
  const digits = WHATSAPP_NUMBER.replace(/\D/g, '');
  const msg = currentLang === 'de'
    ? 'Hallo Takt Supply, ich möchte eine technische Ersatzteilanfrage (RFQ) aus Kolumbien prüfen lassen.'
    : 'Hola Takt Supply, quiero consultar disponibilidad y cotización (48h) de un repuesto industrial desde Alemania.';
  window.open(`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
}

function handleRfqSubmit(event) {
  event.preventDefault();

  const name = document.getElementById('rfq-name').value.trim();
  const role = document.getElementById('rfq-role').value;
  const company = document.getElementById('rfq-company').value.trim();
  const city = document.getElementById('rfq-city').value.trim();
  const email = document.getElementById('rfq-email').value.trim();
  const phone = document.getElementById('rfq-phone').value.trim();
  const incoterm = document.getElementById('rfq-incoterm').value;

  const partLines = [];
  const itemsPayload = [];
  document.querySelectorAll('#parts-container .part-row').forEach((row, index) => {
    const brand = row.querySelector('.part-brand').value.trim() || 'N/E';
    const ref = row.querySelector('.part-ref').value.trim();
    const qty = row.querySelector('.part-qty').value.trim() || '1';
    const urgency = row.querySelector('.part-urgency').value;
    partLines.push(`${index + 1}. [${brand}] Ref: ${ref} | Cant: ${qty} | ${urgency}`);
    itemsPayload.push({ brand, part: ref, qty, urgency });
  });

  const rfqCode = `RFQ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;
  const attachmentLine = selectedFileName
    ? `Placa adjunta: ${selectedFileName} (adjuntar archivo en el mensaje)`
    : 'Placa adjunta: No';

  const summary = [
    `=== TAKT SUPPLY · ${rfqCode} ===`,
    `Empresa: ${company} (${city}, CO)`,
    `Contacto: ${name} · ${role}`,
    `Email: ${email}`,
    `Tel/WA: ${phone}`,
    `Incoterm: ${incoterm} (0% MwSt)`,
    `${attachmentLine}`,
    `----------------------------------------`,
    `REFERENCIAS SOLICITADAS:`,
    ...partLines
  ].join('\n');

  const summaryEl = document.getElementById('rfq-summary-text');
  if (summaryEl) summaryEl.textContent = summary;

  // Direct submission to Google Apps Script -> Google Sheet + Email alert (when configured)
  if (RFQ_ENDPOINT_URL) {
    const payload = {
      rfqCode,
      lang: currentLang,
      name,
      role,
      company,
      city,
      email,
      phone: phone && phone.startsWith('+') ? `'${phone}` : phone,
      incoterm,
      fileName: selectedFileName || '',
      items: itemsPayload,
      itemsSummary: partLines.join('\n'),
      notes: `Cargo: ${role}`
    };
    fetch(RFQ_ENDPOINT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(() => {
      announceStatus(
        currentLang === 'de'
          ? 'RFQ automatisch im Takt-Supply-System registriert.'
          : 'RFQ registrada automáticamente en el sistema de Takt Supply.'
      );
    }).catch(() => {
      // Fallback: WhatsApp & Email links in modal remain available
    });
  }

  const digits = WHATSAPP_NUMBER.replace(/\D/g, '');
  const waLink = document.getElementById('modal-whatsapp-link');
  if (waLink) {
    waLink.href = `https://wa.me/${digits}?text=${encodeURIComponent(summary)}`;
  }

  const mailtoLink = document.getElementById('modal-mailto-link');
  if (mailtoLink) {
    const subject = `${rfqCode} · Cotización Repuestos · ${company}`;
    mailtoLink.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
  }

  const modal = document.getElementById('rfq-modal');
  const closeBtn = document.getElementById('rfq-modal-close');
  if (modal) {
    openAccessibleModal(modal, closeBtn);
  }
}

function closeRfqModal() {
  closeAccessibleModal(document.getElementById('rfq-modal'));
}

function copyRfqSummary() {
  const summaryEl = document.getElementById('rfq-summary-text');
  const labelEl = document.getElementById('copy-rfq-label');
  if (!summaryEl) return;

  const textToCopy = summaryEl.textContent;
  const onCopied = () => {
    const confirmMsg = currentLang === 'de'
      ? 'RFQ-Zusammenfassung in die Zwischenablage kopiert.'
      : 'Resumen RFQ copiado al portapapeles.';
    announceStatus(confirmMsg);
    if (labelEl) {
      const original = I18N[currentLang].modal_copy;
      labelEl.textContent = currentLang === 'de' ? 'Kopiert ✓' : 'Copiado ✓';
      setTimeout(() => {
        labelEl.textContent = original;
      }, 2200);
    }
  };

  // Reliable copy helper compatible with sandboxed iFrames
  try {
    const tempTextarea = document.createElement('textarea');
    tempTextarea.value = textToCopy;
    tempTextarea.setAttribute('readonly', '');
    tempTextarea.style.position = 'fixed';
    tempTextarea.style.opacity = '0';
    document.body.appendChild(tempTextarea);
    tempTextarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(tempTextarea);
    if (copied) {
      onCopied();
      return;
    }
  } catch (err) {
    // Fallback to Clipboard API below
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textToCopy).then(onCopied).catch(() => { });
  }
}

// ---------- LEGAL / IMPRESSUM MODAL ----------
function openLegalModal(type, triggerEl = null) {
  const modal = document.getElementById('legal-modal');
  const closeBtn = document.getElementById('legal-modal-close');
  const title = document.getElementById('legal-modal-title');
  const body = document.getElementById('legal-modal-body');
  if (!modal || !title || !body) return;

  if (type === 'impressum') {
    title.textContent = currentLang === 'de' ? 'Impressum / Rechtliche Angaben' : 'Aviso Legal / Impressum';
    body.innerHTML = `
      <p class="font-semibold text-navy-900">Takt Supply — Industrial Sourcing &amp; MRO</p>
      <p><strong>Responsable / Verantwortlich:</strong> Sebastián Agudelo<br/>Operación base: Leipzig, Sachsen, Deutschland</p>
      <p><strong>Contacto / Kontakt:</strong><br/>E-Mail: <a href="mailto:${CONTACT_EMAIL}" class="text-[#C44900] underline">${CONTACT_EMAIL}</a><br/>Tel / WhatsApp: +49 174 1754020</p>
      <p class="text-xs text-[#475569] pt-2 border-t border-slate-100">
        Takt Supply actúa como proveedor independiente de abastecimiento técnico (MRO Sourcing) para exportación B2B. No somos distribuidores oficiales ni representantes exclusivos de los fabricantes citados; todas las marcas registradas pertenecen a sus respectivos titulares.
      </p>
    `;
  } else {
    title.textContent = currentLang === 'de' ? 'Datenschutzhinweis (DSGVO)' : 'Política de Privacidad (RGPD / Habeas Data)';
    body.innerHTML = `
      <p>Los datos corporativos y referencias técnicas suministrados mediante nuestro formulario RFQ, correo electrónico o WhatsApp se utilizan exclusivamente para tramitar cotizaciones B2B, verificar stock en Europa y coordinar despachos internacionales.</p>
      <p>No compartimos tus datos de contacto con terceros con fines publicitarios ni realizamos envíos de spam. Puedes solicitar en cualquier momento la actualización o eliminación de tus registros escribiendo a <a href="mailto:${CONTACT_EMAIL}" class="text-[#C44900] underline">${CONTACT_EMAIL}</a>.</p>
    `;
  }

  openAccessibleModal(modal, closeBtn, triggerEl);
}

function closeLegalModal() {
  closeAccessibleModal(document.getElementById('legal-modal'));
}

// ---------- INITIALIZATION ----------
document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  initCloudflareAnalytics();
  renderBrandTabs();
  renderBrandsGrid();
  addPartRow();

  // Close modals on backdrop click
  ['rfq-modal', 'legal-modal'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        if (e.target === el) {
          closeAccessibleModal(el);
        }
      });
    }
  });

  // Global Escape key & modal focus trap
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeRfqModal();
      closeLegalModal();
    }
    trapModalFocus(e);
  });
});
