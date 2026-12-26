#!/usr/bin/env node
/**
 * Takt Supply — Static Bilingual Landing Pages Generator (MKT-03 / P2-1..P2-6)
 * Genera 12 páginas HTML estáticas (6 ES + 6 DE) con UI pulida, sin elementos comprimidos,
 * hreflang recíprocos, JSON-LD (BreadcrumbList + Service + FAQPage) y 0 fugas DSGVO.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOMAIN = 'https://taktsupply.de';
const CF_TOKEN = 'dd2abfb912774a3a842180e6e3d1ea39';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const LANDINGS = [
  {
    id: 'P2-1',
    slugEs: '/repuestos-descatalogados/',
    slugDe: '/de/abgekuendigte-ersatzteile/',
    shortEs: 'Repuestos Descatalogados',
    shortDe: 'Abgekündigte Teile',
    es: {
      title: 'Repuestos Industriales Descatalogados desde Alemania | Takt Supply',
      description: 'Localizamos repuestos industriales descatalogados u obsoletos (End of Life) desde Leipzig, Alemania hacia Colombia: Siemens S5/S7-300, SEW, Rexroth, Festo y más. Respuesta en 48h.',
      breadcrumb: 'Repuestos Descatalogados',
      badge: 'OBSOLESCENCE SOURCING · LEIPZIG → COLOMBIA',
      h1: 'Repuestos industriales descatalogados desde Alemania, sin paradas forzadas de planta.',
      lead: 'Cuando el distribuidor oficial responde “referencia obsoleta / End of Life” y exige cambiar todo un tablero o línea, rastreamos stock técnico verificado en Alemania y Europa para mantener tu planta operando.',
      waText: 'Hola Takt Supply, necesito rastrear un repuesto industrial descatalogado desde Alemania.',
      mailSubject: 'Consulta Repuesto Descatalogado',
      specTitle: 'PROTOCOLO DE RASTREO EOL',
      specBadge: 'LEIPZIG HUB',
      specs: [
        ['Respuesta inicial verificada', '24 – 48h'],
        ['Condición documentada', 'NOS / Sucesor / Refurb'],
        ['Facturación B2B Export', 'EUR (0% MwSt)'],
        ['Despacho aéreo Colombia', 'EXW · FCA · CIP BOG']
      ],
      catEyebrow: 'COBERTURA TÉCNICA EN EUROPA',
      catHeading: 'Familias de repuestos obsoletos que rastreamos',
      categories: [
        ['01 · AUTOMATIZACIÓN & PLC LEGACY', 'PLCs, módulos I/O y paneles HMI descontinuados', 'CPUs, fuentes, módulos analógicos/digitales y pantallas operadoras que aún controlan líneas críticas: Siemens SIMATIC S5, S7-300, S7-400, OP/MP, Beckhoff, Pilz y Phoenix Contact.'],
        ['02 · ACCIONAMIENTOS & SERVOS', 'Variadores, servodrives y motorreductores antiguos', 'Servomotores, tarjetas de control, encoders y variadores de generaciones anteriores de SEW-Eurodrive, Bosch Rexroth Indramat, Lenze, Danfoss y Nord.'],
        ['03 · NEUMÁTICA & HIDRÁULICA', 'Válvulas proporcionales, islas y actuadores', 'Referencias fuera de catálogo o con plazos de fábrica superiores a 12 semanas en Bosch Rexroth, Festo, Bürkert, Parker y Aventics.'],
        ['04 · SENSORIAL & OEM ALEMANA', 'Sensores, instrumentación y partes específicas OEM', 'Barreras fotoeléctricas, caudalímetros, transmisores y componentes de maquinaria alemana: Sick, Endress+Hauser, IFM, Pepperl+Fuchs, Krones y Multivac.']
      ],
      optEyebrow: 'TRANSPARENCIA TÉCNICA',
      optHeading: '3 rutas verificadas para resolver un repuesto descatalogado',
      options: [
        ['OPCIÓN 1 · NOS', 'dark', 'Stock Nuevo Antiguo (New Old Stock)', 'Unidades nuevas, sin uso, en caja original localizadas en inventarios de distribuidores especializados en Alemania, Países Bajos, Austria o Italia.'],
        ['OPCIÓN 2 · EQUIVALENTE', 'orange', 'Sucesor técnico verificado', 'Si la referencia ya no existe en stock, documentamos el reemplazo oficial del fabricante o alternativa compatible con ficha técnica para validación de ingeniería.'],
        ['OPCIÓN 3 · REFURBISHED', 'light', 'Reacondicionado probado (bajo aprobación)', 'Solo cuando tu planta lo autoriza: unidades reacondicionadas por laboratorios europeos con prueba funcional y garantía documentada para salir de una parada crítica.']
      ],
      serviceName: 'Abastecimiento de Repuestos Industriales Descatalogados y Obsoletos',
      serviceType: 'Industrial Obsolescence MRO Sourcing',
      serviceDesc: 'Localización en Alemania y Europa de repuestos industriales descatalogados (End of Life), stock nuevo antiguo (NOS), reemplazos compatibles y exportación B2B a Colombia.',
      faqHeading: 'Dudas comunes sobre repuestos obsoletos desde Alemania',
      faqs: [
        ['¿Cómo verifican que un repuesto descatalogado realmente existe antes de comprar?', 'Validamos directamente con distribuidores independientes y almacenes técnicos en Alemania y Europa número de parte exacto, estado físico (nuevo en caja original o reacondicionado), fotos de placa cuando se requiere y plazo real de despacho antes de emitir oferta formal.'],
        ['¿Qué ocurre si el número de parte ya no existe en ningún stock europeo?', 'Cuando una referencia está completamente agotada, nuestro equipo en Leipzig busca el sucesor oficial del fabricante o una alternativa técnica equivalente con hoja de datos para que tu ingeniería de planta apruebe el reemplazo sin improvisar.'],
        ['¿Facturan en euros sin IVA alemán hacia Colombia?', 'Sí. Para exportaciones B2B comprobables desde Alemania hacia empresas en Colombia emitimos factura comercial en EUR exenta de IVA alemán (0% MwSt por exportación), con opciones Incoterms EXW Alemania, FCA Aeropuerto DE o CIP Aeropuerto El Dorado (BOG).'],
        ['¿Cuánto tarda la primera respuesta para un repuesto obsoleto?', 'Entregamos un reporte inicial de disponibilidad, condición del equipo y cotización estimada en un plazo objetivo de 24 a 48 horas hábiles tras recibir el número de parte o foto de la placa.']
      ],
      ctaEyebrow: 'VALIDA DISPONIBILIDAD SIN COMPROMISO',
      ctaHeading: '¿Tienes una referencia descatalogada o una máquina parada?',
      ctaText: 'Envíanos el número de parte, marca y cantidad (o la foto de la placa técnica) y validamos stock real en Alemania en menos de 48 horas.'
    },
    de: {
      title: 'Abgekündigte Industrieersatzteile beschaffen | Takt Supply Leipzig',
      description: 'Technisches Obsoleszenz-Sourcing aus Leipzig für abgekündigte Industrieersatzteile (End of Life) mit B2B-Export nach Kolumbien: Siemens S5/S7-300, SEW, Rexroth, Festo u. v. m.',
      breadcrumb: 'Abgekündigte Ersatzteile',
      badge: 'OBSOLESZENZ-SOURCING · LEIPZIG → KOLUMBIEN',
      h1: 'Abgekündigte Industrieersatzteile zuverlässig aus Deutschland beschaffen.',
      lead: 'Wenn der offizielle Vertriebskanal „End of Life / abgekündigt“ meldet und kostspielige Anlagenumbauten drohen, recherchieren wir verifizierte Bestände in Deutschland und Europa für einen sicheren Weiterbetrieb.',
      waText: 'Hallo Takt Supply, wir suchen ein abgekündigtes Industrieersatzteil.',
      mailSubject: 'Anfrage Abgekündigtes Ersatzteil',
      specTitle: 'EOL-BESCHAFFUNGSPROFIL',
      specBadge: 'STANDORT LEIPZIG',
      specs: [
        ['Geprüfte Erstrückmeldung', '24 – 48 Std.'],
        ['Dokumentierter Zustand', 'NOS / Nachfolger / Refurb'],
        ['B2B-Exportfakturierung', 'EUR (0% MwSt)'],
        ['Lieferbedingungen', 'EXW · FCA · CIP BOG']
      ],
      catEyebrow: 'EUROPÄISCHES BESCHAFFUNGSNETZ',
      catHeading: 'Abgekündigte Bauteilgruppen in unserem Fokus',
      categories: [
        ['01 · AUTOMATISIERUNG & LEGACY-SPS', 'SPS-Baugruppen, I/O-Module und Bediengeräte', 'CPUs, Stromversorgungen, Analog-/Digitalmodule und HMI-Panels für Bestandsanlagen: Siemens SIMATIC S5, S7-300, S7-400, OP/MP, Beckhoff, Pilz und Phoenix Contact.'],
        ['02 · ANTRIEBSTECHNIK & SERVOS', 'Frequenzumrichter, Servoregler und Getriebemotoren', 'Ältere Antriebsgenerationen, Leistungsteile, Geber und Steuerkarten von SEW-Eurodrive, Bosch Rexroth Indramat, Lenze, Danfoss und Nord.'],
        ['03 · PNEUMATIK & HYDRAULIK', 'Proportionalventile, Ventilinseln und Zylinder', 'Ausgelaufene Baureihen oder Langläufer mit Werkszeiten über 12 Wochen von Bosch Rexroth, Festo, Bürkert, Parker und Aventics.'],
        ['04 · SENSORIK & MASCHINENBAU', 'Industriesensoren, Prozessmesstechnik & OEM-Teile', 'Lichtschranken, Durchflussmesser, Messumformer und spezifische Komponenten deutscher Verpackungs- und Prozessmaschinen: Sick, Endress+Hauser, IFM, Krones und Multivac.']
      ],
      optEyebrow: 'TECHNISCHE TRANSPARENZ',
      optHeading: '3 geprüfte Wege bei abgekündigten Komponenten',
      options: [
        ['OPTION 1 · NOS', 'dark', 'Original-Neuware aus Lagerbestand', 'Unbenutzte Originalware (New Old Stock) aus Beständen unabhängiger Fachhändler in Deutschland, den Niederlanden, Österreich oder Italien.'],
        ['OPTION 2 · NACHFOLGER', 'orange', 'Verifiziertes Nachfolgeprodukt', 'Bei restlos vergriffenen Teilen dokumentieren wir das offizielle Nachfolgemodell oder eine technisch gleichwertige Alternative inklusive Datenblatt zur Freigabe.'],
        ['OPTION 3 · REFURBISHED', 'light', 'Funktionsgeprüfte Generalüberholung', 'Ausschließlich nach Kundenfreigabe: fachgerecht überholte und funktionsgeprüfte Baugruppen europäischer Spezialbetriebe zur raschen Behebung von Stillständen.']
      ],
      serviceName: 'Beschaffung abgekündigter Industrieersatzteile (Obsoleszenz-Sourcing)',
      serviceType: 'Industrial Obsolescence MRO Procurement',
      serviceDesc: 'Technische Beschaffung von abgekündigten Industrieersatzteilen (End of Life), New Old Stock (NOS) und kompatiblen Nachfolgeprodukten aus Deutschland für den B2B-Export nach Kolumbien.',
      faqHeading: 'FAQ zur Beschaffung abgekündigter Ersatzteile',
      faqs: [
        ['Wie prüft Takt Supply die tatsächliche Verfügbarkeit abgekündigter Teile?', 'Wir verifizieren Teilenummer, Zustand (Neuware / NOS oder generalüberholt), auf Wunsch Typenschild-Fotos sowie reale Lieferzeiten direkt bei spezialisierten Fachhändlern in Deutschland und Europa.'],
        ['Was passiert, wenn eine Teilenummer europaweit vergriffen ist?', 'Ist ein Artikel nicht mehr als Lagerbestand verfügbar, ermitteln wir das offizielle Nachfolgeprodukt des Herstellers oder eine technisch gleichwertige Alternative inklusive Datenblatt.'],
        ['Erfolgt die Rechnungsstellung als steuerfreie Ausfuhrlieferung?', 'Ja. Für dokumentierte B2B-Ausfuhrlieferungen aus Deutschland nach Kolumbien stellen wir Handelsrechnungen in EUR ohne deutsche Umsatzsteuer (0% MwSt) aus — wahlweise EXW, FCA oder CIP BOG.'],
        ['Wie schnell erhalten wir eine erste Rückmeldung?', 'Nach Eingang der Teilenummer oder eines Typenschild-Fotos liefern wir innerhalb von 24 bis 48 Werkstunden eine fundierte Rückmeldung zu Bestand, Zustand und Preisrahmen.']
      ],
      ctaEyebrow: 'UNVERBINDLICHE BESTANDSPRÜFUNG',
      ctaHeading: 'Suchen Sie ein abgekündigtes Ersatzteil oder einen Exportpartner?',
      ctaText: 'Senden Sie uns Hersteller, Teilenummer und Stückzahl — wir prüfen reale Bestände in Deutschland und melden uns innerhalb von 48 Stunden.'
    }
  },
  {
    id: 'P2-2',
    slugEs: '/marcas/siemens-automatizacion/',
    slugDe: '/de/marken/siemens/',
    shortEs: 'Siemens Automatización',
    shortDe: 'Siemens Automatisierung',
    es: {
      title: 'Comprar Repuestos Siemens desde Alemania a Colombia | Takt Supply',
      description: 'Abastecimiento B2B de repuestos Siemens desde Leipzig hacia Colombia: SIMATIC S7-300, S7-400, S7-1500, SINAMICS, HMI, SITOP y SIRIUS. Stock verificado y respuesta en 48h.',
      breadcrumb: 'Marcas / Siemens Automatización',
      badge: 'ABASTECIMIENTO INDEPENDIENTE · SIEMENS AUTOMATIZACIÓN',
      h1: 'Repuestos Siemens de automatización desde Alemania hacia Colombia en tiempos reales.',
      lead: 'Cuando los plazos locales para módulos SIMATIC, variadores SINAMICS o paneles HMI superan las 8 a 16 semanas, rastreamos disponibilidad real en distribuidores técnicos alemanes y europeos desde Leipzig.',
      waText: 'Hola Takt Supply, necesito cotizar repuestos Siemens desde Alemania.',
      mailSubject: 'Cotización Repuestos Siemens (6ES7 / 6SL / 6AV)',
      specTitle: 'ALCANCE TÉCNICO SIEMENS',
      specBadge: 'MRO INDEPENDIENTE',
      specs: [
        ['Series habituales', '6ES7 · 6SL · 6AV · 6EP'],
        ['Respuesta inicial', '24 – 48h hábiles'],
        ['Facturación Export', 'EUR (0% MwSt)'],
        ['Aclaración de marca', 'Sourcing independiente']
      ],
      catEyebrow: 'REFERENCIAS DE ALTA DEMANDA',
      catHeading: 'Líneas Siemens que localizamos en Alemania y Europa',
      categories: [
        ['01 · SIMATIC PLC (6ES7 / 6ES5)', 'CPUs, módulos de señal y comunicación', 'CPUs y módulos ET200M, ET200SP, S7-1200, S7-1500, así como referencias críticas de legado S7-300, S7-400 y SIMATIC S5 difíciles de conseguir en Colombia.'],
        ['02 · SINAMICS & MICROMASTER (6SL / 6SE)', 'Variadores de frecuencia y módulos de potencia', 'Unidades de control CU, Power Modules PM240/PM340, SINAMICS G120/S120 y reemplazos para familias anteriores MICROMASTER y SIMODRIVE.'],
        ['03 · SIMATIC HMI (6AV)', 'Pantallas operadoras y Panel PCs', 'Basic Panels, Comfort Panels (KTP/TP), paneles táctiles IPC y reemplazos verificados para series OP y MP descontinuadas.'],
        ['04 · SITOP & SIRIUS (6EP / 3RT / 3RV)', 'Fuentes industriales, contactores y protección', 'Fuentes conmutadas SITOP de 24V DC, guardamotores, relés de seguridad y arrancadores suaves con disponibilidad rápida en almacenes alemanes.']
      ],
      optEyebrow: 'POR QUÉ COMPRAR EN ORIGEN',
      optHeading: 'Ventajas de rastrear referencias Siemens directamente en Alemania',
      options: [
        ['01 · STOCK REAL', 'dark', 'Acceso directo al mercado secundario y distribuidores DE', 'Alemania concentra el mayor inventario europeo de referencias 6ES7, 6SL y 6AV — tanto activas de entrega larga como series descontinuadas.'],
        ['02 · VALIDACIÓN', 'orange', 'Verificación exacta de número MLFB antes de pagar', 'Confirmamos número de parte completo (MLFB), versión de firmware/revisión cuando aplica y estado sellado antes de emitir orden formal.'],
        ['03 · LOGÍSTICA B2B', 'light', 'Facturación en EUR sin IVA y despacho aéreo', 'Consolidamos varias referencias en un solo despacho aéreo desde Alemania (EXW, FCA o CIP El Dorado BOG) reduciendo costos de flete y tiempos de parada.']
      ],
      serviceName: 'Abastecimiento Técnico de Repuestos Siemens desde Alemania',
      serviceType: 'Siemens Industrial Automation MRO Sourcing',
      serviceDesc: 'Sourcing independiente en Alemania y Europa de módulos SIMATIC, variadores SINAMICS, paneles HMI y fuentes SITOP para plantas industriales en Colombia.',
      faqHeading: 'Preguntas frecuentes sobre compras técnicas de repuestos Siemens',
      faqs: [
        ['¿Takt Supply es distribuidor oficial de Siemens?', 'No. Takt Supply es una oficina independiente de abastecimiento técnico (MRO Sourcing) en Leipzig. Todas las marcas mencionadas pertenecen a sus titulares y se citan únicamente para identificación técnica de repuestos solicitados por clientes B2B.'],
        ['¿Qué dato necesitan para cotizar un módulo Siemens?', 'Con el número de referencia MLFB exacto (por ejemplo 6ES7315-2EH14-0AB0 o 6SL3210-...) y la cantidad podemos iniciar el rastreo inmediato; si el código está borroso, envíanos una foto nítida de la placa.'],
        ['¿Pueden conseguir módulos SIMATIC S7-300 o S7-400 ya descontinuados?', 'Sí. Contamos con red de proveedores especializados en Alemania y Europa para stock nuevo sellado (NOS) o unidades probadas bajo aprobación previa de tu planta.'],
        ['¿Cómo se coordina el envío a Bogotá, Medellín, Cali o Barranquilla?', 'Ofrecemos entrega EXW Alemania (para tu agente de carga), FCA aeropuerto alemán o despacho aéreo directo CIP Aeropuerto El Dorado (Bogotá) con factura comercial en EUR sin IVA alemán.']
      ],
      ctaEyebrow: 'COTIZACIÓN TÉCNICA EN 48H',
      ctaHeading: '¿Buscas una referencia Siemens con entrega larga o agotada en Colombia?',
      ctaText: 'Envíanos tu lista de números MLFB y validamos stock real y tiempo de despacho desde Alemania.'
    },
    de: {
      title: 'Siemens Automatisierung Ersatzteile Beschaffung | Takt Supply Leipzig',
      description: 'Unabhängiges B2B-Sourcing aus Leipzig für Siemens Automatisierungstechnik mit Export nach Kolumbien: SIMATIC S7-300/400/1500, SINAMICS, HMI, SITOP und SIRIUS.',
      breadcrumb: 'Marken / Siemens Automatisierung',
      badge: 'UNABHÄNGIGES MRO-SOURCING · SIEMENS AUTOMATISIERUNG',
      h1: 'Siemens-Ersatzteile für Automatisierungstechnik schnell aus Deutschland beschaffen.',
      lead: 'Bei langen Werkszeiten oder abgekündigten SIMATIC-, SINAMICS- und HMI-Baugruppen unterstützen wir Industriekunden in Kolumbien direkt ab Leipzig mit geprüfter Verfügbarkeit aus Deutschland und Europa.',
      waText: 'Hallo Takt Supply, wir benötigen ein Angebot für Siemens-Ersatzteile.',
      mailSubject: 'Anfrage Siemens Ersatzteile (MLFB)',
      specTitle: 'BESCHAFFUNGSFOKUS SIEMENS',
      specBadge: 'UNABHÄNGIGES MRO',
      specs: [
        ['Typische Baureihen', '6ES7 · 6SL · 6AV · 6EP'],
        ['Erstrückmeldung', '24 – 48 Werkstunden'],
        ['Exportfakturierung', 'EUR (0% MwSt)'],
        ['Markenhinweis', 'Unabhängiges Sourcing']
      ],
      catEyebrow: 'GEFRAGTE PRODUKTFAMILIEN',
      catHeading: 'Siemens-Baugruppen in unserem Beschaffungsfokus',
      categories: [
        ['01 · SIMATIC SPS (6ES7 / 6ES5)', 'CPUs, Signal- und Kommunikationsbaugruppen', 'ET200M, ET200SP, S7-1200, S7-1500 sowie kritische Bestandsbaugruppen der Reihen S7-300, S7-400 und SIMATIC S5.'],
        ['02 · SINAMICS & MICROMASTER (6SL / 6SE)', 'Frequenzumrichter und Leistungsteile', 'Control Units CU, Power Modules PM240/PM340, SINAMICS G120/S120 sowie Ersatz für ältere MICROMASTER- und SIMODRIVE-Generationen.'],
        ['03 · SIMATIC HMI (6AV)', 'Bediengeräte und Industrie-Panels', 'Basic Panels, Comfort Panels (KTP/TP), Industrie-PCs sowie geprüfte Lösungen für ausgelaufene OP- und MP-Panels.'],
        ['04 · SITOP & SIRIUS (6EP / 3RT / 3RV)', 'Stromversorgungen, Schütze und Schalttechnik', '24V-DC-Netzgeräte, Motorschutzschalter, Sicherheitsrelais und Sanftstarter mit rascher Verfügbarkeit im deutschen Markt.']
      ],
      optEyebrow: 'DIREKT AM HERKUNFTSMARKT',
      optHeading: 'Vorteile der technischen Beschaffung direkt in Deutschland',
      options: [
        ['01 · MARKTZUGANG', 'dark', 'Direkter Zugriff auf deutsche Fachlager', 'Deutschland bietet die höchste Bestandsdichte für 6ES7-, 6SL- und 6AV-Komponenten — sowohl bei Langläufern als auch bei abgekündigten Serien.'],
        ['02 · MLFB-PRÜFUNG', 'orange', 'Exakte Prüfung der Bestellnummer vor Bestellung', 'Wir verifizieren vollständige MLFB-Nummern, Zustand und Lieferfrist vor Angebotsfreigabe.'],
        ['03 · EXPORTABWICKLUNG', 'light', 'Konsolidierung und steuerfreie Ausfuhr', 'Bündelung mehrerer Positionen in einer Luftfrachtsendung (EXW, FCA oder CIP BOG) mit sauberer Exportdokumentation in EUR.']
      ],
      serviceName: 'Unabhängige Beschaffung von Siemens-Automatisierungsersatzteilen',
      serviceType: 'Siemens Industrial Automation MRO Sourcing',
      serviceDesc: 'Unabhängige Beschaffung von SIMATIC-, SINAMICS-, HMI- und SITOP-Komponenten in Deutschland für den B2B-Export nach Kolumbien.',
      faqHeading: 'Häufige Fragen zur Beschaffung von Siemens-Komponenten',
      faqs: [
        ['Ist Takt Supply ein autorisierter Siemens-Vertragshändler?', 'Nein. Takt Supply agiert als unabhängiges technisches Beschaffungsbüro (MRO Sourcing) in Leipzig. Alle Markenrechte verbleiben bei den jeweiligen Inhabern.'],
        ['Welche Angaben werden für eine Anfrage benötigt?', 'Die vollständige MLFB-Bestellnummer (z. B. 6ES7315-2EH14-0AB0) und Stückzahl genügen; alternativ hilft ein scharfes Foto des Typenschilds.'],
        ['Sind auch abgekündigte S7-300- oder S7-400-Baugruppen verfügbar?', 'Ja, über spezialisierte europäische Fachhändler beschaffen wir Neuware aus Lagerbestand (NOS) oder nach Kundenfreigabe funktionsgeprüfte Baugruppen.'],
        ['Wie erfolgt der Versand nach Kolumbien?', 'Wahlweise EXW Deutschland zur Abholung durch Ihren Spediteur, FCA deutscher Flughafen oder CIP Flughafen El Dorado (Bogotá).']
      ],
      ctaEyebrow: 'ANGEBOT IN 48 STUNDEN',
      ctaHeading: 'Benötigen Sie kurzfristig Siemens-Baugruppen für den Export?',
      ctaText: 'Senden Sie uns Ihre MLFB-Liste — wir prüfen reale Bestände in Deutschland innerhalb von 48 Werkstunden.'
    }
  },
  {
    id: 'P2-3',
    slugEs: '/marcas/festo-neumatica/',
    slugDe: '/de/marken/festo/',
    shortEs: 'Festo Neumática',
    shortDe: 'Festo Pneumatik',
    es: {
      title: 'Repuestos Festo y Bürkert desde Alemania a Colombia | Takt Supply',
      description: 'Compra técnica B2B de neumática y control de fluidos Festo y Bürkert desde Leipzig hacia Colombia: islas de válvulas, cilindros, electroválvulas y FRL. Respuesta en 48h.',
      breadcrumb: 'Marcas / Festo Neumática',
      badge: 'NEUMÁTICA & CONTROL DE FLUIDOS · FESTO & BÜRKERT',
      h1: 'Repuestos Festo y control de fluidos desde Alemania con entrega ágil a Colombia.',
      lead: 'Localizamos islas de válvulas, cilindros especiales, electroválvulas y unidades de mantenimiento Festo y Bürkert directamente en Alemania cuando el canal local no tiene inventario o da meses de espera.',
      waText: 'Hola Takt Supply, necesito cotizar repuestos de neumática Festo o Bürkert desde Alemania.',
      mailSubject: 'Cotización Repuestos Festo / Bürkert',
      specTitle: 'PERFIL NEUMÁTICA & FLUIDOS',
      specBadge: 'ALEMANIA → CO',
      specs: [
        ['Marcas foco', 'Festo · Bürkert · Aventics'],
        ['Identificación', 'Part No. (código 5–7 dígitos)'],
        ['Respuesta inicial', '24 – 48h hábiles'],
        ['Facturación Export', 'EUR (0% MwSt)']
      ],
      catEyebrow: 'COMPONENTES DE ALTA ROTACIÓN Y ESPECIALES',
      catHeading: 'Líneas de neumática y fluidos que rastreamos en origen',
      categories: [
        ['01 · ISLAS DE VÁLVULAS & ELECTROVÁLVULAS', 'Terminales CPX, MPA, VTUG, VUVG y MFH', 'Bloques configurables, subbases, bobinas y válvulas individuales Festo para líneas de empaque, embotellado y ensamble automatizado.'],
        ['02 · ACTUADORES & CILINDROS', 'Cilindros ISO, compactos y guiados', 'Series DSBC, ADN, DFM, DGSL y actuadores eléctricos EPCO/EGC, incluyendo carreras especiales o referencias descatalogadas.'],
        ['03 · PREPARACIÓN DE AIRE & SENSORES', 'Unidades FRL serie MS, reguladores y presostatos', 'Filtros, reguladores proporcionales VPPM, sensores de proximidad SMT/SME y caudalímetros SFAM disponibles en stock europeo.'],
        ['04 · CONTROL DE FLUIDOS BÜRKERT', 'Electroválvulas de proceso y válvulas de asiento inclinado', 'Válvulas Bürkert para vapor, agua, dosificación alimentaria y farmacéutica (series 2000, 6213, 6281 y posicionadores SideControl).']
      ],
      optEyebrow: 'VENTAJA OPERATIVA',
      optHeading: 'Cómo aceleramos tus compras de neumática desde Leipzig',
      options: [
        ['01 · CÓDIGO EXACTO', 'dark', 'Validación por Part Number y Type Code', 'Confirmamos tanto el número de parte numérico como la designación técnica (Type Code) para evitar errores de voltaje de bobina o rosca (G vs. NPT).'],
        ['02 · CONSOLIDACIÓN', 'orange', 'Agrupamos Festo + Bürkert + sensores en un envío', 'Reunimos múltiples ítems pequeños de varios fabricantes en Leipzig para enviarte una sola caja aérea a Colombia, evitando fletes mínimos repetidos.'],
        ['03 · URGENCIA', 'light', 'Alternativa real frente a plazos de 8–16 semanas', 'Buscamos stock físico inmediato en distribuidores alemanes para referencias especiales o configuradas de fábrica.']
      ],
      serviceName: 'Abastecimiento de Repuestos Neumáticos Festo y Bürkert desde Alemania',
      serviceType: 'Industrial Pneumatics & Fluid Control MRO Sourcing',
      serviceDesc: 'Localización y exportación B2B desde Alemania hacia Colombia de válvulas, cilindros, unidades FRL Festo y electroválvulas Bürkert.',
      faqHeading: 'Preguntas frecuentes sobre abastecimiento de Festo y Bürkert',
      faqs: [
        ['¿Qué código debo enviar para cotizar un repuesto Festo?', 'El número de parte numérico de Festo (por ejemplo 19758 o 543210) y, si lo tienes, el código de tipo (ej. MFH-5-1/4). Con eso validamos compatibilidad al 100%.'],
        ['¿Pueden consolidar repuestos Festo junto con otras marcas alemanas?', 'Sí. Es una de las mayores ventajas de nuestra oficina en Leipzig: consolidamos Festo, Bürkert, Siemens, Sick o IFM en un solo despacho aéreo hacia Colombia.'],
        ['¿Takt Supply es distribuidor autorizado de Festo o Bürkert?', 'No. Operamos como proveedor independiente de abastecimiento técnico MRO en Alemania. Todas las marcas pertenecen a sus titulares.'],
        ['¿Manejan repuestos para válvulas de proceso en acero inoxidable?', 'Sí, rastreamos válvulas y kits de sellos Bürkert y componentes resistentes a lavado (washdown) para plantas de alimentos, bebidas y farma.']
      ],
      ctaEyebrow: 'CONSOLIDACIÓN AÉREA DESDE LEIPZIG',
      ctaHeading: '¿Necesitas válvulas o cilindros Festo / Bürkert sin esperar meses?',
      ctaText: 'Compártenos tu lista de códigos y cantidades; verificamos stock en Alemania en 48 horas.'
    },
    de: {
      title: 'Festo & Bürkert Pneumatik Ersatzteile Export | Takt Supply Leipzig',
      description: 'Unabhängiges B2B-Sourcing aus Leipzig für Festo Pneumatik und Bürkert Fluidtechnik mit Export nach Kolumbien: Ventilinseln, Zylinder, Magnetventile und FRL.',
      breadcrumb: 'Marken / Festo Pneumatik',
      badge: 'PNEUMATIK & FLUIDTECHNIK · FESTO & BÜRKERT',
      h1: 'Festo-Pneumatik und Bürkert-Fluidtechnik schnell aus Deutschland beschaffen.',
      lead: 'Wir beschaffen Ventilinseln, Sonderzylinder, Magnetventile und Wartungseinheiten von Festo und Bürkert direkt in Deutschland und konsolidieren den B2B-Export nach Kolumbien.',
      waText: 'Hallo Takt Supply, wir suchen Ersatzteile von Festo oder Bürkert.',
      mailSubject: 'Anfrage Festo / Bürkert Ersatzteile',
      specTitle: 'FOKUS PNEUMATIK & FLUIDIK',
      specBadge: 'LEIPZIG → KOLUMBIEN',
      specs: [
        ['Kernmarken', 'Festo · Bürkert · Aventics'],
        ['Identifikation', 'Teilenummer & Typencode'],
        ['Erstrückmeldung', '24 – 48 Werkstunden'],
        ['Exportfakturierung', 'EUR (0% MwSt)']
      ],
      catEyebrow: 'TECHNISCHES SPEKTRUM',
      catHeading: 'Pneumatik- und Fluidik-Komponenten im Fokus',
      categories: [
        ['01 · VENTILINSELN & MAGNETVENTILE', 'CPX, MPA, VTUG, VUVG und MFH', 'Konfigurierbare Ventilterminals, Anschlussplatten, Spulen und Einzelventile für Verpackungs-, Abfüll- und Montagelinien.'],
        ['02 · ANTRIEBE & ZYLINDER', 'ISO-Zylinder, Kompakt- und Führungszylinder', 'Baureihen DSBC, ADN, DFM, DGSL sowie elektrische Antriebe EPCO/EGC inklusive Sonderhübe und Auslaufserien.'],
        ['03 · DRUCKLUFTAUFBEREITUNG & SENSORIK', 'MS-Wartungseinheiten, Proportionalregler & Sensoren', 'Filterregler, VPPM-Druckregelventile, Näherungsschalter SMT/SME und Durchflusssensoren SFAM aus europäischem Bestand.'],
        ['04 · BÜRKERT FLUIDTECHNIK', 'Prozessventile und Schrägsitzventile', 'Magnet- und Prozessventile für Dampf, Wasser, Lebensmittel- und Pharmaprozesse (Baureihen 2000, 6213, 6281, SideControl).']
      ],
      optEyebrow: 'OPERATIVER VORTEIL',
      optHeading: 'Effiziente Beschaffung und Exportkonsolidierung ab Leipzig',
      options: [
        ['01 · PRÄZISE PRÜFUNG', 'dark', 'Abgleich nach Teilenummer & Typencode', 'Wir prüfen Teilenummer, Spulenspannung und Gewindeart (G/NPT) vor Bestellung, um Fehlbestellungen im Export auszuschließen.'],
        ['02 · KONSOLIDIERUNG', 'orange', 'Bündelung mehrerer Hersteller in einer Sendung', 'Wir fassen Kleinteile von Festo, Bürkert, Sick und Siemens in Leipzig zu einer konsolidierten Luftfrachtsendung zusammen.'],
        ['03 · VERFÜGBARKEIT', 'light', 'Kurze Reaktionszeit bei Engpässen', 'Gezielte Bestandssuche bei unabhängigen Fachhändlern in Deutschland für kritische Instandhaltungsbedarfe.']
      ],
      serviceName: 'Unabhängige Beschaffung von Festo- und Bürkert-Komponenten',
      serviceType: 'Industrial Pneumatics & Fluid Control Sourcing',
      serviceDesc: 'B2B-Beschaffung und Exportkonsolidierung von Festo-Pneumatik und Bürkert-Fluidtechnik aus Deutschland nach Kolumbien.',
      faqHeading: 'Häufige Fragen zu Festo & Bürkert Beschaffung',
      faqs: [
        ['Welche Daten sind für eine Festo-Anfrage ideal?', 'Die numerische Festo-Teilenummer sowie idealerweise der Typencode (z. B. MFH-5-1/4) und Stückzahl.'],
        ['Können verschiedene Hersteller in einer Lieferung gebündelt werden?', 'Ja, genau dafür nutzen Industriekunden unser Büro in Leipzig — eine Rechnung in EUR und eine konsolidierte Exportlieferung.'],
        ['Handelt Takt Supply als offizieller Vertragshändler?', 'Nein, wir sind ein unabhängiger MRO-Beschaffungsdienstleister; alle Markenrechte gehören den jeweiligen Herstellern.'],
        ['Welche Incoterms sind möglich?', 'EXW Deutschland, FCA deutscher Flughafen oder CIP Flughafen El Dorado (Bogotá).']
      ],
      ctaEyebrow: 'KONSOLIDIERTER B2B-EXPORT',
      ctaHeading: 'Benötigen Sie Festo- oder Bürkert-Ersatzteile kurzfristig?',
      ctaText: 'Senden Sie uns Ihre Stückliste — wir prüfen Bestände in Deutschland innerhalb von 48 Stunden.'
    }
  },
  {
    id: 'P2-4',
    slugEs: '/marcas/sew-eurodrive/',
    slugDe: '/de/marken/sew-eurodrive/',
    shortEs: 'SEW-Eurodrive',
    shortDe: 'SEW-Eurodrive',
    es: {
      title: 'Repuestos SEW-Eurodrive desde Alemania a Colombia | Takt Supply',
      description: 'Abastecimiento técnico B2B de repuestos SEW-Eurodrive desde Alemania hacia Colombia: motorreductores, variadores MOVITRAC, MOVIDRIVE, frenos BMG y encoders. Respuesta en 48h.',
      breadcrumb: 'Marcas / SEW-Eurodrive',
      badge: 'ACCIONAMIENTOS INDUSTRIALES · SEW-EURODRIVE',
      h1: 'Repuestos SEW-Eurodrive desde Alemania para mantener tus líneas en movimiento.',
      lead: 'Rastreamos variadores MOVITRAC y MOVIDRIVE, rectificadores de freno, encoders y repuestos mecánicos SEW-Eurodrive en Alemania y Europa cuando el tiempo de ensamble o entrega frena tu planta en Colombia.',
      waText: 'Hola Takt Supply, necesito cotizar un repuesto o variador SEW-Eurodrive desde Alemania.',
      mailSubject: 'Cotización Repuestos SEW-Eurodrive',
      specTitle: 'PERFIL ACCIONAMIENTOS SEW',
      specBadge: 'LEIPZIG HUB',
      specs: [
        ['Dato clave', 'Número de serie SEW (placa)'],
        ['Electrónica', 'MOVITRAC · MOVIDRIVE · MOVIMOT'],
        ['Respuesta inicial', '24 – 48h hábiles'],
        ['Facturación Export', 'EUR (0% MwSt)']
      ],
      catEyebrow: 'ELECTRÓNICA Y MECÁNICA DE POTENCIA',
      catHeading: 'Componentes SEW-Eurodrive que localizamos en Alemania',
      categories: [
        ['01 · VARIADORES DE FRECUENCIA', 'MOVITRAC B / LTP-B, MOVIDRIVE MDX y MOVIMOT', 'Variadores descentralizados, tarjetas de opciones (Profibus/Profinet/EtherCAT), paneles DBG y módulos de potencia con stock europeo.'],
        ['02 · FRENOS & RECTIFICADORES', 'Bobinas de freno BMG/BE, discos y rectificadores BGE/BG', 'Componentes de desgaste crítico que detienen transportadores y elevadores: rectificadores BGE 1.5, discos de fricción y kits de freno completos.'],
        ['03 · ENCODERS & REALIMENTACIÓN', 'Encoders incrementales y absolutos ES7S / AS7W', 'Encoders montados en motor, cables preensamblados y adaptadores para servomotores síncronos CMP y motores DRN/DRE.'],
        ['04 · REDUCTORES & REPUESTOS MECÁNICOS', 'Retenes, rodamientos, ventiladores y ejes', 'Identificación exacta por número de serie de placa para reductores helicoidales (R), ejes paralelos (F), cónicos (K) y sinfín-corona (S).']
      ],
      optEyebrow: 'PRECISIÓN EN IDENTIFICACIÓN',
      optHeading: 'Cómo evitamos errores técnicos al importar repuestos SEW',
      options: [
        ['01 · FOTO DE PLACA', 'dark', 'Identificación exacta por número de serie SEW', 'Un número de serie en la placa metálica de SEW define relación de transmisión, voltaje, freno y posición de montaje con precisión total.'],
        ['02 · STOCK EUROPEO', 'orange', 'Búsqueda en especialistas de accionamientos en DE', 'Localizamos variadores MOVITRAC/MOVIDRIVE y rectificadores en inventario alemán para reducir esperas de varias semanas.'],
        ['03 · DESPACHO ÁGIL', 'light', 'Embalaje seguro y exportación aérea o marítima', 'Manejamos tanto envíos aéreos urgentes (tarjetas, encoders, variadores) como carga pesada consolidada para motorreductores completos.']
      ],
      serviceName: 'Abastecimiento de Repuestos SEW-Eurodrive desde Alemania',
      serviceType: 'SEW-Eurodrive Drive Technology MRO Sourcing',
      serviceDesc: 'Localización y exportación B2B desde Alemania hacia Colombia de variadores MOVITRAC/MOVIDRIVE, frenos BMG, encoders y repuestos SEW-Eurodrive.',
      faqHeading: 'Preguntas frecuentes sobre repuestos SEW-Eurodrive',
      faqs: [
        ['¿Qué necesito enviar para cotizar un repuesto de un motorreductor SEW?', 'Lo ideal es una foto legible de la placa metálica (donde aparece el número de serie / Typ) o el número de parte de 8 dígitos del repuesto (ej. rectificador BGE o tarjeta).'],
        ['¿Consiguen variadores MOVIDRIVE o MOVITRAC de generaciones anteriores?', 'Sí, rastreamos tanto modelos actuales como unidades NOS o reacondicionadas probadas en Europa bajo autorización de tu equipo técnico.'],
        ['¿Pueden despachar motorreductores completos por vía aérea?', 'Sí, coordinamos embalaje en caja de madera fumigada (ISPM-15) y despacho aéreo FCA/CIP Bogotá cuando la urgencia de planta lo amerita.'],
        ['¿Takt Supply es representante oficial de SEW-Eurodrive?', 'No. Somos una oficina de compras técnicas independiente en Leipzig especializada en abastecimiento MRO hacia Colombia.']
      ],
      ctaEyebrow: 'ENVÍA LA FOTO DE LA PLACA',
      ctaHeading: '¿Necesitas un variador, freno o encoder SEW-Eurodrive urgente?',
      ctaText: 'Envíanos el número de parte o la foto de la placa SEW y verificamos disponibilidad real en Alemania en 48h.'
    },
    de: {
      title: 'SEW-Eurodrive Antriebstechnik Ersatzteile Export | Takt Supply',
      description: 'Unabhängiges B2B-Sourcing aus Leipzig für SEW-Eurodrive Antriebstechnik nach Kolumbien: MOVITRAC, MOVIDRIVE, MOVIMOT, Bremsen BMG, Gleichrichter und Geber.',
      breadcrumb: 'Marken / SEW-Eurodrive',
      badge: 'ANTRIEBSTECHNIK · SEW-EURODRIVE',
      h1: 'SEW-Eurodrive Ersatzteile und Umrichter zuverlässig aus Deutschland beschaffen.',
      lead: 'Wir beschaffen MOVITRAC- und MOVIDRIVE-Umrichter, Bremsgleichrichter, Geber und mechanische Ersatzteile von SEW-Eurodrive in Deutschland für Industrieanlagen in Kolumbien.',
      waText: 'Hallo Takt Supply, wir suchen Ersatzteile von SEW-Eurodrive.',
      mailSubject: 'Anfrage SEW-Eurodrive Ersatzteile',
      specTitle: 'FOKUS SEW-ANTRIEBSTECHNIK',
      specBadge: 'STANDORT LEIPZIG',
      specs: [
        ['Wichtigste Angabe', 'SEW-Seriennummer / Sachnr.'],
        ['Antriebselektronik', 'MOVITRAC · MOVIDRIVE · MOVIMOT'],
        ['Erstrückmeldung', '24 – 48 Werkstunden'],
        ['Exportfakturierung', 'EUR (0% MwSt)']
      ],
      catEyebrow: 'ELEKTRONIK & MECHANIK',
      catHeading: 'SEW-Eurodrive Komponenten in unserem Beschaffungsfokus',
      categories: [
        ['01 · FREQUENZUMRICHTER', 'MOVITRAC B / LTP-B, MOVIDRIVE MDX & MOVIMOT', 'Dezentrale Antriebe, Feldbus-Optionskarten (Profibus/Profinet/EtherCAT), Bediengeräte DBG und Leistungsmodule.'],
        ['02 · BREMSEN & GLEICHRICHTER', 'BMG/BE-Bremsen, Bremsscheiben & BGE/BG-Gleichrichter', 'Kritische Verschleißteile für Förder- und Hebetechnik: Bremsgleichrichter BGE 1.5, Magnetspulen und komplette Bremsensätze.'],
        ['03 · GEBERTECHNIK', 'Inkremental- und Absolutwertgeber ES7S / AS7W', 'Motorgeber, vorkonfektionierte Geberleitungen und Anbausätze für CMP-Servomotoren sowie DRN/DRE-Motoren.'],
        ['04 · GETRIEBE & ERSATZTEILE', 'Wellendichtringe, Lager, Lüfter und Komponenten', 'Eindeutige Zuordnung über das Typenschild für Stirnrad- (R), Flach- (F), Kegelrad- (K) und Schneckengetriebe (S).']
      ],
      optEyebrow: 'TECHNISCHE SICHERHEIT',
      optHeading: 'Sichere Identifikation und schneller Export ab Deutschland',
      options: [
        ['01 · TYPENSCHILD', 'dark', 'Eindeutige Bestimmung per Seriennummer', 'Über Seriennummer und Typbezeichnung sichern wir Übersetzung, Spannung, Bremsausführung und Einbaulage eindeutig ab.'],
        ['02 · BESTANDSSUCHE', 'orange', 'Zugriff auf deutsche Antriebsspezialisten', 'Rasche Beschaffung von Umrichtern, Gleichrichtern und Optionskarten aus europäischen Fachbeständen.'],
        ['03 · EXPORTVERPACKUNG', 'light', 'Luftfrachtfähig inkl. ISPM-15 bei Bedarf', 'Sowohl Express-Luftfracht für Elektronik als auch stabile Exportverpackung für komplette Getriebemotoren.']
      ],
      serviceName: 'Unabhängige Beschaffung von SEW-Eurodrive Ersatzteilen',
      serviceType: 'SEW-Eurodrive Drive Technology Sourcing',
      serviceDesc: 'B2B-Beschaffung von SEW-Eurodrive Umrichtern, Bremsen, Gebern und Ersatzteilen aus Deutschland für den Export nach Kolumbien.',
      faqHeading: 'Häufige Fragen zu SEW-Eurodrive Ersatzteilen',
      faqs: [
        ['Welche Angaben beschleunigen eine SEW-Anfrage?', 'Ein Foto des Typenschilds (Seriennummer / Typ) oder die 8-stellige SEW-Sachnummer des benötigten Bauteils.'],
        ['Beschaffen Sie auch ältere MOVIDRIVE- oder MOVITRAC-Generationen?', 'Ja, über spezialisierte europäische Partner prüfen wir Neuware (NOS) oder nach Freigabe geprüfte Ersatzgeräte.'],
        ['Ist Takt Supply ein autorisierter SEW-Händler?', 'Nein, wir arbeiten als unabhängiges technisches Beschaffungsbüro in Leipzig für B2B-Exportkunden.'],
        ['Wie erfolgt die Lieferung nach Kolumbien?', 'EXW Deutschland, FCA deutscher Flughafen oder CIP Flughafen El Dorado (Bogotá) mit EUR-Ausfuhrrechnung.']
      ],
      ctaEyebrow: 'TYPENSCHILD GENÜGT',
      ctaHeading: 'Suchen Sie kurzfristig SEW-Eurodrive Komponenten?',
      ctaText: 'Senden Sie uns Sachnummer oder Typenschild-Foto — Rückmeldung in 48 Werkstunden.'
    }
  },
  {
    id: 'P2-5',
    slugEs: '/marcas/bosch-rexroth/',
    slugDe: '/de/marken/bosch-rexroth/',
    shortEs: 'Bosch Rexroth',
    shortDe: 'Bosch Rexroth',
    es: {
      title: 'Repuestos Bosch Rexroth Hidráulica desde Alemania | Takt Supply',
      description: 'Compra técnica B2B de hidráulica y automatización Bosch Rexroth desde Alemania hacia Colombia: válvulas proporcionales 4WRPEH/4WE, bombas A10VSO/A4VSO e IndraDrive. Respuesta en 48h.',
      breadcrumb: 'Marcas / Bosch Rexroth',
      badge: 'HIDRÁULICA INDUSTRIAL & MOTION · BOSCH REXROTH',
      h1: 'Repuestos Bosch Rexroth hidráulica y servo desde Alemania hacia Colombia.',
      lead: 'Localizamos válvulas proporcionales, servoválvulas, bombas de pistones axiales y electrónica IndraDrive / Indramat directamente en Alemania cuando las entregas de fábrica bloquean tu mantenimiento.',
      waText: 'Hola Takt Supply, necesito cotizar repuestos de hidráulica o motion Bosch Rexroth desde Alemania.',
      mailSubject: 'Cotización Repuestos Bosch Rexroth (R900 / R911)',
      specTitle: 'PERFIL BOSCH REXROTH',
      specBadge: 'ALEMANIA → CO',
      specs: [
        ['Código clave', 'Material No. R900… / R911…'],
        ['Especialidad', 'Hidráulica & IndraDrive'],
        ['Respuesta inicial', '24 – 48h hábiles'],
        ['Facturación Export', 'EUR (0% MwSt)']
      ],
      catEyebrow: 'ALTA PRECISIÓN HIDRÁULICA Y SERVO',
      catHeading: 'Familias Bosch Rexroth que localizamos en Europa',
      categories: [
        ['01 · VÁLVULAS PROPORCIONALES & DIRECCIONALES', 'Series 4WE, 4WEH, 4WRPEH, 4WRAE y DBW', 'Válvulas de control proporcional con electrónica integrada (OBE), válvulas de presión, caudal y cartuchos lógicos de alta respuesta.'],
        ['02 · BOMBAS & MOTORES HIDRÁULICOS', 'Bombas de pistones axiales A10VSO, A4VSO y A4VG', 'Unidades completas, grupos rotativos, kits de sellos Viton/NBR y reguladores DR/DFR para prensas, inyectoras, minería y siderurgia.'],
        ['03 · SERVODRIVES INDRADRIVE & INDRAMAT', 'Controladores HCS, HMD, HMS y motores MSK / MDD', 'Servodrives actuales y soporte de obsolescencia para equipos Indramat (DKC, DDS, TDM, RAC) aún activos en maquinaria alemana.'],
        ['04 · TECNOLOGÍA LINEAL', 'Patines, rieles y husillos de bolas Rexroth', 'Carros lineales R1651/R1622, guías perfiladas y repuestos de precisión para centros de mecanizado y empacadoras.']
      ],
      optEyebrow: 'RIGOR TÉCNICO',
      optHeading: 'Por qué rastrear Bosch Rexroth con nuestra oficina en Leipzig',
      options: [
        ['01 · CÓDIGO R900/R911', 'dark', 'Cruce exacto por Material Number de 10 dígitos', 'En hidráulica Rexroth una sola letra en el código de tipo cambia el carrete o sello; validamos siempre por código R900/R911 y placa completa.'],
        ['02 · ALTERNATIVAS', 'orange', 'Stock físico en especialistas hidráulicos alemanes', 'Accedemos a distribuidores técnicos en Alemania con inventario listo para despacho de válvulas y bombas de alta criticidad.'],
        ['03 · EXPORTACIÓN', 'light', 'Embalaje protegido y documentación B2B', 'Despacho aéreo asegurado desde Alemania a Colombia (EXW, FCA o CIP BOG) con factura comercial en EUR sin IVA alemán.']
      ],
      serviceName: 'Abastecimiento de Repuestos Hidráulicos y Servo Bosch Rexroth',
      serviceType: 'Bosch Rexroth Hydraulics & Drive MRO Sourcing',
      serviceDesc: 'Sourcing independiente en Alemania de válvulas proporcionales, bombas axiales A10VSO/A4VSO y servodrives IndraDrive/Indramat de Bosch Rexroth hacia Colombia.',
      faqHeading: 'Preguntas frecuentes sobre repuestos Bosch Rexroth',
      faqs: [
        ['¿Qué código necesito para cotizar una válvula o bomba Bosch Rexroth?', 'El número de material (MNR) de 10 caracteres que empieza por R900, R901 o R911 (en electrónica), junto con la designación completa en la placa (ej. 4WRPEH 6 C3 B24L-2X/G24K0/A1M).'],
        ['¿Consiguen repuestos antiguos de Indramat?', 'Sí. Rastreamos módulos Indramat (DKC, DDS, HDS, MDD) en Alemania tanto en stock NOS como reacondicionados con prueba de banco bajo aprobación del cliente.'],
        ['¿Manejan bombas pesadas A4VSO o A10VSO para envío a Colombia?', 'Sí, gestionamos embalaje reforzado de exportación y logística aérea o marítima según la urgencia de la parada.'],
        ['¿Takt Supply es distribuidor oficial de Bosch Rexroth?', 'No. Somos una oficina independiente de compras técnicas MRO en Leipzig; todas las marcas pertenecen a sus titulares.']
      ],
      ctaEyebrow: 'VALIDACIÓN POR CÓDIGO MNR',
      ctaHeading: '¿Buscas una válvula proporcional, bomba o drive Bosch Rexroth?',
      ctaText: 'Envíanos el código MNR (R900 / R911) o foto de la placa y te confirmamos stock real en Alemania en 48h.'
    },
    de: {
      title: 'Bosch Rexroth Hydraulik & Antriebe Ersatzteile | Takt Supply',
      description: 'Unabhängiges B2B-Sourcing aus Leipzig für Bosch Rexroth Hydraulik und IndraDrive mit Export nach Kolumbien: Proportionalventile 4WRPEH/4WE, Pumpen A10VSO/A4VSO u. v. m.',
      breadcrumb: 'Marken / Bosch Rexroth',
      badge: 'INDUSTRIEHYDRAULIK & MOTION · BOSCH REXROTH',
      h1: 'Bosch Rexroth Hydraulik- und Antriebsersatzteile direkt aus Deutschland beschaffen.',
      lead: 'Wir beschaffen Proportionalventile, Axialkolbenpumpen sowie IndraDrive- und Indramat-Komponenten über Fachbestände in Deutschland für anspruchsvolle Industrieanlagen in Kolumbien.',
      waText: 'Hallo Takt Supply, wir suchen Bosch Rexroth Hydraulik- oder Antriebsersatzteile.',
      mailSubject: 'Anfrage Bosch Rexroth (MNR R900 / R911)',
      specTitle: 'FOKUS BOSCH REXROTH',
      specBadge: 'LEIPZIG → KOLUMBIEN',
      specs: [
        ['Schlüsselangabe', 'Materialnr. R900… / R911…'],
        ['Schwerpunkt', 'Hydraulik & IndraDrive'],
        ['Erstrückmeldung', '24 – 48 Werkstunden'],
        ['Exportfakturierung', 'EUR (0% MwSt)']
      ],
      catEyebrow: 'HYDRAULIK, LINEAR & SERVO',
      catHeading: 'Bosch Rexroth Produktbereiche in unserem Fokus',
      categories: [
        ['01 · PROPORTIONAL- & WEGEVENTILE', 'Baureihen 4WE, 4WEH, 4WRPEH, 4WRAE und DBW', 'Proportionalventile mit integrierter Elektronik (OBE), Druck-, Strom- und Logikventile für hochdynamische Anlagen.'],
        ['02 · HYDRAULIKPUMPEN & MOTOREN', 'Axialkolbenpumpen A10VSO, A4VSO und A4VG', 'Kompletteinheiten, Triebwerke, Dichtsätze und DR/DFR-Regler für Pressen, Spritzgießmaschinen, Bergbau und Schwerindustrie.'],
        ['03 · INDRADRIVE & INDRAMAT', 'Antriebsregler HCS, HMD, HMS und Motoren MSK / MDD', 'Aktuelle Antriebstechnik sowie gezieltes Obsoleszenz-Sourcing für ältere Indramat-Baugruppen (DKC, DDS, TDM, RAC).'],
        ['04 · LINEARTECHNIK', 'Führungswagen, Profilschienen und Kugelgewindetriebe', 'Präzisionskomponenten wie R1651/R1622 für Bearbeitungszentren und Verpackungsmaschinen.']
      ],
      optEyebrow: 'TECHNISCHE PRÄZISION',
      optHeading: 'Sicherer Abgleich und Export ab Leipzig',
      options: [
        ['01 · MNR-ABGLEICH', 'dark', 'Prüfung über 10-stellige Materialnummer', 'Wir gleichen MNR (R900/R911) und vollständigen Typenschlüssel ab, um Kolbenform, Dichtung und Elektronik exakt zu treffen.'],
        ['02 · FACHBESTÄNDE', 'orange', 'Direkte Recherche bei deutschen Hydraulikpartnern', 'Schnelle Bestandsermittlung bei langen Werkslieferzeiten oder abgekündigten Baureihen.'],
        ['03 · EXPORTLOGISTIK', 'light', 'Sichere Verpackung für empfindliche Hydraulik', 'Versicherte Luftfracht nach Kolumbien (EXW, FCA oder CIP BOG) mit EUR-Ausfuhrdokumentation.']
      ],
      serviceName: 'Unabhängige Beschaffung von Bosch Rexroth Komponenten',
      serviceType: 'Bosch Rexroth Hydraulics & Drive Sourcing',
      serviceDesc: 'B2B-Beschaffung von Bosch Rexroth Proportionalventilen, Axialkolbenpumpen und IndraDrive/Indramat-Komponenten aus Deutschland nach Kolumbien.',
      faqHeading: 'Häufige Fragen zu Bosch Rexroth Ersatzteilen',
      faqs: [
        ['Welche Nummer wird für eine Rexroth-Anfrage benötigt?', 'Die 10-stellige Materialnummer (MNR, z. B. R900… oder R911…) sowie idealerweise ein Foto des Typenschilds.'],
        ['Beschaffen Sie auch abgekündigte Indramat-Module?', 'Ja, wir recherchieren Neuware aus Lagerbestand (NOS) oder nach Kundenfreigabe funktionsgeprüfte Baugruppen in Europa.'],
        ['Ist Takt Supply autorisierter Rexroth-Händler?', 'Nein, wir agieren als unabhängiges technisches Beschaffungsbüro in Leipzig.'],
        ['Wie schnell erfolgt eine Rückmeldung?', 'Innerhalb von 24 bis 48 Werkstunden nach Eingang der Materialnummer.']
      ],
      ctaEyebrow: 'MNR-PRÜFUNG IN 48H',
      ctaHeading: 'Benötigen Sie Bosch Rexroth Ventile, Pumpen oder Antriebe?',
      ctaText: 'Senden Sie uns die MNR (R900 / R911) oder das Typenschild — wir prüfen Bestände in Deutschland.'
    }
  },
  {
    id: 'P2-6',
    slugEs: '/sectores/alimentos-y-empaque/',
    slugDe: '/de/branchen/lebensmittel-verpackung/',
    shortEs: 'Alimentos y Empaque',
    shortDe: 'Lebensmittel & Verpackung',
    es: {
      title: 'Repuestos Maquinaria Empaque y Alimentos Alemana | Takt Supply',
      description: 'Abastecimiento técnico desde Alemania para plantas de alimentos, bebidas y empaque en Colombia: repuestos para Krones, KHS, Multivac, Syntegon, sensores IP69K y válvulas higiénicas.',
      breadcrumb: 'Sectores / Alimentos y Empaque',
      badge: 'SECTOR INDUSTRIAL · ALIMENTOS, BEBIDAS Y EMPAQUE',
      h1: 'Repuestos para maquinaria alemana de alimentos y empaque, directo desde origen.',
      lead: 'Las líneas de envasado, termoformado, etiquetado y llenado europeas no pueden esperar 12 semanas por un sensor higiénico, servomotor o válvula especial. Rastreamos y consolidamos tus repuestos críticos desde Leipzig hacia Colombia.',
      waText: 'Hola Takt Supply, necesito repuestos desde Alemania para maquinaria de alimentos/empaque.',
      mailSubject: 'Cotización Repuestos Sector Alimentos y Empaque',
      specTitle: 'PERFIL PLANTAS DE ALIMENTOS',
      specBadge: 'ALTA CRITICIDAD',
      specs: [
        ['Maquinaria OEM', 'Krones · KHS · Multivac · Syntegon'],
        ['Entorno', 'IP69K · Inox · Washdown'],
        ['Respuesta inicial', '24 – 48h hábiles'],
        ['Consolidación', 'Varios OEM en 1 envío EUR']
      ],
      catEyebrow: 'CONTINUIDAD DE LÍNEA',
      catHeading: 'Componentes críticos para líneas de envasado y proceso',
      categories: [
        ['01 · AUTOMATIZACIÓN & CONTROL DE LÍNEA', 'PLCs, servodrives y sincronización de empaque', 'Componentes Siemens, Beckhoff, SEW-Eurodrive y Lenze utilizados en llenadoras, etiquetadoras, estuchadoras y paletizadores alemanes.'],
        ['02 · SENSORES HIGIÉNICOS & VISIÓN (IP69K)', 'Detección de botella, nivel, temperatura y seguridad', 'Sensores fotoeléctricos e inductivos washdown de Sick, IFM, Pepperl+Fuchs, Leuze e instrumentación sanitaria Endress+Hauser.'],
        ['03 · VÁLVULAS DE PROCESO & NEUMÁTICA INOX', 'Fluidos, vapor, dosificación y CIP', 'Electroválvulas Bürkert, actuadores resistentes a químicos de limpieza Festo y componentes de control para sistemas CIP/SIP.'],
        ['04 · COMPONENTES OEM DE EMPAQUE', 'Identificación cruzada por referencia de fabricante', 'Cuando el OEM europeo cobra márgenes altos o plazos extensos, identificamos el componente original del fabricante base (motor, sensor, válvula, relé) para compra directa en Alemania.']
      ],
      optEyebrow: 'MODELO PARA MANTENIMIENTO INDUSTRIAL',
      optHeading: 'Cómo reducimos tiempos de parada en plantas de alimentos y bebidas',
      options: [
        ['01 · CRUCE OEM', 'dark', 'Identificación del fabricante real del componente', 'Gran parte de los repuestos de máquinas alemanas son componentes estándar de Siemens, Festo, Sick o SEW que podemos comprar directamente en Alemania.'],
        ['02 · UNA SOLA IMPORTACIÓN', 'orange', 'Consolidación multi-marca en Leipzig', 'Agrupamos sensores, válvulas, correas y módulos eléctricos de tu lista de mantenimiento preventivo en una sola factura EUR y un solo flete aéreo.'],
        ['03 · PARADA DE PLANTA', 'light', 'Canal prioritario de respuesta en 24–48h', 'Atención directa con enfoque técnico para jefes de mantenimiento y compras en Bogotá, Medellín, Cali, Barranquilla y Eje Cafetero.']
      ],
      serviceName: 'Abastecimiento de Repuestos para Maquinaria de Alimentos y Empaque',
      serviceType: 'Food, Beverage & Packaging Machinery MRO Sourcing',
      serviceDesc: 'Compras técnicas en Alemania y exportación a Colombia de repuestos críticos para maquinaria alemana de alimentos, bebidas y empaque (Krones, KHS, Multivac, Syntegon y fabricantes base).',
      faqHeading: 'Preguntas frecuentes del sector alimentos, bebidas y empaque',
      faqs: [
        ['¿Pueden cotizar usando el código interno del manual de una máquina Krones o Multivac?', 'Sí. Envíanos el código del manual junto con la foto del componente o placa del fabricante base; si es un componente comercial alemán (sensor, válvula, drive, PLC), lo rastreamos directamente en origen.'],
        ['¿Consiguen componentes con grado de protección IP69K o acero inoxidable?', 'Sí, trabajamos referencias específicas para zonas húmedas y lavado a presión (washdown) de Sick, IFM, Bürkert, Festo y Endress+Hauser.'],
        ['¿Sirve también para compras de mantenimiento preventivo programado?', 'Totalmente. Muchos clientes consolidan listas de 5 a 20 referencias mensuales en Alemania para optimizar flete y mantener stock de seguridad en planta.'],
        ['¿Cuál es el pedido mínimo para exportar desde Alemania?', 'No exigimos contratos anuales. Evaluamos cada solicitud RFQ según urgencia y valor del repuesto para recomendarte el Incoterm aéreo más rentable.']
      ],
      ctaEyebrow: 'MANTENIMIENTO SIN PARADAS',
      ctaHeading: '¿Operas líneas de empaque o llenado alemanas en Colombia?',
      ctaText: 'Envíanos tu lista de repuestos críticos o referencias de parada de planta y validamos stock en Alemania en 48h.'
    },
    de: {
      title: 'Ersatzteile Lebensmittel- & Verpackungsmaschinen | Takt Supply',
      description: 'Technisches MRO-Sourcing aus Leipzig für deutsche Lebensmittel-, Getränke- und Verpackungsmaschinen in Kolumbien: Krones, KHS, Multivac, Syntegon, IP69K-Sensorik & Prozessventile.',
      breadcrumb: 'Branchen / Lebensmittel & Verpackung',
      badge: 'INDUSTRIEBRANCHE · LEBENSMITTEL & VERPACKUNG',
      h1: 'Ersatzteile für deutsche Lebensmittel- und Verpackungsmaschinen direkt aus Deutschland.',
      lead: 'Abfüll-, Etikettier- und Tiefziehlinien in Kolumbien vertragen keine 12 Wochen Lieferzeit. Wir beschaffen und konsolidieren kritische Komponenten für deutsche Verpackungs- und Prozessanlagen direkt ab Leipzig.',
      waText: 'Hallo Takt Supply, wir suchen Ersatzteile für Lebensmittel- oder Verpackungsmaschinen.',
      mailSubject: 'Anfrage Branche Lebensmittel & Verpackung',
      specTitle: 'BRANCHENPROFIL VERPACKUNG',
      specBadge: 'LEIPZIG → KOLUMBIEN',
      specs: [
        ['Typische OEM-Anlagen', 'Krones · KHS · Multivac · Syntegon'],
        ['Anforderungen', 'IP69K · Edelstahl · Washdown'],
        ['Erstrückmeldung', '24 – 48 Werkstunden'],
        ['Exportvorteil', 'Multi-Brand-Konsolidierung']
      ],
      catEyebrow: 'ANLAGENVERFÜGBARKEIT',
      catHeading: 'Kritische Ersatzteilgruppen für Abfüllung, Prozess und Verpackung',
      categories: [
        ['01 · AUTOMATISIERUNG & ANTRIEB', 'SPS, Servoregler und Liniensteuerung', 'Komponenten von Siemens, Beckhoff, SEW-Eurodrive und Lenze für Füller, Etikettierer, Kartonierer und Palettierer.'],
        ['02 · HYGIENISCHE SENSORIK (IP69K)', 'Flaschenerkennung, Füllstand, Temperatur & Sicherheit', 'Washdown-fähige Lichtschranken und Sensoren von Sick, IFM, Pepperl+Fuchs, Leuze sowie Endress+Hauser Prozessmesstechnik.'],
        ['03 · PROZESSVENTILE & PNEUMATIK', 'Mediensteuerung, Dampf, Dosierung und CIP', 'Bürkert Prozess- und Magnetventile sowie korrosionsbeständige Festo-Pneumatik für hygienische Produktionsbereiche.'],
        ['04 · HERSTELLER-IDENTIFIKATION', 'Direkte Beschaffung der Original-Zulieferteile', 'Wir identifizieren Standard-Industriekomponenten (Sensoren, Ventile, Antriebe, Relais) in deutschen OEM-Anlagen für eine rasche Direktbeschaffung.']
      ],
      optEyebrow: 'BESCHAFFUNGSMODELL',
      optHeading: 'Schnelle Ersatzteilversorgung für Werke in Kolumbien',
      options: [
        ['01 · OEM-ABGLEICH', 'dark', 'Identifikation der verbauten Markenkomponenten', 'Viele Verschleiß- und Steuerungsteile stammen von deutschen Markenherstellern und lassen sich über unser Netzwerk in Deutschland kurzfristig beschaffen.'],
        ['02 · KONSOLIDIERUNG', 'orange', 'Gebündelter Export ab Leipzig', 'Wir fassen Wartungslisten über mehrere Hersteller in einer EUR-Ausfuhrrechnung und einer konsolidierten Luftfrachtsendung zusammen.'],
        ['03 · STILLSTANDSHILFE', 'light', 'Priorisierte Bearbeitung innerhalb von 48 Std.', 'Direkte technische Abstimmung für Instandhaltungs- und Einkaufsleiter mit klaren Lieferzeiten.']
      ],
      serviceName: 'MRO-Ersatzteilbeschaffung für Lebensmittel- und Verpackungsmaschinen',
      serviceType: 'Food, Beverage & Packaging Machinery MRO Sourcing',
      serviceDesc: 'Technische Beschaffung und Exportkonsolidierung von Ersatzteilen für deutsche Lebensmittel-, Getränke- und Verpackungsmaschinen nach Kolumbien.',
      faqHeading: 'Häufige Fragen zur Branchenbeschaffung',
      faqs: [
        ['Können Anfragen anhand von Ersatzteillisten aus Maschinenhandbüchern gestellt werden?', 'Ja. Senden Sie uns die Position inklusive Foto des verbauten Bauteils oder Typenschilds — wir ermitteln das passende Originalteil in Deutschland.'],
        ['Beschaffen Sie IP69K- und Edelstahl-Komponenten für Nassbereiche?', 'Ja, wir beschaffen hygienegerechte Sensorik und Fluidtechnik von Sick, IFM, Bürkert, Festo und Endress+Hauser.'],
        ['Eignet sich das Modell auch für geplante Wartungspakete?', 'Ja, die Konsolidierung von 5 bis 20 Positionen pro Monat senkt Luftfrachtkosten und Zollaufwand deutlich.'],
        ['Wie erfolgt die Exportabwicklung nach Kolumbien?', 'Steuerfreie B2B-Ausfuhrlieferung in EUR (0% MwSt) wahlweise EXW, FCA oder CIP Flughafen El Dorado (Bogotá).']
      ],
      ctaEyebrow: 'ANLAGENVERFÜGBARKEIT SICHERN',
      ctaHeading: 'Betreiben oder beliefern Sie deutsche Verpackungslinien in Kolumbien?',
      ctaText: 'Senden Sie uns Ihre kritische Ersatzteilliste — wir prüfen Bestände in Deutschland in 48 Stunden.'
    }
  }
];

function renderPage(landing, lang) {
  const isDe = lang === 'de';
  const c = landing[lang];
  const selfSlug = isDe ? landing.slugDe : landing.slugEs;
  const esUrl = `${DOMAIN}${landing.slugEs}`;
  const deUrl = `${DOMAIN}${landing.slugDe}`;
  const canonicalUrl = isDe ? deUrl : esUrl;
  const homeSlug = isDe ? '/de/' : '/';
  const rfqHref = isDe ? '/de/#rfq' : '/#rfq';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isDe ? 'Startseite' : 'Inicio', item: `${DOMAIN}${homeSlug}` },
          { '@type': 'ListItem', position: 2, name: c.breadcrumb, item: canonicalUrl }
        ]
      },
      {
        '@type': 'Service',
        name: c.serviceName,
        serviceType: c.serviceType,
        provider: { '@type': 'Organization', name: 'Takt Supply', url: `${DOMAIN}/` },
        areaServed: isDe ? ['CO', 'DE'] : { '@type': 'Country', name: 'Colombia' },
        description: c.serviceDesc
      },
      {
        '@type': 'FAQPage',
        mainEntity: c.faqs.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a }
        }))
      }
    ]
  };

  const relatedLinks = LANDINGS.filter((item) => item.id !== landing.id).map((item) => ({
    href: isDe ? item.slugDe : item.slugEs,
    label: isDe ? item.shortDe : item.shortEs
  }));

  const badgeStyle = (tone) => {
    if (tone === 'dark') return 'bg-navy-900 text-white';
    if (tone === 'orange') return 'bg-[#FF6600] text-navy-950';
    return 'bg-slate-200 text-navy-900';
  };

  return `<!DOCTYPE html>
<html lang="${lang}" class="scroll-smooth">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(c.title)}</title>
  <meta name="description" content="${esc(c.description)}" />
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="alternate" hreflang="es-CO" href="${esUrl}" />
  <link rel="alternate" hreflang="es" href="${esUrl}" />
  <link rel="alternate" hreflang="de-DE" href="${deUrl}" />
  <link rel="alternate" hreflang="de" href="${deUrl}" />
  <link rel="alternate" hreflang="x-default" href="${esUrl}" />

  <!-- Open Graph & Twitter -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:site_name" content="Takt Supply" />
  <meta property="og:locale" content="${isDe ? 'de_DE' : 'es_CO'}" />
  <meta property="og:locale:alternate" content="${isDe ? 'es_CO' : 'de_DE'}" />
  <meta property="og:title" content="${esc(c.title)}" />
  <meta property="og:description" content="${esc(c.description)}" />
  <meta property="og:image" content="${DOMAIN}/assets/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(c.title)}" />
  <meta name="twitter:description" content="${esc(c.description)}" />
  <meta name="twitter:image" content="${DOMAIN}/assets/og-image.png" />

  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="144x144" href="/favicon-144x144.png" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="/favicon-144x144.png" />

  <!-- Structured Data: BreadcrumbList, Service & FAQPage -->
  <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
  </script>

  <link rel="stylesheet" href="/assets/css/fonts.css" />
  <link rel="stylesheet" href="/assets/css/styles.css" />
</head>

<body class="bg-[#F8FAFC] text-[#0F1A2C] font-sans antialiased overflow-x-clip">

  <!-- Polished Single-Line Sticky Header -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D0D6DF]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
      <a href="${homeSlug}" class="flex items-center gap-3 shrink-0">
        <svg class="w-8 h-8 sm:w-9 sm:h-9 shrink-0" viewBox="0 0 120 114" fill="none" aria-hidden="true">
          <polygon points="6,10 114,10 102,22 18,22" fill="#FF6600" />
          <polygon points="24,28 57,28 57,91 44,104 44,40 36,40" fill="#0F1A2C" />
          <polygon points="63,28 96,28 84,40 76,40 76,104 63,91" fill="#0F1A2C" />
        </svg>
        <div class="leading-none whitespace-nowrap">
          <span class="font-display font-extrabold text-base sm:text-lg tracking-tight text-navy-900 block">TAKT SUPPLY</span>
          <span class="font-mono text-[10px] tracking-widest text-[#475569] uppercase mt-0.5 block">${isDe ? 'LEIPZIG · KOLUMBIEN' : 'LEIPZIG · COLOMBIA'}</span>
        </div>
      </a>

      <nav aria-label="${isDe ? 'Hauptnavigation' : 'Navegación principal'}" class="hidden lg:flex items-center gap-7 text-sm font-medium text-[#475569] whitespace-nowrap">
        <a href="${homeSlug}" class="hover:text-navy-900 transition-colors">${isDe ? 'Startseite' : 'Inicio'}</a>
        <a href="#categorias" class="hover:text-navy-900 transition-colors">${isDe ? 'Komponenten' : 'Componentes'}</a>
        <a href="#opciones" class="hover:text-navy-900 transition-colors">${isDe ? 'Vorteile' : 'Cómo lo resolvemos'}</a>
        <a href="#faq" class="hover:text-navy-900 transition-colors">FAQ</a>
      </nav>

      <div class="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div class="inline-flex items-center rounded-md border border-[#D0D6DF] bg-[#F8FAFC] p-0.5 font-mono text-xs shrink-0" role="group" aria-label="${isDe ? 'Sprachauswahl' : 'Selector de idioma'}">
          <a href="${landing.slugEs}" hreflang="es" ${!isDe ? 'aria-current="page"' : ''}
            class="px-2.5 py-1.5 rounded font-semibold transition-colors ${!isDe ? 'bg-navy-900 text-white' : 'text-[#475569] hover:text-navy-900'}">ES</a>
          <a href="${landing.slugDe}" hreflang="de" ${isDe ? 'aria-current="page"' : ''}
            class="px-2.5 py-1.5 rounded font-semibold transition-colors ${isDe ? 'bg-navy-900 text-white' : 'text-[#475569] hover:text-navy-900'}">DE</a>
        </div>
        <a href="${rfqHref}"
          class="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#FF6600] hover:bg-[#E65C00] text-[#0F1A2C] text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0">
          ${isDe ? 'Anfrage (48h)' : 'Cotizar (48h)'}
        </a>
      </div>
    </div>
  </header>

  <main>
    <!-- Hero Section -->
    <section class="tech-grid-bg border-b border-[#D0D6DF] py-16 sm:py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Breadcrumb -->
        <nav aria-label="Breadcrumb" class="mb-8 font-mono text-xs text-[#475569] flex flex-wrap items-center gap-2">
          <a href="${homeSlug}" class="hover:text-navy-900 underline underline-offset-2">${isDe ? 'Startseite' : 'Inicio'}</a>
          <span aria-hidden="true">/</span>
          <span class="text-navy-900 font-semibold">${esc(c.breadcrumb)}</span>
        </nav>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div class="lg:col-span-7 space-y-6">
            <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-[#D0D6DF] font-mono text-[11px] sm:text-xs text-navy-900 shadow-sm">
              <span class="w-2 h-2 rounded-full bg-[#FF6600] shrink-0"></span>
              <span>${esc(c.badge)}</span>
            </div>

            <h1 class="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-navy-900 tracking-tight leading-[1.12]">
              ${esc(c.h1)}
            </h1>

            <p class="text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
              ${esc(c.lead)}
            </p>

            <div class="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 pt-2">
              <a href="${rfqHref}"
                class="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#FF6600] hover:bg-[#E65C00] text-[#0F1A2C] font-bold text-sm shadow-sm transition-colors whitespace-nowrap">
                ${isDe ? 'Teilenummer anfragen (48h) &rarr;' : 'Enviar Número de Parte (RFQ 48h) &rarr;'}
              </a>
              <a href="https://wa.me/491741754020?text=${encodeURIComponent(c.waText)}"
                target="_blank" rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md border border-[#D0D6DF] bg-white hover:border-navy-900 text-navy-900 font-semibold text-sm transition-colors whitespace-nowrap">
                ${isDe ? 'Typenschild per WhatsApp senden' : 'Enviar Foto de Placa por WhatsApp'}
              </a>
            </div>
          </div>

          <!-- Technical Spec Card -->
          <div class="lg:col-span-5">
            <div class="tech-grid-dark rounded-xl border border-navy-700 p-7 sm:p-8 text-white shadow-xl space-y-6">
              <div class="flex items-center justify-between gap-3 border-b border-navy-700 pb-4">
                <span class="font-mono text-xs uppercase tracking-wider text-[#FF6600] font-semibold">${esc(c.specTitle)}</span>
                <span class="font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">${esc(c.specBadge)}</span>
              </div>
              <dl class="space-y-4 text-sm">
                ${c.specs.map(([k, v], idx) => `
                <div class="flex items-baseline justify-between gap-4 ${idx < c.specs.length - 1 ? 'border-b border-navy-800 pb-3.5' : ''}">
                  <dt class="text-slate-300">${esc(k)}</dt>
                  <dd class="font-mono font-bold ${v.includes('0% MwSt') ? 'text-emerald-400' : 'text-white'} text-right">${esc(v)}</dd>
                </div>`).join('')}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section id="categorias" class="py-16 sm:py-20 bg-white border-b border-[#D0D6DF]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-12">
          <p class="font-mono text-xs uppercase tracking-widest text-[#C44900] font-semibold mb-2.5">${esc(c.catEyebrow)}</p>
          <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">${esc(c.catHeading)}</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          ${c.categories.map(([eyebrow, title, body]) => `
          <article class="rounded-xl border border-[#D0D6DF] bg-[#F8FAFC] p-7 sm:p-8 space-y-3 hover:border-navy-900/40 transition-colors">
            <div class="font-mono text-xs font-bold text-[#C44900] tracking-wide">${esc(eyebrow)}</div>
            <h3 class="font-display text-lg sm:text-xl font-bold text-navy-900 leading-snug">${esc(title)}</h3>
            <p class="text-sm sm:text-[15px] text-[#475569] leading-relaxed">${esc(body)}</p>
          </article>`).join('')}
        </div>
      </div>
    </section>

    <!-- 3 Pillars / Options -->
    <section id="opciones" class="py-16 sm:py-20 bg-[#F8FAFC] border-b border-[#D0D6DF]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-12">
          <p class="font-mono text-xs uppercase tracking-widest text-[#C44900] font-semibold mb-2.5">${esc(c.optEyebrow)}</p>
          <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">${esc(c.optHeading)}</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          ${c.options.map(([tag, tone, title, body]) => `
          <div class="bg-white rounded-xl border border-[#D0D6DF] p-7 shadow-sm space-y-3.5 flex flex-col">
            <div>
              <span class="inline-block font-mono text-[11px] font-bold px-2.5 py-1 rounded ${badgeStyle(tone)}">${esc(tag)}</span>
            </div>
            <h3 class="font-display text-lg font-bold text-navy-900 leading-snug">${esc(title)}</h3>
            <p class="text-sm text-[#475569] leading-relaxed">${esc(body)}</p>
          </div>`).join('')}
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="py-16 sm:py-20 bg-white border-b border-[#D0D6DF]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <p class="font-mono text-xs uppercase tracking-widest text-[#C44900] font-semibold mb-2.5">${isDe ? 'HÄUFIGE FRAGEN' : 'PREGUNTAS FRECUENTES'}</p>
        <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight mb-10">${esc(c.faqHeading)}</h2>

        <div class="space-y-4">
          ${c.faqs.map(([q, a], idx) => `
          <details class="group rounded-xl border border-[#D0D6DF] bg-[#F8FAFC] p-6" ${idx === 0 ? 'open' : ''}>
            <summary class="font-display font-bold text-sm sm:text-base text-navy-900 cursor-pointer list-none flex items-center justify-between gap-4">
              <span>${esc(q)}</span>
              <span class="font-mono text-lg leading-none text-[#FF6600] shrink-0 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p class="mt-4 text-sm sm:text-[15px] text-[#475569] leading-relaxed">${esc(a)}</p>
          </details>`).join('')}
        </div>
      </div>
    </section>

    <!-- Related Specializations (Internal SEO Cross-Linking) -->
    <section class="py-12 bg-[#F8FAFC] border-b border-[#D0D6DF]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p class="font-mono text-xs uppercase tracking-widest text-[#475569] font-semibold mb-4">${isDe ? 'WEITERE BESCHAFFUNGSBEREICHE' : 'OTRAS ESPECIALIDADES DE ABASTECIMIENTO'}</p>
        <div class="flex flex-wrap gap-2.5">
          ${relatedLinks.map((rl) => `
          <a href="${rl.href}" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D0D6DF] bg-white hover:border-navy-900 hover:text-navy-900 text-xs sm:text-sm font-medium text-[#334155] transition-colors">
            <span>${esc(rl.label)}</span>
            <span class="font-mono text-[#FF6600]">&rarr;</span>
          </a>`).join('')}
        </div>
      </div>
    </section>

    <!-- Bottom CTA -->
    <section class="tech-grid-dark py-16 sm:py-20 text-white">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <p class="font-mono text-xs uppercase tracking-widest text-[#FF6600] font-semibold">${esc(c.ctaEyebrow)}</p>
        <h2 class="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">${esc(c.ctaHeading)}</h2>
        <p class="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">${esc(c.ctaText)}</p>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
          <a href="${rfqHref}"
            class="w-full sm:w-auto px-6 py-3.5 rounded-md bg-[#FF6600] hover:bg-[#E65C00] text-[#0F1A2C] font-bold text-sm shadow-sm transition-colors whitespace-nowrap">
            ${isDe ? 'Zum RFQ-Formular &rarr;' : 'Abrir Formulario RFQ &rarr;'}
          </a>
          <a href="mailto:cotizaciones@taktsupply.de?subject=${encodeURIComponent(c.mailSubject)}"
            class="w-full sm:w-auto px-5 py-3.5 rounded-md border border-navy-700 bg-navy-900 hover:bg-navy-800 text-white font-mono text-xs sm:text-sm transition-colors whitespace-nowrap">
            cotizaciones@taktsupply.de
          </a>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="bg-navy-950 text-slate-300 border-t border-navy-800 py-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
      <p>&copy; 2026 Takt Supply · ${isDe ? 'Leipzig, Deutschland · Unabhängiges technisches MRO-Sourcing.' : 'Leipzig, Alemania · Abastecimiento técnico independiente MRO.'}</p>
      <div class="flex flex-wrap items-center gap-5">
        <a href="${homeSlug}" class="hover:text-white underline decoration-slate-600 underline-offset-2">${isDe ? 'Startseite' : 'Inicio'}</a>
        <a href="${isDe ? landing.slugEs : landing.slugDe}" class="hover:text-white underline decoration-slate-600 underline-offset-2">${isDe ? 'Español' : 'Deutsch'}</a>
        <a href="/impressum/" class="hover:text-white underline decoration-slate-600 underline-offset-2">Impressum</a>
        <a href="/datenschutz/" class="hover:text-white underline decoration-slate-600 underline-offset-2">${isDe ? 'Datenschutz' : 'Privacidad / DSGVO'}</a>
        <a href="/agb/" class="hover:text-white underline decoration-slate-600 underline-offset-2">${isDe ? 'AGB (B2B)' : 'Condiciones B2B'}</a>
      </div>
    </div>
  </footer>

  <!-- Cloudflare Web Analytics (cookie-less, DSGVO) -->
  <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js"
    data-cf-beacon='{"token": "${CF_TOKEN}"}'></script>
</body>

</html>
`;
}

let generated = 0;
for (const landing of LANDINGS) {
  for (const lang of ['es', 'de']) {
    const slug = lang === 'de' ? landing.slugDe : landing.slugEs;
    const relDir = slug.replace(/^\/|\/$/g, '');
    const outDir = path.join(ROOT, relDir);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), renderPage(landing, lang), 'utf8');
    generated++;
    console.log(`  ✓ [${landing.id} ${lang.toUpperCase()}] ${slug}index.html`);
  }
}
console.log(`\nGeneradas ${generated} landing pages bilingües (6 ES + 6 DE).`);
