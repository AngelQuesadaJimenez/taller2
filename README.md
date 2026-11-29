# Alternadores y Arrancadores Río Segundo

Web comercial en español e inglés con venta y reparación de alternadores y arrancadores, catálogo, consultas por WhatsApp y mapa del taller en Alajuela. [Estado del dominio oficial](docs/PRODUCTION_RELEASE.md) · [CI en GitHub](https://github.com/AngelQuesadaJimenez/taller2/actions/workflows/ci.yml)

## Desarrollo

Requiere Node.js 22 y npm. Python 3 permite servir el export estático en local.

```sh
npm ci
npm run dev
```

Abrí [la vista de desarrollo](http://localhost:3000/). Para revisar el mismo formato que se publica:

```sh
npm run build
python -m http.server 4317 --bind 127.0.0.1 --directory out
```

Copiá [`.env.example`](.env.example) a `.env.local` para personalizar el entorno. `NEXT_PUBLIC_SITE_URL` determina el dominio canónico, el sitemap y los metadatos. Las parejas `NEXT_PUBLIC_MAP_TILE_URL` y `NEXT_PUBLIC_MAP_ATTRIBUTION`, y `NEXT_PUBLIC_MAP_IMAGERY_URL` y `NEXT_PUBLIC_MAP_IMAGERY_ATTRIBUTION`, son opcionales. Next.js incorpora esas variables públicas durante el build.

Los datos comerciales y el WhatsApp **8939-1999** se gestionan en [data/business.config.ts](data/business.config.ts). Las fotos publicadas están en [public/photos](public/photos). Los originales se conservan localmente porque algunos contienen metadatos de cámara y ubicación.

## Pull requests y CI

1. Partí de `main` al día y abrí una rama `feature/*`, `fix/*` o `chore/*`.
2. Publicá la rama y abrí un PR a `main`. Usá la plantilla para explicar cómo probarlo y adjuntar comparaciones visuales.
3. Revisá **Calidad y build** y **Playwright**. Resuelve las conversaciones y fusioná por squash cuando el cambio esté aprobado.

**Calidad y build** ejecuta `npm ci`, lint, TypeScript, pruebas unitarias, auditoría npm con umbral crítico y el export estático. **Playwright** prueba ese mismo artefacto en Chromium, con escritorio, móvil y comprobaciones de 320, 360, 375, 390, 428, 768, 1024, 1280, 1440 y 1920 px. Las comparaciones visuales versionadas usan 375, 768 y 1440 px. El informe HTML adjunta capturas de las secciones y el modal en claro y oscuro a 390 y 1440 px. Consultá la [auditoría de entrega](docs/QA_RELEASE_FINAL.md). Las teselas de prueba son locales y los enlaces de WhatsApp se verifican sin enviar mensajes. Axe cubre contraste y accesibilidad en los flujos de prueba. La validación manual sigue siendo necesaria para una auditoría WCAG completa.

```sh
npm run lint
npm run typecheck
npm run test:unit
npx playwright install chromium
npm test
```

Para ejecutar las pruebas contra el export, definí `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4317` con el servidor estático activo. Las comparaciones de píxeles usan Ubuntu 24.04 y el Chromium del lockfile. Aprobá el diff en GitHub antes de regenerar una referencia con `npx playwright test --project=visual --update-snapshots=changed` en ese entorno. Los PR comparan los PNG versionados y archivan el informe HTML durante siete días. Los fallos incluyen capturas y trazas.

## Producción y rollback

El dominio oficial previsto es `alternadorescr.com`, registrado en Namecheap. GitHub Actions construye y prueba el export. Cloudflare Pages Direct Upload puede publicar ese mismo artefacto en la cuenta del taller, primero en una vista previa y después en el dominio oficial. La guía documenta la activación, la protección del correo, el coste del plan Free y la recuperación de una versión anterior. [Estado y guía de producción](docs/PRODUCTION_RELEASE.md)

## Créditos y recursos

El mapa de calles usa [OpenStreetMap](https://www.openstreetmap.org/copyright) con atribución visible. La vista aérea solo se habilita al configurar una fuente con derechos comerciales verificados y su atribución. En ese caso, [OpenFreeMap](https://openfreemap.org/) suministra las etiquetas. Los costos y límites de producción se recogen en la [matriz operativa](docs/COSTOS_OPERATIVOS.md). El worker de MapLibre y su licencia se copian desde la dependencia durante el build. SINPE Móvil usa el [arte oficial del BCCR](https://www.bccr.fi.cr/content/dam/bccr/bccr-espanol/sistema-de-pagos/informacion-general/manual-marca-sinpe-movil.pdf). La tarjeta Tasa Cero muestra el [logotipo corporativo de BAC](https://www.baccredomatic.com/themes/custom/bac_theme/images/bac_logo.svg) y su [variante oficial en rojo oscuro](https://www.baccredomatic.com/themes/custom/bac_theme/images/bac_logo_dark_red.svg).
