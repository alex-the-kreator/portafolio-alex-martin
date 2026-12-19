/* Valido los enlaces del catálogo y envío a Spotify solo el tipo y el ID. */
function recursoSpotify(url, tipo) {
    const patron = new RegExp("^https://open\\.spotify\\.com/" + tipo + "/([A-Za-z0-9]{22})/?(?:[?#].*)?$");
    const id = patron.exec(url)?.[1] || new RegExp("^spotify:" + tipo + ":([A-Za-z0-9]{22})$").exec(url)?.[1];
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

/* Conservo la selección al cambiar de página sin modificar el audio. */
let discosFM = kreatorMusic.portadas;
let portadaElegida;
function montarRockola() {
    const caja = document.querySelector(".jukebox");
    if (!caja || !discosFM.length) return;
    const buscar = selector => caja.querySelector(selector);
    const carrete = buscar(".jukebox-reel");
    const funda = buscar(".jukebox-sleeve");
    const enlace = buscar(".jukebox-actions a");
    const grande = buscar(".jukebox-stage");
    const escuchar = buscar(".jukebox-actions button");
    const total = discosFM.length;
    let indice = Math.max(0, discosFM.findIndex(d => d.id === portadaElegida));
    const ajustar = n => ((n % total) + total) % total;
    const numero = n => String(n).padStart(2, "0");
    const respaldo = new URL("assets/img/kreator-fm.png", baseSitio).href;
    function usarRespaldo() {
        if (this.src !== respaldo) this.src = respaldo;
    }
    funda.onerror = usarRespaldo;
    /* La tira contiene una entrada por canción. Solo cargo las imágenes cercanas. */
    carrete.replaceChildren();
    const casillas = discosFM.map((disco, i) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.title = disco.nombre + " · " + disco.artista;
        boton.setAttribute("aria-label", "Reproducir " + boton.title);
        const imagen = new Image();
        imagen.alt = "";
        imagen.loading = "lazy";
        imagen.onerror = usarRespaldo;
        imagen.src = disco.imagen;
        boton.append(imagen);
        boton.onclick = () => {
            elegir(i);
            reproducirSeleccion();
        };
        carrete.append(boton);
        return boton;
    });
    function reproducirSeleccion() {
        document.dispatchEvent(new CustomEvent("fm:seleccionar", { detail: discosFM[indice].id }));
    }
    escuchar.onclick = reproducirSeleccion;
    function centrar() {
        const activo = casillas[indice];
        carrete.scrollLeft = activo.offsetLeft - (carrete.clientWidth - activo.offsetWidth) / 2;
    }
    window.addEventListener("resize", centrar, { signal: pagina.signal });
    function elegir(n) {
        indice = ajustar(n);
        const disco = discosFM[indice];
        portadaElegida = disco.id;
        funda.src = disco.imagen;
        buscar(".jukebox-info strong").textContent = disco.nombre;
        buscar(".jukebox-info span").textContent = disco.artista;
        buscar(".jukebox-count").textContent = numero(indice + 1) + " / " + numero(total);
        enlace.href = "https://open.spotify.com/track/" + disco.id;
        casillas.forEach((boton, i) => {
            boton.tabIndex = i === indice ? 0 : -1;
            boton.setAttribute("aria-pressed", i === indice);
        });
        centrar();
        grande.setAttribute("aria-label", "Reproducir " + disco.nombre);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
            funda.animate([{ transform: "translateX(12%)", opacity: .6 }, { transform: "none", opacity: 1 }], { duration: 320 });
        }
    }
    caja.querySelectorAll("[data-step]").forEach(b => {
        b.disabled = total < 2;
        b.onclick = () => elegir(indice + Number(b.dataset.step));
    });
    caja.onkeydown = e => {
        if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        elegir(indice + (e.key === "ArrowLeft" ? -1 : 1));
        if (carrete.contains(e.target)) buscar('[aria-pressed="true"]').focus();
    };
    let inicio;
    let arrastre = false;
    grande.onpointerdown = e => {
        arrastre = false;
        inicio = e.clientX;
        grande.setPointerCapture(e.pointerId);
    };
    grande.onpointerup = e => {
        const distancia = e.clientX - inicio;
        arrastre = Math.abs(distancia) > 35;
        if (arrastre) elegir(indice + (distancia < 0 ? 1 : -1));
    };
    grande.onclick = e => {
        if (!arrastre || !e.detail) reproducirSeleccion();
    };
    caja.hidden = false;
    elegir(indice);
}

function mostrarCatalogoMusical() {
    montarRockola();
    const catalogo = document.querySelector("[data-music-editorial]");
    if (!catalogo) return;
    catalogo.replaceChildren();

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


/* Elijo una favorita por pestaña, sin alterar la cola de la playlist. */
function favoritaDeSesion() {
    const pistas = kreatorMusic.favoritas.flatMap(pista => {
        const recurso = recursoSpotify(pista.uri, "track");
        return recurso && pista.title && pista.artist
            ? [{ ...recurso, nombre: pista.title + " · " + pista.artist }] : [];
    });
    if (!pistas.length) return null;
    let anterior;
    try {
        const guardada = sessionStorage.getItem("fm-favorita");
        const misma = pistas.find(p => p.id === guardada);
        if (misma) return misma;
        anterior = localStorage.getItem("fm-ultima");
    } catch { /* La selección también funciona sin almacenamiento. */ }
    const distintas = pistas.filter(p => p.id !== anterior);
    const opciones = distintas.length ? distintas : pistas;
    const elegida = opciones[Math.floor(Math.random() * opciones.length)];
    try {
        sessionStorage.setItem("fm-favorita", elegida.id);
        localStorage.setItem("fm-ultima", elegida.id);
    } catch { /* Sin almacenamiento no puedo evitar repeticiones entre visitas. */ }
    return elegida;
}

function montarKreatorFM() {
    const recursos = [...listasFM];
    const favorita = favoritaDeSesion();
    if (favorita) recursos.unshift(favorita);
    const modulo = document.createElement("aside");
    modulo.className = "music-player";
    modulo.setAttribute("aria-label", "THE KREATOR FM");
    modulo.innerHTML = `
        <div class="fm-mini">
            <button class="fm-launch" type="button" aria-label="Abrir The Kreator FM" aria-expanded="false" aria-controls="fm-panel">
                <img class="fm-cover" width="40" height="40" alt="">
                <strong>THE KREATOR FM</strong>
                <span class="fm-dot" aria-hidden="true"></span>
                <span class="sr-only fm-launch-state"></span>
                <span class="fm-list" aria-hidden="true">Ver lista</span>
            </button>
            <button class="fm-mini-action" type="button" hidden></button>
        </div>
        <section class="fm-panel" id="fm-panel" aria-labelledby="fm-title" inert>
            <header class="fm-header">
                <img class="fm-cover" width="64" height="64" alt="">
                <div>
                    <p class="eyebrow">SOUNDTRACK.EXE</p>
                    <h2 id="fm-title" tabindex="-1">THE KREATOR FM</h2>
                </div>
                <button class="fm-icon-button fm-minimize" type="button" aria-label="Minimizar reproductor">−</button>
                <button class="fm-icon-button fm-close" type="button" aria-label="Cerrar y pausar">×</button>
            </header>
            <p class="fm-tagline">Good code, loud music</p>
            <div class="fm-account" hidden>
                <button type="button" class="fm-action fm-connect">Conectar Spotify Premium</button>
                <p class="fm-notice" role="status">Sin iniciar sesión puedes escuchar muestras.</p>
            </div>
            <label class="fm-source" hidden>Selección <select class="fm-select"></select></label>
            <div class="fm-embed"></div>
            <div class="fm-devices" hidden></div>
            <div class="fm-tracks" hidden aria-label="Canciones de la playlist"></div>
            <p class="fm-status" role="status"></p>
            <div class="fm-links">
                <button class="fm-action" type="button" hidden></button>
            </div>
        </section>`;
    modulo.querySelectorAll(".fm-cover").forEach(img => {
        img.src = new URL("assets/img/kreator-fm.png", baseSitio);
    });
    document.body.append(modulo);
    const buscar = selector => modulo.querySelector(selector);
    const mini = buscar(".fm-mini");
    const abrir = buscar(".fm-launch");
    const panel = buscar(".fm-panel");
    const embed = buscar(".fm-embed");
    const lista = buscar(".fm-list");
    const equipos = buscar(".fm-devices");
    const canciones = buscar(".fm-tracks");
    const portada = new URL("assets/img/kreator-fm.png", baseSitio).href;
    let inicioPendiente = true;
    const selector = buscar(".fm-select");
    const accion = buscar(".fm-links .fm-action");
    const conectar = buscar(".fm-connect");
    const aviso = buscar(".fm-notice");
    const fuente = buscar(".fm-source");
    const rapida = buscar(".fm-mini-action");
    const estado = buscar(".fm-status");
    /* Los dos tamaños del reproductor comparten la misma cola y sesión. */
    for (const boton of [accion, rapida]) {
        for (const direccion of ["anterior", "siguiente"]) {
            const salto = document.createElement("button");
            salto.type = "button";
            salto.className = "fm-icon-button fm-skip";
            salto.hidden = true;
            salto.dataset.salto = direccion;
            salto.setAttribute("aria-label", "Canción " + direccion);
            salto.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M5 5v14l11-7zM17 5h2v14h-2z"/></svg>';
            salto.addEventListener("click", () => cambiarPista(direccion));
            if (direccion === "anterior") boton.before(salto);
            else boton.after(salto);
        }
    }
    const enlace = enlaceSpotify("Abrir en Spotify ↗", recursos[0]?.url || "");
    enlace.hidden = !recursos.length;
    buscar(".fm-links").append(enlace);
    recursos.forEach(item => selector.add(new Option(item.nombre, item.uri)));
    buscar(".fm-source").hidden = recursos.length < 2;

    let modo = "inicio";
    let premium;
    let sesion;
    let controlador;
    let plazo;

    function mostrar(nuevo, texto) {
        const suena = nuevo === "sonando";
        const cambio = modo !== nuevo;
        modo = nuevo;
        if (estado.textContent !== texto) estado.textContent = texto;
        buscar(".fm-launch-state").textContent = "Abrir. " + texto;
        if (!cambio) return;
        modulo.classList.toggle("fm-playing", suena);
        modulo.dataset.estado = modo;
        const etiqueta = { sonando: "Pausar", activar: "Activar música", pausa: "Reanudar", lista: "Reproducir",
            error: "Reintentar", espera: "Cancelar" }[modo];
        accion.hidden = !etiqueta;
        rapida.hidden = !etiqueta || modo === "error";
        lista.hidden = Boolean(premium?.player);
        if (etiqueta) {
            accion.textContent = etiqueta;
            rapida.textContent = suena ? "Ⅱ" : modo === "espera" ? "■" : modo === "activar" ? "▶ Activar" : "▶";
            rapida.setAttribute("aria-label", etiqueta);
        }
        modulo.querySelectorAll(".fm-skip").forEach(b => {
            b.hidden = !premium?.player;
            b.disabled = !["sonando", "pausa"].includes(modo);
        });
    }

    function liberar() {
        sesion = null;
        clearTimeout(plazo);
        try { controlador?.pause(); } catch { /* El iframe puede haberse desconectado. */ }
        try { controlador?.destroy(); } catch { /* Retiro también el contenedor local. */ }
        controlador = null;
        embed.replaceChildren();
    }

    function errorCarga() {
        liberar();
        mostrar("error", "No se pudo cargar Spotify. Revisa tu conexión o abre la selección en Spotify.");
    }

    function pausar() {
        inicioPendiente = false;
        clearTimeout(plazo);
        try {
            mostrar("pausando", "Pausando…");
            plazo = setTimeout(() => {
                /* Conservo la pista y la posición incluso si Spotify tarda en responder. */
                mostrar("activar", "Spotify no confirmó la pausa. Usa sus controles para comprobarla.");
            }, 4000);
            controlador.pause();
        } catch { errorCarga(); }
    }

    /* No doy por hecho que play() haya sonado. Espero los eventos del Embed. */
    function reproducir(manual) {
        clearTimeout(plazo);
        mostrar("espera", "Esperando a Spotify…");
        const sinConfirmar = () => {
            mostrar("activar", manual
                ? "Prueba el botón de Spotify. La disponibilidad depende de tu cuenta y región."
                : "Activa la música cuando quieras.");
        };
        plazo = setTimeout(sinConfirmar, manual ? 4500 : 2500);
        try {
            /* resume también inicia una selección nueva sin reiniciar una pista pausada. */
            if (manual) controlador.resume();
            else controlador.play();
        } catch {
            clearTimeout(plazo);
            sinConfirmar();
        }
    }

    function confirmar() {
        if (modo === "pausando") return;
        clearTimeout(plazo);
        mostrar("sonando", "Reproduciendo en Spotify.");
    }

    /* Si el navegador exige interacción, reintento en el primer gesto sin
       interferir con una pausa ni con los botones del reproductor. */
    function desbloquear(evento) {
        if (!inicioPendiente || !controlador || premium?.player || modo === "carga") return;
        if (evento.target.closest?.(".jukebox")) return;
        if (evento.target.closest?.(".music-player") && !evento.target.closest(".fm-launch")) return;
        if (evento.type === "keydown" && (evento.repeat || evento.ctrlKey || evento.altKey || evento.metaKey)) return;
        if (!["espera", "activar"].includes(modo)) return;
        inicioPendiente = false;
        reproducir(true);
    }
    document.addEventListener("pointerup", desbloquear, true);
    document.addEventListener("click", desbloquear, true);
    document.addEventListener("keydown", desbloquear, true);

    function actualizar({ data }) {
        if (typeof data?.isPaused !== "boolean") return;
        /* Si el embed ofrece una muestra, el enlace lleva a la pista, no al inicio de la lista. */
        const pista = recursoSpotify(data.playingURI, "track");
        if (!data.isPaused && !data.isBuffering && data.position > 0) inicioPendiente = false;
        if (pista && enlace.href !== pista.url) {
            enlace.href = pista.url;
            enlace.textContent = "Escuchar canción en Spotify ↗";
        }
        if (data.isBuffering) {
            if (modo === "sonando") {
                mostrar("espera", "Cargando audio…");
                clearTimeout(plazo);
                plazo = setTimeout(() => mostrar("activar", "Pulsa Activar música para continuar."), inicioPendiente ? 2500 : 12000);
            }
        } else if (!data.isPaused && data.playingURI && data.position > 0) {
            confirmar();
        } else if (data.isPaused && (modo === "sonando" || modo === "pausando")) {
            clearTimeout(plazo);
            mostrar("pausa", "Música en pausa.");
        }
    }

    async function cambiarPista(direccion) {
        if (premium?.player) {
            const actual = premium;
            try { await actual.player[direccion](); }
            catch { if (actual === premium) aviso.textContent = "Spotify no pudo cambiar la pista."; }
            return;
        }
    }

    /* Al seleccionar una portada reutilizo la sesión Premium. Para invitados
       mantengo una lista local debajo del Embed de la canción elegida. */
    let pistaInvitada;
    function tocarPortada(id) {
        const disco = discosFM.find(d => d.id === id);
        if (!disco) return;
        if (premium?.player) {
            const actual = premium;
            const uri = "spotify:track:" + id;
            const contexto = disco.enLista ? recursos[selector.selectedIndex].uri : uri;
            actual.player.iniciar(contexto, false, disco.enLista ? uri : undefined).catch(actual.fallo);
            return;
        }
        if (premium && !sesion) return;
        if (pistaInvitada?.id === id && controlador && modo !== "carga") {
            if (modo !== "sonando") reproducir(true);
            return;
        }
        liberar();
        pistaInvitada = recursoSpotify("spotify:track:" + id, "track");
        if (canciones.hidden) {
            canciones.replaceChildren();
            for (const pista of discosFM) {
                const boton = document.createElement("button");
                boton.type = "button";
                boton.dataset.uri = "spotify:track:" + pista.id;
                boton.textContent = pista.nombre + " · " + pista.artista;
                boton.onclick = () => tocarPortada(pista.id);
                canciones.append(boton);
            }
            canciones.hidden = false;
        }
        canciones.querySelectorAll("button").forEach(b => b.setAttribute("aria-current", String(b.dataset.uri === pistaInvitada.uri)));
        modulo.querySelectorAll(".fm-cover").forEach(img => img.src = disco.imagen);
        cargar(true);
    }
    document.addEventListener("fm:seleccionar", e => tocarPortada(e.detail));

    async function cargar(automatico = false) {
        const item = pistaInvitada || recursos[selector.selectedIndex];
        inicioPendiente = automatico;
        if (!item) {
            mostrar("vacio", "Todavía no hay una selección disponible.");
            return;
        }
        enlace.href = item.url;
        enlace.textContent = "Abrir en Spotify ↗";
        mostrar("carga", "Conectando con Spotify…");
        if (controlador) {
            clearTimeout(plazo);
            try {
                controlador.pause();
                controlador.loadEntity(item.uri);
                mostrar("activar", "Selección lista. Usa los controles de Spotify.");
            } catch { errorCarga(); }
            return;
        }
        const solicitud = {};
        sesion = solicitud;
        try {
            const api = await cargarSpotify();
            if (solicitud !== sesion) return;
            const destino = document.createElement("div");
            embed.replaceChildren(destino);
            plazo = setTimeout(errorCarga, 15000);
            api.createController(destino, { uri: item.uri, width: "100%", height: pistaInvitada ? 152 : 352 }, nuevo => {
                if (sesion !== solicitud) {
                    nuevo.destroy();
                    return;
                }
                controlador = nuevo;
                let listo = false;
                nuevo.addListener("ready", () => {
                    if (sesion !== solicitud || listo) return;
                    listo = true;
                    clearTimeout(plazo);
                    if (automatico && modo === "carga") reproducir(false);
                    else if (modo === "carga") mostrar("activar", "Activa la música cuando quieras.");
                });
                /* Espero el avance real: playback_started puede llegar antes del audio. */
                nuevo.addListener("playback_update", evento => {
                    if (sesion === solicitud) actualizar(evento);
                });
            });
        } catch {
            if (sesion === solicitud) errorCarga();
        }
    }

    /* Mantengo las muestras hasta que Spotify confirme que el dispositivo está listo. */
    const origenValido = location.protocol === "https:" || location.hostname === "127.0.0.1";
    buscar(".fm-account").hidden = !recursos.length || !origenValido ||
        !/^[a-f0-9]{32}$/i.test(kreatorMusic.clientId);

    function desconectar(mensaje, volver = true) {
        const anterior = premium;
        premium = null;
        clearTimeout(anterior.plazo);
        anterior.abort();
        if (!anterior.ventana.closed) anterior.ventana.close();
        conectar.textContent = "Conectar Spotify Premium";
        aviso.textContent = mensaje;
        fuente.hidden = recursos.length < 2;
        equipos.hidden = canciones.hidden = true;
        equipos.replaceChildren();
        canciones.replaceChildren();
        pistaInvitada = null;
        discosFM = kreatorMusic.portadas;
        montarRockola();
        modulo.querySelectorAll(".fm-cover").forEach(img => img.src = portada);
        if (volver && !sesion) {
            cargar(false);
        }
    }

    conectar.addEventListener("click", async () => {
        if (premium) {
            desconectar("Puedes seguir escuchando muestras.");
            return;
        }
        const ventana = window.open("about:blank", "_blank", "popup,width=520,height=720");
        if (!ventana) {
            aviso.textContent = "Permite las ventanas emergentes para conectar Spotify.";
            return;
        }
        const intento = new AbortController();
        premium = intento;
        intento.ventana = ventana;
        conectar.textContent = "Cancelar conexión";
        aviso.textContent = "Autoriza el acceso en la ventana de Spotify.";
        function informar(mensaje) {
            if (premium === intento) aviso.textContent = mensaje;
        }
        function autorizado() {
            if (premium !== intento) return;
            liberar();
            mostrar("carga", "Preparando Spotify Premium…");
        }
        function elegirEquipo(dispositivos, elegir, refrescar) {
            if (premium !== intento) return;
            equipos.hidden = false;
            equipos.replaceChildren();
            for (const d of dispositivos) {
                const boton = document.createElement("button");
                boton.type = "button";
                boton.className = "fm-action";
                boton.textContent = "Reproducir en " + d.name;
                boton.onclick = () => elegir(d);
                equipos.append(boton);
            }
            const actualizar = document.createElement("button");
            actualizar.type = "button";
            actualizar.className = "fm-action";
            actualizar.textContent = "Actualizar dispositivos";
            actualizar.onclick = refrescar;
            equipos.append(actualizar);
        }
        intento.fallo = error => {
            if (premium !== intento) return;
            /* No muestro códigos OAuth, tokens ni respuestas privadas del proveedor. */
            const motivo = typeof error === "string" ? error : error?.message;
            const mensajes = {
                account_error: "Spotify no reconoce Premium en la cuenta autorizada. Comprueba qué cuenta usaste.",
                devices_403: "Spotify rechazó el acceso a los dispositivos (403). Revisa los permisos de la aplicación.",
                devices_401: "Spotify rechazó la sesión al consultar los dispositivos (401). Vuelve a conectar.",
                authentication_error: "Spotify rechazó la sesión. Vuelve a autorizar la aplicación.",
                permisos: "Faltan permisos de reproducción. Autoriza de nuevo The Kreator FM.",
                initialization_error: "No se pudo iniciar el audio protegido. Habilita el contenido protegido o prueba otro navegador.",
                playback_error: "Spotify no pudo reproducir esta pista. Prueba otra selección.",
                not_ready: "Spotify perdió la conexión con este dispositivo. Intenta conectarlo de nuevo.",
                timeout_token: "Spotify no respondió al validar la autorización. Comprueba el acceso a accounts.spotify.com.",
                timeout_device: "Sesión autorizada, pero Spotify Connect no registró este navegador tras dos intentos. Comprueba el contenido protegido y los bloqueadores.",
                connect: "Spotify no registró este navegador como dispositivo. Comprueba el acceso de la cuenta en Gestión de usuarios.",
                "SDK no disponible.": "No se pudo descargar el reproductor de Spotify. Comprueba si el navegador bloquea sdk.scdn.co.",
                play_403: "Spotify denegó la reproducción (403). Revisa Premium y Gestión de usuarios.",
                play_404: "Spotify no encontró este dispositivo (404). Vuelve a conectar.",
                play_401: "La sesión de Spotify caducó (401). Vuelve a conectar."
            };
            const http = /^(token|play)_(\d{3})$/.exec(motivo);
            const etapa = http?.[1] === "token" ? "la autorización" : "la reproducción";
            desconectar(mensajes[motivo] || (http
                ? "Spotify rechazó " + etapa + " (" + http[2] + "). Vuelve a conectar."
                : "No se completó la conexión con Spotify. Revisa la red o los permisos del navegador."));
        };
        function listo(player) {
            if (premium !== intento) return;
            liberar();
            pistaInvitada = null;
            canciones.replaceChildren();
            intento.player = player;
            equipos.hidden = true;
            equipos.replaceChildren();
            fuente.hidden = true;
            conectar.textContent = "Desconectar Spotify";
            aviso.textContent = player.nombre ? "Spotify Connect · " + player.nombre : "Spotify Premium conectado.";
            const item = recursos[selector.selectedIndex];
            enlace.href = item.url;
            enlace.textContent = "Abrir en Spotify ↗";
            mostrar("lista", item.nombre + " · Canciones completas");
            if (item.uri.startsWith("spotify:playlist:")) {
                canciones.hidden = false;
                canciones.textContent = "Cargando canciones…";
                player.listar(item.id).then(pistas => {
                    if (premium !== intento) return;
                    canciones.replaceChildren();
                    const albumes = [];
                    for (const pista of pistas) {
                        const b = document.createElement("button");
                        b.type = "button";
                        b.dataset.uri = pista.uri;
                        b.textContent = pista.name + " · " + pista.artists.map(a => a.name).join(", ");
                        b.onclick = () => player.iniciar(item.uri, false, pista.uri).catch(intento.fallo);
                        canciones.append(b);
                        const imagen = pista.album?.images?.[1] || pista.album?.images?.[0];
                        const recurso = recursoSpotify(pista.uri, "track");
                        if (recurso) albumes.push({
                            id: recurso.id, nombre: pista.name, artista: pista.artists.map(a => a.name).join(", "),
                            imagen: imagen?.url || portada, enLista: true
                        });
                    }
                    if (albumes.length) {
                        discosFM = albumes;
                        montarRockola();
                    }
                    if (!pistas.length) canciones.textContent = "Consulta la lista en Spotify.";
                }).catch(() => {
                    if (premium === intento) canciones.textContent = "No se pudo cargar la lista de canciones.";
                });
            }
            actuar(true);
        }
        function pistaActual({ paused, track_window }) {
            const pista = track_window?.current_track;
            if (premium !== intento || !pista) return;
            clearTimeout(intento.plazo);
            const imagen = pista.album?.images?.[0]?.url;
            modulo.querySelectorAll(".fm-cover").forEach(img => img.src = imagen || portada);
            canciones.querySelectorAll("button").forEach(b => b.setAttribute("aria-current", String(b.dataset.uri === pista.uri)));
            const recurso = recursoSpotify(pista.uri, "track");
            if (recurso) {
                enlace.href = recurso.url;
                enlace.textContent = "Escuchar canción en Spotify ↗";
            }
            mostrar(paused ? "pausa" : "sonando",
                pista.name + " · " + pista.artists.map(a => a.name).join(", "));
        }
        try {
            await cargarHerramienta("spotify-premium");
            if (premium === intento) await conectarPremiumFM(ventana, intento.signal, listo, pistaActual, intento.fallo, informar, autorizado, elegirEquipo);
        } catch (error) {
            if (premium === intento && error.message === "Conexión cancelada.") {
                desconectar("Conexión cancelada. Puedes seguir escuchando muestras.");
            } else intento.fallo(error);
        }
    });

    function actuar(automatico = false) {
        if (premium?.player) {
            const actual = premium;
            const { player, fallo } = actual;
            const accionActual = modo;
            mostrar("procesando", "Esperando a Spotify…");
            actual.plazo = setTimeout(() => {
                if (actual !== premium) return;
                mostrar(accionActual, "Spotify no confirmó la acción. Pulsa el control para reintentar.");
            }, 12000);
            if (accionActual === "lista") player.iniciar(recursos[selector.selectedIndex].uri, automatico === true).catch(fallo);
            else if (accionActual === "sonando") player.pause().catch(fallo);
            else player.resume().catch(fallo);
            return;
        }
        if (modo === "error") cargar();
        else if (modo === "sonando" || modo === "espera") pausar();
        else if (controlador) reproducir(true);
    }

    function contraer(cerrar = false) {
        if (cerrar) {
            if (premium && !premium.player) desconectar("Conexión cancelada.");
            if (modo === "sonando" || modo === "espera") actuar();
            else if (modo === "carga") {
                liberar();
                cargar(false);
            } else if (modo === "procesando" && premium?.player) {
                premium.player.pause().catch(premium.fallo);
            }
        }
        panel.inert = true;
        mini.hidden = false;
        abrir.setAttribute("aria-expanded", "false");
        abrir.focus({ preventScroll: true });
    }
    abrir.addEventListener("click", () => {
        mini.hidden = true;
        panel.inert = false;
        abrir.setAttribute("aria-expanded", "true");
        buscar("#fm-title").focus({ preventScroll: true });
        if (!sesion && !premium && modo !== "error") cargar();
    });
    accion.addEventListener("click", actuar);
    rapida.addEventListener("click", actuar);
    buscar(".fm-minimize").addEventListener("click", () => contraer());
    buscar(".fm-close").addEventListener("click", () => contraer(true));
    /* Abrir o minimizar nunca sustituye la playlist ni reinicia su pista. */
    selector.addEventListener("change", () => {
        pistaInvitada = null;
        canciones.hidden = true;
        canciones.replaceChildren();
        liberar();
        cargar(true);
    });
    modulo.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && !panel.inert) contraer();
    });

    /* Solo intento iniciar una vez por documento, nunca al cambiar de sección. */
    cargar(true);
}

montarKreatorFM();
