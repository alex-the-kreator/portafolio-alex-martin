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

El módulo se comparte entre las ocho páginas mediante `assets/css/music-player.css`, `assets/js/music-data.js` y `assets/js/spotify-player.js`. Behind the Code, en Perfil, presenta las playlists y canciones del mismo catálogo.

Para habilitar una playlist, añade su URL pública de Spotify en `music-data.js`. El identificador se toma de la URL. Si indicas un `id` de Spotify, debe coincidir con la URL. Para añadir la canción destacada o Track of the Week, configura un objeto con `nombre`, `artista` y `url` de tipo track. Las entradas pendientes quedan fuera de la interfaz.

La [iFrame API de Spotify](https://developer.spotify.com/documentation/embeds/references/iframe-api) se solicita al expandir el reproductor con un catálogo disponible. Crea el Embed oficial y permite cambiar de playlist con `loadEntity`. La reproducción empieza desde los controles de Spotify. Minimizar mantiene la sesión de la página y cerrar elimina el iframe. Si Spotify tarda o falla, se ofrece reintentar o abrir Spotify directamente.

Al cargar el Embed, el navegador se comunica con Spotify y aplica sus políticas de privacidad y cookies. La disponibilidad y la reproducción dependen de Spotify, la cuenta, la región y el navegador. El sitio funciona en GitHub Pages con enlaces relativos y archivos estáticos.

Cada enlace del portafolio carga un documento HTML independiente. Al salir de la página se libera el reproductor y termina la reproducción. History API por sí sola no mantiene el iframe. Para conservarlo haría falta interceptar enlaces, cargar contenido y reinicializar la navegación accesible, el foco, los metadatos y los componentes de cada página.

## Comprobación y publicación manual

1. Prueba enlaces y descargas desde la raíz y desde ambos casos. Cambia de tema y recarga. Comprueba el menú con teclado y las páginas a 320, 390, 768, 1024, 1140 y 1440 px.
2. Filtra por varios criterios, prueba una combinación sin resultados y limpia los filtros. Abre cada certificado, verifica el PDF, el zoom, el gesto táctil y el retorno del foco.
3. Revisa los cambios de Git. Incluye los documentos de las rutas públicas, el código, las fuentes y las licencias. Deja fuera los ajustes del IDE y la carpeta de origen duplicada `assets/recursos-portafolio-alex/`. Confirma que los datos personales de los documentos pueden hacerse públicos.
4. Cuando decidas publicar, integra la rama de trabajo en `master` y sube los cambios al repositorio. En Settings → Pages, revisa que la fuente de publicación apunte a la rama `master` y a `/ (root)`.
5. Comprueba [la URL pública](https://alex-the-kreator.github.io/portafolio-alex-martin/) y los enlaces a documentos. Si cambia el dominio, actualiza las URL absolutas del sitemap, las etiquetas canónicas, Open Graph y JSON-LD.

La publicación es una operación manual. Ningún script del sitio despliega cambios.


