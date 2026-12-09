# Takt Supply — Single Page Website

Sitio web corporativo B2B (Single Page) para **Takt Supply**: abastecimiento técnico de repuestos industriales críticos desde Leipzig, Alemania hacia Colombia.

## Estructura del Proyecto

```text
takt-supply-web/
├── index.html          # Página principal (HTML + Tailwind CDN + lógica interactiva ES/DE y RFQ)
├── assets/
│   └── favicon.svg     # Ícono geométrico de marca Takt Supply
├── robots.txt          # Configuración básica para motores de búsqueda
├── .gitignore          # Archivos ignorados por Git
└── README.md           # Documentación del proyecto
```

## Cómo ejecutar localmente

Al ser un sitio estático sin dependencias de compilación, puedes abrir `index.html` directamente o levantar un servidor local ligero:

```bash
# Opción 1: Python 3
python3 -m http.server 8080

# Opción 2: Node.js (npx)
npx serve .
```

Luego abre `http://localhost:8080` en el navegador.

## Despliegue

Lista para subir directamente a cualquier plataforma de hosting estático:
- **Cloudflare Pages / Netlify / Vercel**: Directorio raíz `/`, sin comando de build.
- **GitHub Pages**: Publicar desde la rama principal (`main`) en la carpeta raíz (`/`).
