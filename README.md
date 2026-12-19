# Alex The Kreator · Hoja de vida digital 2.0

Soy Edwar Alexander Villada Mártin, desarrollador Java Backend Junior en Bogotá. Presento mi experiencia, mi formación y dos casos de desarrollo individual. La trayectoria de marzo de 2021 a diciembre de 2026 incluye las prácticas realizadas mientras administraba la sede.

## Ejecución local

Abre `index.html` en un navegador moderno. Para probar un origen compartido entre páginas, ejecuta `python -m http.server 8000 --bind 127.0.0.1` desde la raíz y visita [la portada local](http://127.0.0.1:8000/). No se necesita un compilador ni instalar paquetes de frontend. En el protocolo de archivos, el navegador puede aislar el almacenamiento de cada página.

## Arquitectura y cambios

Conservé las rutas principales, la fotografía, los logos, el formulario y la navegación flotante. La versión 2.0 sitúa el perfil profesional y la hoja de vida en primer plano. Los antiguos acordeones de proyectos dan paso a páginas independientes. Uso HTML semántico, CSS y JavaScript clásico para que se pueda navegar desde el disco y desde un subdirectorio de GitHub Pages.

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `index.html` | Identidad, disponibilidad, indicadores y resumen de seis áreas. |
| `sobre-mi.html` | Perfil, formación, filosofía y tecnologías seleccionables. |
| `experiencia.html` | Línea de tiempo con detalles nativos y tabla de programas y estados. |
| `proyectos.html` | Acceso a los casos de estudio y a sus repositorios. |
| `proyectos/escape-planner.html` | Aplicación empresarial, diagrama por capas, seguridad y operación en AWS. |
| `proyectos/mascota-feliz.html` | Aplicación académica local con MySQL, JDBC y Tomcat. |
| `certificados.html` | Galería de cursos y formación complementaria sin soporte gráfico. |
| `contacto.html` | Correo, copia al portapapeles, redes, lectura del PDF y redacción de mensajes. |
| `styles.css`, `script.js` | Presentación, tema, menú móvil, lectura, selecciones y formulario. |
| `assets/js/` | Datos y lógica de certificados, catálogo de capturas reales. |
| `assets/img/`, `assets/icons/`, `assets/fonts/` | Fotografía, logos, favicon y fuentes WOFF2 con sus licencias OFL. |
| `assets/cv/edwar-alexander-villada-cv.pdf` | Único archivo enlazado para descargar o consultar el CV. |
| `sitemap.xml` | Ocho URL públicas canónicas. |

El encabezado y el pie son HTML estático en cada documento. Al modificar la navegación, actualiza los ocho archivos y conserva los prefijos `../` de los casos. Cada página define su título, descripción y Open Graph. Inicio y Perfil identifican a la misma persona con JSON-LD de tipo ProfilePage y Person.

## Diseño y accesibilidad

La portada combina un retrato con una órbita SVG decorativa y una retícula de indicadores. Poppins ExtraBold sustituye a Gilroy. La marca usa Bungee Shade, el texto DM Sans y la frase personal Caveat. Mantengo las fuentes locales para evitar solicitudes de terceros.

Las variables en `:root` y `.theme-dark` separan fondo, superficies, texto, controles y acentos. El script consulta `alex-theme` antes del primer pintado. Sin elección guardada sigue la preferencia del sistema. Si el navegador restringe el almacenamiento, el botón sigue funcionando en la página actual.

La barra se compacta en tablet. El menú admite Escape, indica su estado con aria-expanded y se cierra al salir. Hay salto al contenido, foco visible, etiquetas nativas y avisos de cambios para lectores de pantalla. La tabla admite desplazamiento en su propio contenedor. IntersectionObserver anima las secciones al entrar en pantalla. Con movimiento reducido se omiten las animaciones y el desplazamiento suave.

En Perfil y en la arquitectura de Escape Planner, cada botón con `data-uso` apunta a su texto mediante `aria-controls`. El estado `aria-pressed` identifica la selección. Los casos muestran el avance de lectura mediante un elemento progress.

## Documentos y capturas

Para añadir un curso, guarda el WebP completo en `assets/certificates/previews/` y el original en `assets/certificates/pdf/`. Ambos deben tener el mismo nombre base. Añade la ficha en `assets/js/certificates-data.js` con esta forma:

```js
{
    id: "cisco-cybersecurity",
    nombre: "Introduction to Cybersecurity",
    entidad: "Cisco Networking Academy",
    fecha: "2026-12-15",
    categorias: ["Ciberseguridad"]
}
```

El campo numérico `horas` es opcional. La fecha ISO permite ordenar de más reciente a más antiguo. La portada lee el primer registro. Revisa también los indicadores al incorporar cursos o proyectos. Los certificados documentan la finalización de cursos. Excel avanzado y Power BI avanzado figuran aparte hasta disponer de los originales.

`assets/js/certificates.js` combina categoría e institución. El visor usa la lista filtrada. Las flechas cambian de documento, + y - amplían o reducen, el porcentaje restablece el tamaño y Escape devuelve el foco a la miniatura. En pantalla táctil, desliza horizontalmente al 100 %. Al ampliar puedes desplazar el documento. Los PDF se solicitan al abrir o descargar.

En `assets/js/screens.js`, añade objetos con `src` y `alt` al arreglo del caso correspondiente. Revisa primero la privacidad y usa rutas relativas al caso. Las galerías vacías se mantienen ocultas.

## Contacto y privacidad

El formulario valida los campos y abre un borrador mediante `mailto`. El visitante confirma el envío en su aplicación de correo. Si el equipo no tiene cliente configurado, los campos permanecen disponibles. Copiar correo usa el portapapeles del navegador o selecciona la dirección para copiarla manualmente. El sitio no guarda mensajes.

## THE KREATOR FM

Uso una sola instancia de la [iFrame API oficial](https://developer.spotify.com/documentation/embeds/references/iframe-api) para las ocho páginas. La [playlist principal](https://open.spotify.com/playlist/2mG0ulfJL233WczJRvLp76) está en `assets/js/music-data.js`. La miniportada local es `assets/img/kreator-fm.png`; el contenido, la portada de Spotify y sus controles pertenecen al Embed. No guardo audio, credenciales ni tokens.

- Para cambiar la selección, edita el enlace público o URI de la primera playlist. Las entradas vacías se ignoran. Si configuras varias, el selector carga la elegida con `loadEntity`.
- Opcionalmente añade objetos con `title`, `artist`, `uri` (spotify:track: seguido del ID real) y `category` en `favoritas`. Si hay pistas válidas se elige una al iniciar la pestaña y se ofrece volver a la playlist. No se controla ni simula el orden aleatorio de la cola. En Perfil también se admiten `destacada` y `trackOfTheWeek` con nombre, artista y url.
- Al entrar se contacta a Spotify salvo si el visitante cerró el reproductor. Al recibir `ready` intento reproducir una vez si no se guardó pausa. Solo los eventos `playback_started` y `playback_update` confirman el estado. Sin confirmación aparece **Activar música**. Minimizar o pulsar Escape conserva el iframe. Cerrar lo destruye y permite volver a abrirlo sin arranque automático.
- En localStorage uso `fm-musica` para activa, pausa o cerrada, y `fm-ultima` para evitar repetir favoritas. En sessionStorage uso `fm-favorita`. El tema sigue en `alex-theme`. Si el almacenamiento está bloqueado, las preferencias pueden perderse al recargar.
- Spotify aplica sus políticas de privacidad y cookies. Puede ofrecer solo muestras, pedir inicio de sesión o restringir contenido según cuenta, región y navegador. El Embed no siempre informa la causa de una restricción; uso el aviso oficial, la opción de reintento ante fallos de carga y un enlace directo a Spotify.

### Spotify Premium opcional

Sin configurar nada se mantiene el Embed para invitados. Para habilitar canciones completas:

1. En [Spotify for Developers](https://developer.spotify.com/dashboard) configura una aplicación con Web API y Web Playback SDK. En modo desarrollo el titular necesita Premium y debes autorizar a cada usuario en User Management (hasta cinco). No equivale a acceso público ilimitado.
2. Registra exactamente `https://alex-the-kreator.github.io/portafolio-alex-martin/spotify-callback.html`. Para pruebas desde la raíz local agrega `http://127.0.0.1:8000/spotify-callback.html`. No uses file:// ni localhost.
3. Copia solo el Client ID público en `clientId` de `assets/js/music-data.js`. Nunca publiques el Client Secret. El botón se oculta si falta el ID o el origen no es compatible.
4. Abre The Kreator FM, pulsa **Conectar Spotify Premium**, autoriza en la ventana emergente y pulsa **Reproducir**. Spotify Connect usará este navegador como dispositivo de reproducción. Comprueba que pausar, minimizar, cambiar de página y reanudar no reinicien la lista.
5. **Desconectar Spotify** vuelve al Embed. Cerrar el reproductor o recargar termina la sesión local; no cierra tu cuenta en Spotify. Para retirar la autorización visita [las aplicaciones de tu cuenta](https://www.spotify.com/account/apps/).

En `assets/js/spotify-premium.js` uso OAuth con PKCE y los permisos `streaming` y `user-modify-playback-state`. Los tokens solo se mantienen en memoria. El SDK se carga al autorizar; si Spotify no permite la reproducción, se ofrecen muestras. La reproducción completa requiere una cuenta Premium autorizada, un navegador compatible y acceso al contenido.

### Navegación y pruebas

Desde la raíz del repositorio, sirve los archivos por HTTP (por ejemplo, `py -m http.server 8000 --bind 127.0.0.1` en Windows con Python) y abre http://127.0.0.1:8000/. Prueba la reproducción y la pausa desde la barra compacta, el cierre, la recarga, la navegación interna y los botones atrás y adelante. Prueba también con reproducción automática restringida y con el dominio de Spotify bloqueado.

En HTTP(S), `script.js` usa Fetch e History para cambiar encabezado, contenido, pie y metadatos sin desconectar el reproductor. Las páginas conservan su HTML independiente, su URL y sus enlaces relativos. Al cambiar de página limpio los observadores y eventos globales y vuelvo a iniciar los componentes locales. El formulario no guarda borradores al salir de Contacto. Los PDF, descargas y enlaces externos mantienen la navegación normal. Con `file://`, sin JavaScript, al recargar, abrir otra pestaña o si falla la navegación parcial, no hay continuidad del audio entre documentos.

## Comprobación y publicación manual

1. Prueba enlaces y descargas desde la raíz y desde ambos casos. Cambia de tema y recarga. Comprueba el menú con teclado y las páginas a 320, 390, 768, 1024, 1140 y 1440 px.
2. Filtra por varios criterios, prueba una combinación sin resultados y limpia los filtros. Abre cada certificado, verifica el PDF, el zoom, el gesto táctil y el retorno del foco.
3. Revisa los cambios de Git. Incluye los documentos de las rutas públicas, el código, las fuentes y las licencias. Deja fuera los ajustes del IDE y la carpeta de origen duplicada `assets/recursos-portafolio-alex/`. Confirma que los datos personales de los documentos pueden hacerse públicos.
4. Cuando decidas publicar, integra la rama de trabajo en `master` y sube los cambios al repositorio. En Settings → Pages, revisa que la fuente de publicación apunte a la rama `master` y a `/ (root)`.
5. Comprueba [la URL pública](https://alex-the-kreator.github.io/portafolio-alex-martin/) y los enlaces a documentos. Si cambia el dominio, actualiza las URL absolutas del sitemap, las etiquetas canónicas, Open Graph y JSON-LD.

La publicación es una operación manual. Ningún script del sitio despliega cambios.


