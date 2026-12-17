/* Valido los enlaces del catálogo y envío a Spotify solo el tipo y el ID. */
function recursoSpotify(url, tipo) {
    const patron = new RegExp("^https://open\\.spotify\\.com/" + tipo + "/([A-Za-z0-9]{22})/?(?:[?#].*)?$");
    const id = patron.exec(url)?.[1];
    return id ? { id, uri: "spotify:" + tipo + ":" + id, url: "https://open.spotify.com/" + tipo + "/" + id } : null;
}

const listasFM = kreatorMusic.playlists.flatMap(lista => {
    const recurso = recursoSpotify(lista.url, "playlist");
    return recurso && (!lista.id || lista.id === recurso.id) ? [{ ...lista, ...recurso }] : [];
});

/* Comparto una sola carga de la API. Si falla, el próximo intento puede volver a pedirla. */
let apiSpotify;
function cargarSpotify() {
    if (!apiSpotify) {
        apiSpotify = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            function error() {
                clearTimeout(plazo);
                delete window.onSpotifyIframeApiReady;
                script.remove();
                reject(new Error("No se pudo cargar Spotify"));
            }
            const plazo = setTimeout(error, 10000);
            window.onSpotifyIframeApiReady = api => {
                clearTimeout(plazo);
                delete window.onSpotifyIframeApiReady;
                resolve(api);
            };
            script.src = "https://open.spotify.com/embed/iframe-api/v1";
            script.async = true;
            script.onerror = error;
            document.head.append(script);
        }).catch(error => {
            apiSpotify = null;
            throw error;
        });
    }
    return apiSpotify;
}

function enlaceSpotify(texto, url) {
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.className = "inline-link";
    enlace.textContent = texto;
    return enlace;
}

function mostrarCatalogoMusical() {
    const catalogo = document.querySelector("[data-music-editorial]");
    if (!catalogo) return;

    if (listasFM.length) {
        const titulo = document.createElement("h3");
        titulo.textContent = "Mis playlists";
        const lista = document.createElement("ul");
        for (const item of listasFM) {
            const fila = document.createElement("li");
            fila.append(enlaceSpotify(item.nombre, item.url), " · " + item.descripcion);
            lista.append(fila);
        }
        catalogo.append(titulo, lista);
    }
    for (const [titulo, cancion] of [["Canción destacada", kreatorMusic.destacada], ["Track of the Week", kreatorMusic.trackOfTheWeek]]) {
        const recurso = recursoSpotify(cancion?.url, "track");
        if (!recurso || !cancion.nombre || !cancion.artista) continue;
        const etiqueta = document.createElement("h3");
        etiqueta.textContent = titulo;
        catalogo.append(etiqueta, enlaceSpotify(cancion.nombre + " · " + cancion.artista, recurso.url));
    }
    catalogo.hidden = !catalogo.childElementCount;
}

function montarKreatorFM() {
    const modulo = document.createElement("aside");
    modulo.className = "music-player";
    modulo.setAttribute("aria-label", "THE KREATOR FM");
    modulo.innerHTML = `
        <button class="fm-launch" type="button" aria-expanded="false" aria-controls="fm-panel">
            <span class="fm-note" aria-hidden="true">♫</span>
            <strong>THE KREATOR FM</strong>
            <span class="fm-dot" aria-hidden="true"></span>
            <span class="sr-only fm-launch-state">Abrir</span>
            <span aria-hidden="true">+</span>
        </button>
        <section class="fm-panel" id="fm-panel" aria-labelledby="fm-title" hidden>
            <header class="fm-header">
                <div>
                    <p class="eyebrow">Soundtrack.exe</p>
                    <h2 id="fm-title" tabindex="-1">THE KREATOR FM</h2>
                </div>
                <button class="fm-icon-button fm-minimize" type="button" aria-label="Minimizar reproductor" title="Minimizar">−</button>
                <button class="fm-icon-button fm-close" type="button" aria-label="Cerrar y detener reproductor" title="Cerrar y detener">×</button>
            </header>
            <p class="fm-tagline">Good code. Loud music.</p>
            <div class="fm-controls" hidden>
                <label>Playlist <select class="fm-select"></select></label>
                <div class="fm-selection"><span aria-hidden="true"></span><p></p></div>
                <div class="fm-embed"></div>
                <button type="button" class="fm-retry" hidden>Reintentar conexión</button>
            </div>
            <p class="fm-status" role="status"></p>
            <div class="fm-links"></div>
        </section>`;
    document.body.append(modulo);

    const buscar = selector => modulo.querySelector(selector);
    const boton = buscar(".fm-launch");
    const panel = buscar(".fm-panel");
    const titulo = buscar("#fm-title");
    const estado = buscar(".fm-status");
    const seleccionar = buscar(".fm-select");
    const seleccion = buscar(".fm-selection");
    const embed = buscar(".fm-embed");
    const reintentar = buscar(".fm-retry");
    const alternativa = enlaceSpotify("Abrir playlist en Spotify ↗", kreatorMusic.perfil);
    alternativa.hidden = true;
    buscar(".fm-links").append(enlaceSpotify("Mi perfil de Spotify ↗", kreatorMusic.perfil), alternativa);

    let sesion = null;
    let controlador = null;
    let plazo;

    for (const item of listasFM) {
        seleccionar.add(new Option(item.nombre, item.id));
    }
    buscar(".fm-controls").hidden = !listasFM.length;

    function fijarEstado(texto, activo = false) {
        if (estado.textContent !== texto) estado.textContent = texto;
        buscar(".fm-launch-state").textContent = "Abrir. " + texto;
        modulo.classList.toggle("fm-playing", activo);
    }

    function liberarEmbed() {
        sesion = null;
        clearTimeout(plazo);
        const anterior = controlador;
        controlador = null;
        try {
            anterior?.destroy();
        } catch {
            /* El iframe se retira incluso si Spotify ya liberó el controlador. */
        }
        embed.replaceChildren();
    }

    function mostrarError() {
        liberarEmbed();
        seleccionar.disabled = false;
        reintentar.hidden = false;
        fijarEstado("Spotify no pudo cargar el reproductor. Puedes reintentar o abrir la playlist directamente.");
    }

    async function cargarLista() {
        const item = listasFM[seleccionar.selectedIndex];
        if (!item) return;
        seleccion.querySelector("span").textContent = item.icono;
        seleccion.querySelector("p").textContent = item.categoria + " · " + item.descripcion;
        seleccion.style.setProperty("--playlist-accent", item.acento);
        alternativa.href = item.url;
        alternativa.hidden = false;
        reintentar.hidden = true;
        fijarEstado("Cargando Spotify…");

        if (controlador) {
            try {
                controlador.pause();
                controlador.loadEntity(item.uri);
                fijarEstado("Playlist seleccionada. Usa los controles de Spotify.");
            } catch {
                mostrarError();
            }
            return;
        }

        /* Al cerrar, descarto las respuestas que correspondían al Embed anterior. */
        const solicitud = {};
        sesion = solicitud;
        seleccionar.disabled = true;
        try {
            const api = await cargarSpotify();
            if (sesion !== solicitud) return;
            const destino = document.createElement("div");
            embed.replaceChildren(destino);
            plazo = setTimeout(mostrarError, 12000);
            api.createController(destino, {
                uri: item.uri,
                width: "100%",
                height: 152
            }, nuevo => {
                if (sesion !== solicitud) {
                    nuevo.destroy();
                    return;
                }
                controlador = nuevo;
                nuevo.addListener("ready", () => {
                    if (sesion !== solicitud) return;
                    clearTimeout(plazo);
                    seleccionar.disabled = false;
                    fijarEstado("Listo. Usa los controles de Spotify.");
                });
                nuevo.addListener("playback_update", evento => {
                    if (sesion !== solicitud || typeof evento.data?.isPaused !== "boolean") return;
                    const { isPaused, isBuffering, playingURI } = evento.data;
                    if (isBuffering) fijarEstado("En espera de Spotify…");
                    else if (!isPaused && playingURI) fijarEstado("Reproduciendo en Spotify.", true);
                    else fijarEstado("Spotify en pausa.");
                });
            });
        } catch {
            if (sesion === solicitud) mostrarError();
        }
    }

    function contraer(detener = false) {
        panel.hidden = true;
        boton.hidden = false;
        boton.setAttribute("aria-expanded", "false");
        if (detener) {
            liberarEmbed();
            fijarEstado(listasFM.length ? "Reproductor detenido." : "Perfil de Spotify disponible.");
        }
        boton.focus();
    }

    boton.addEventListener("click", () => {
        panel.hidden = false;
        boton.setAttribute("aria-expanded", "true");
        boton.hidden = true;
        titulo.focus();
        if (listasFM.length && !sesion) cargarLista();
    });
    buscar(".fm-minimize").addEventListener("click", () => contraer());
    buscar(".fm-close").addEventListener("click", () => contraer(true));
    seleccionar.addEventListener("change", () => {
        if (!controlador) liberarEmbed();
        cargarLista();
    });
    reintentar.addEventListener("click", cargarLista);
    modulo.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && !panel.hidden) contraer(true);
    });
    window.addEventListener("pagehide", () => {
        liberarEmbed();
        if (!panel.hidden) {
            panel.hidden = true;
            boton.hidden = false;
            boton.setAttribute("aria-expanded", "false");
        }
        fijarEstado(listasFM.length ? "Reproductor detenido." : "Perfil de Spotify disponible.");
    });
    fijarEstado(listasFM.length ? "Reproductor disponible." : "Perfil de Spotify disponible.");
}

mostrarCatalogoMusical();
montarKreatorFM();
