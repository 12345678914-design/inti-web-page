# Página de Inti OS

Página de presentación de **Inti OS 2.0**: beneficios, privacidad (sin
telemetría), rendimiento y descarga de la ISO desde SourceForge.

Al desplazarse, el sol sale tras las montañas, cruza el cielo y se pone; al
subir, vuelve atrás. Al anochecer aparece la descarga destacada.

Hecha con **TypeScript + Vite**, sin frameworks ni dependencias en tiempo de
ejecución (unos 5 KB de JavaScript). Respeta «reducir movimiento» del sistema.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # comprueba tipos y genera dist/
npm run preview    # sirve dist/ para revisarla
```

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | Contenido y secciones |
| `terminos.html` | Términos y condiciones |
| `src/opiniones.ts` | Opiniones de usuarios (solo reales, con enlace a la fuente) |
| `public/capturas/` | Captura real del escritorio (QEMU, ISO 2.0) |
| `src/escena.ts` | Sol, cielo y frases según el desplazamiento |
| `src/estrellas.ts` | Cielo estrellado (canvas) |
| `src/main.ts` | Barra, apariciones y botón «Copiar» de la suma SHA-256 |
| `src/style.css` | Estilos |

## Despliegue

- **GitHub Pages:** `.github/workflows/desplegar.yml` publica cada push a
  `main`. Hay que activarlo una vez en *Settings → Pages → Source: GitHub
  Actions*.
- **Vercel / Netlify / Cloudflare Pages:** importar el repositorio; orden
  `npm run build`, carpeta `dist`.
- **Cualquier servidor:** copiar el contenido de `dist/` (rutas relativas).

## Opiniones

La sección muestra una invitación a opinar en SourceForge hasta que haya
opiniones reales. Para mostrarlas, añádelas a `OPINIONES` en
`src/opiniones.ts` con su enlace de origen. **No se inventan opiniones:**
los testimonios falsos son publicidad engañosa.

## Al publicar una ISO nueva

Actualiza en `index.html` el enlace de descarga, el tamaño y la suma SHA-256
(`sha256sum inti-os-*.iso`).
