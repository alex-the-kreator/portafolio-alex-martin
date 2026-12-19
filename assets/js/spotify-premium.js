/* Uso OAuth con PKCE: el verificador y los tokens viven solo en esta pestaña. */
const retornoFM = new URL("spotify-callback.html", baseSitio).href;
function base64FM(bytes) {
    return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

async function autorizarFM(ventana, signal) {
    const generar = () => base64FM(crypto.getRandomValues(new Uint8Array(32)));
    const state = generar();
    const verifier = generar();
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    signal.throwIfAborted();
    const url = new URL("https://accounts.spotify.com/authorize");
    url.search = new URLSearchParams({
        client_id: kreatorMusic.clientId, response_type: "code", redirect_uri: retornoFM,
        scope: "streaming user-modify-playback-state",
        state, code_challenge: base64FM(new Uint8Array(hash)), code_challenge_method: "S256"
    });
    let vigilancia;
    const eventos = new AbortController();
    try {
        const code = await new Promise((resolve, reject) => {
            const cancelar = () => reject(new Error("Conexión cancelada."));
            const limite = Date.now() + 180000;
            signal.addEventListener("abort", cancelar, { signal: eventos.signal });
            window.addEventListener("message", e => {
                if (e.origin !== location.origin || e.source !== ventana || e.data?.type !== "fm-spotify") return;
                if (e.data.state !== state || !e.data.code) cancelar();
                else resolve(e.data.code);
            }, { signal: eventos.signal });
            vigilancia = setInterval(() => {
                if (ventana.closed || Date.now() > limite) cancelar();
            }, 750);
            ventana.location.replace(url.href);
        });
        return { grant_type: "authorization_code", code, redirect_uri: retornoFM, code_verifier: verifier };
    } finally {
        clearInterval(vigilancia);
        eventos.abort();
        ventana.close();
    }
}

/* Comparto la renovación entre el SDK y la petición que inicia la playlist. */
function crearTokenFM(datos, signal) {
    let token, refresh, pendiente, vence = 0;
    async function renovar() {
        const respuesta = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST", signal,
            body: new URLSearchParams({ client_id: kreatorMusic.clientId, ...datos })
        });
        if (!respuesta.ok) throw new Error("token_" + respuesta.status);
        const info = await respuesta.json();
        if (!info.access_token) throw new Error("authentication_error");
        if (typeof info.scope === "string") {
            const permisos = info.scope.split(" ");
            if (!permisos.includes("streaming") || !permisos.includes("user-modify-playback-state")) {
                throw new Error("permisos");
            }
        }
        token = info.access_token;
        refresh = info.refresh_token || refresh;
        datos = { grant_type: "refresh_token", refresh_token: refresh };
        vence = Date.now() + (info.expires_in - 60) * 1000;
        return token;
    }
    return async () => {
        signal.throwIfAborted();
        if (Date.now() < vence) return token;
        pendiente ??= renovar().finally(() => { pendiente = null; });
        return pendiente;
    };
}

let sdkFM;
function cargarSDKFM() {
    if (window.Spotify?.Player) return Promise.resolve();
    sdkFM ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        window.onSpotifyWebPlaybackSDKReady = resolve;
        script.src = "https://sdk.scdn.co/spotify-player.js";
        script.onerror = () => { sdkFM = null; script.remove(); reject(new Error("SDK no disponible.")); };
        document.head.append(script);
    });
    return sdkFM;
}

/* Solo inicio audio en el dispositivo de esta pestaña, tras pulsar Reproducir. */
async function conectarPremiumFM(ventana, signal, listo, actualizar, fallo, informar) {
    const datos = await autorizarFM(ventana, signal);
    informar("Comprobando la autorización de Spotify…");
    const token = crearTokenFM(datos, signal);
    let limite = setTimeout(() => fallo("timeout"), 30000);
    signal.addEventListener("abort", () => clearTimeout(limite), { once: true });
    await token();
    signal.throwIfAborted();
    informar("Conectando este navegador como dispositivo de Spotify…");
    await cargarSDKFM();
    signal.throwIfAborted();
    const player = new Spotify.Player({
        name: "The Kreator FM",
        getOAuthToken: enviar => token().then(enviar).catch(fallo)
    });
    signal.addEventListener("abort", () => player.disconnect(), { once: true });
    let iniciado = false;
    let dispositivo;
    for (const tipo of ["account_error", "authentication_error", "initialization_error", "playback_error"]) {
        player.addListener(tipo, () => fallo(tipo));
    }
    /* Un corte breve de Spotify Connect no debería cerrar la sesión ni reiniciar la lista. */
    player.addListener("not_ready", () => {
        if (signal.aborted || !dispositivo) return;
        informar("Reconectando el dispositivo de Spotify…");
        clearTimeout(limite);
        limite = setTimeout(() => fallo("not_ready"), 15000);
    });
    player.addListener("player_state_changed", estado => {
        if (!signal.aborted && iniciado && estado) actualizar(estado);
    });
    player.addListener("ready", ({ device_id }) => {
        if (signal.aborted) return;
        clearTimeout(limite);
        const reconexion = Boolean(dispositivo);
        dispositivo = device_id;
        if (reconexion) return informar("Spotify Premium conectado.");
        listo({
            async iniciar(uri) {
                await player.activateElement();
                const destino = new URL("https://api.spotify.com/v1/me/player/play");
                destino.searchParams.set("device_id", dispositivo);
                const body = uri.startsWith("spotify:track:") ? { uris: [uri] } : { context_uri: uri };
                const acceso = await token();
                iniciado = true;
                const respuesta = await fetch(destino, {
                    method: "PUT", signal,
                    headers: { Authorization: "Bearer " + acceso, "Content-Type": "application/json" },
                    body: JSON.stringify(body)
                });
                if (!respuesta.ok) fallo("play_" + respuesta.status);
            },
            pause: () => player.pause(),
            async resume() {
                await player.activateElement();
                await player.resume();
            }
        });
    });
    if (await player.connect() === false && !dispositivo) fallo("connect");
}
