# SEMTA — Sitio web público

Sitio institucional de SEMTA construido con Next.js 16 (App Router, Turbopack), TypeScript, React 19 y Tailwind CSS 3. Incluye proyectos públicos, biblioteca, cursos, verificación de certificados, agenda, contacto y acceso al agente de reservas de Casa SEMTA.

## Relación con los otros sistemas

- SEMTA central administra los datos y decide qué proyectos y libros son públicos.
- Firestore conserva los datos del sistema central. Los servicios públicos del sitio filtran el contenido que pueden mostrar.
- El proyecto del agente es la fuente de las funciones de Supabase. El sitio consume sus contratos; no debe publicar copias alternativas de esas funciones.
- `/reservas` ofrece el chat del agente. `/reservar` envía una solicitud de contacto: no confirma ni aprueba automáticamente una reserva.
- La verificación de certificados enlaza al verificador público de SEMTA central.

### Qué viene de dónde

| Dato en el sitio | Fuente | Cómo |
| --- | --- | --- |
| Proyectos, municipios, comunidades, tipos, financiadores | Firestore (SEMTA central) | Servidor, revalidación 60 s; solo `esPublico` |
| Noticias, biblioteca, cursos | Firestore (SEMTA central) | Servidor; solo lo publicado |
| Contacto y redes del pie de página | Firestore `configuracion_sitio` | Servidor; si falta, usa `src/data/footer.ts` |
| Precios de los espacios de Casa SEMTA | Firestore `config/tarifas` | Se combinan con nombres y descripciones de `src/data/espaciosReserva.ts` |
| Mensajes de contacto y boletín | Firestore (escritura) | Acciones de servidor con Firebase Admin |
| Chat de reservas (texto, opciones y voz) | Agente: función `chat-web` | Crea la reserva que SEMTA central revisa y aprueba |
| Estado, QR de pago y comprobante | Agente: `estado-reserva`, `obtener-reserva`, `obtener-qr-pago`, `registrar-comprobante` | Direcciones en `src/lib/services/funcionesAgente.ts` |
| Foto del comprobante | Cloudinary (carpeta `semta/reservas/comprobantes`) | `src/lib/services/imageUploadService.ts` |
| Organigrama, transparencia, aliados, textos de Casa SEMTA, cifras históricas | `src/data` (contenido editorial) | SEMTA central no tiene módulos para estos datos; se editan en el código |

Las noticias de `src/data/noticias.ts` solo se muestran si SEMTA central no tiene ninguna publicada.

### Reservas: voz y reCAPTCHA

- La voz usa el dictado y la lectura del navegador (sin costo). Cada frase dicha se envía como un mensaje del chat. Brave no tiene dictado y muestra un aviso.
- Cada mensaje enviado pide un token de reCAPTCHA v3 (acción `chat`); el agente lo verifica con su clave secreta. Cargar la página o mover el mouse no gasta cuota.
- Cuota gratis: 10.000 verificaciones al mes. Si se supera, Google deja pasar los mensajes (puntaje fijo de 0,9) y el chat no se cae.
- El micrófono se apaga solo: dos silencios seguidos, 20 frases seguidas (`FRASES_MAX`), al cambiar de pestaña o al registrar la reserva. El ruido de menos de 2 letras no se envía.
- La persona nunca ve mensajes técnicos: `mensajeDeRechazo` traduce 403, 429 y 5xx a textos en español.

## Organización

- `src/app`: páginas, metadatos, rutas y acciones de servidor.
- `src/components`: componentes visuales compartidos y componentes por funcionalidad.
- `src/lib/firebase`: acceso a datos y adaptación de documentos para el sitio.
- `src/lib/services`: transporte e integración con el agente.
- `src/data`: contenido editorial y datos estáticos.
- `test`: pruebas con persistencia y transporte simulados; no deben escribir datos de producción.

Las lecturas del catálogo mantienen su revalidación de 60 segundos. Los nombres de municipios, cooperantes y tipos se consultan en el servidor con una caché de una hora; solo se envían al cliente los nombres correspondientes a proyectos públicos, no los catálogos completos. El parámetro del filtro de proyectos se interpreta en un componente cliente bajo Suspense para conservar el contenido del catálogo renderizado en servidor.

## Desarrollo y validación

Con las dependencias instaladas:

```sh
npm run dev
npm run typecheck
npm run lint
npm run format:check
npm test -- --maxWorkers=1
npm run test:coverage
npm run build
```

Estado al 25/12/2026 (Next.js 16, React 19, Firebase 13): 647 pruebas en verde (53 archivos); `npm audit --omit=dev` sin avisos; cobertura del 90 % de líneas y 80 % de ramas (sin contar `src/app` ni `src/data`); tipos, lint y formato sin avisos. Para acelerar, la suite se puede dividir: `npx vitest run --shard=1/8` … `--shard=8/8`.

La configuración local se prepara a partir de `.env.example` y `.env.local.example`. Las credenciales privadas de Firebase pertenecen al servidor y no deben usar el prefijo `NEXT_PUBLIC_`, incluirse en el repositorio ni copiarse a informes.

Contacto y boletín solo confirman éxito si finaliza la persistencia. Si Firebase Admin no está configurado, devuelven un error recuperable y la interfaz conserva los datos. Las pruebas de interfaz simulan explícitamente sus respuestas; las pruebas de las acciones comprueban también el fallo de configuración y de escritura.

Las tipografías se gestionan con `next/font`; su primera compilación requiere conectividad para obtenerlas. No se incorporan dependencias nuevas para las correcciones de diseño.

## Contenido editorial

Las fechas de la agenda deben corresponder a actividades reales. Las actividades cuya fecha ya pasó se identifican como históricas; no se deben renovar fechas o presentar inscripciones abiertas sin información confirmada.

## Procedencia

El proyecto partió de la plantilla Finwise de Next.js y Tailwind CSS. Se conserva la atribución y la licencia MIT de la plantilla original.