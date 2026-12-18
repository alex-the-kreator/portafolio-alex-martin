/* Leo la preferencia antes de pintar el fondo para evitar un destello al cambiar de página. */
const raiz = document.documentElement;
const sistema = matchMedia("(prefers-color-scheme: dark)");
let preferencia;
try {
    preferencia = localStorage.getItem("alex-theme");
} catch {
    /* Si el navegador bloquea el almacenamiento, el selector sigue funcionando. */
}
function aplicarTemaGuardado() {
    const oscuro = preferencia ? preferencia === "dark" : sistema.matches;
    raiz.classList.toggle("theme-dark", oscuro);
    const boton = document.querySelector(".theme-toggle");
    if (boton) {
        boton.title = oscuro ? "Activar modo claro" : "Activar modo oscuro";
        boton.setAttribute("aria-label", boton.title);
    }
}
aplicarTemaGuardado();

const baseSitio = new URL(".", document.currentScript.src);
let pagina;

document.addEventListener("DOMContentLoaded", () => {
    sistema.addEventListener("change", aplicarTemaGuardado);
    iniciarPagina();
    if (/^https?:$/.test(location.protocol)) activarNavegacion();
});

/* Cada documento tiene sus propios eventos. El reproductor vive fuera de este ciclo. */
function iniciarPagina() {
    pagina = new AbortController();
    if (typeof iniciarCertificados === "function") iniciarCertificados();
    if (typeof iniciarCapturas === "function") iniciarCapturas();
    mostrarCatalogoMusical();
    activarCambioTema();
    activarMenuMovil();
    activarNavbarFlotante();
    activarElementosReveal();
    activarSelecciones();
    activarFormularioContacto();
    activarCarreteStack();
}

/* La copia visual cierra el ciclo. Los lectores de pantalla leen una sola lista. */
function activarCarreteStack() {
    const carrete = document.querySelector(".stack-reel");
    if (!carrete) return;

    const ventana = carrete.querySelector(".stack-reel__window");
    const carril = carrete.querySelector(".stack-reel__track");
    const boton = carrete.querySelector(".stack-reel__toggle");
    const copia = carril.firstElementChild.cloneNode(true);
    const movimientoReducido = matchMedia("(prefers-reduced-motion: reduce)");
    copia.setAttribute("aria-hidden", "true");
    carril.append(copia);

    function aplicarMovimiento() {
        const animar = !movimientoReducido.matches;
        carrete.classList.toggle("is-animated", animar);
        copia.hidden = !animar;
        boton.hidden = !animar;
        ventana.tabIndex = animar ? -1 : 0;
        if (animar) ventana.scrollLeft = 0;
    }

    boton.addEventListener("click", () => {
        const pausado = carrete.classList.toggle("is-paused");
        boton.setAttribute("aria-label", pausado ? "Reanudar carrete de tecnologías" : "Pausar carrete de tecnologías");
        boton.firstElementChild.textContent = pausado ? "▶" : "Ⅱ";
    });
    movimientoReducido.addEventListener("change", aplicarMovimiento, { signal: pagina.signal });
    aplicarMovimiento();
}

function activarCambioTema() {
    aplicarTemaGuardado();
    document.querySelector(".theme-toggle").addEventListener("click", () => {
        preferencia = raiz.classList.contains("theme-dark") ? "light" : "dark";
        aplicarTemaGuardado();
        try {
            localStorage.setItem("alex-theme", preferencia);
        } catch {
            /* Conservo el cambio durante la visita aunque no pueda guardarlo. */
        }
    });
}

/* Cierro el menú al salir de la barra. Con Escape devuelvo el foco al botón. */
function activarMenuMovil() {
    const toggle = document.querySelector(".nav-toggle");
    const menu = document.querySelector(".nav-links");
    const nav = document.querySelector(".navbar");
    function mostrar(abierto) {
        menu.classList.toggle("is-open", abierto);
        toggle.setAttribute("aria-expanded", String(abierto));
    }
    toggle.addEventListener("click", () => mostrar(!menu.classList.contains("is-open")));
    menu.addEventListener("click", () => mostrar(false));
    nav.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && menu.classList.contains("is-open")) {
            mostrar(false);
            toggle.focus();
        }
    });
    for (const tipo of ["focusin", "click"]) {
        document.addEventListener(tipo, evento => {
            if (!nav.contains(evento.target)) mostrar(false);
        }, { signal: pagina.signal });
    }
}

/* Aprovecho el desplazamiento de la barra para indicar cuánto queda de cada caso. */
function activarNavbarFlotante() {
    const header = document.querySelector(".site-header");

    if (!header) {
        return;
    }

    const progreso = document.querySelector(".reading");
    const actualizarEstado = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 24);
        if (progreso) {
            const recorrido = document.documentElement.scrollHeight - innerHeight;
            progreso.value = recorrido > 0 ? window.scrollY / recorrido : 1;
        }
    };

    actualizarEstado();
    window.addEventListener("resize", actualizarEstado, { signal: pagina.signal });
    window.addEventListener("load", actualizarEstado, { signal: pagina.signal });
    window.addEventListener("scroll", actualizarEstado, { passive: true, signal: pagina.signal });
}

/* Animo cada bloque cuando empieza a entrar en pantalla, sin ocultarlo si falta JavaScript. */
function activarElementosReveal() {
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const elementos = document.querySelectorAll(`
        .metrics, .stack-reel, .overview > *, .split-layout,
        #stack > :not(.stack), .stack > section, .editorial, #behind-the-code,
        .intro, .timeline > details, #formacion, .project-card, #screens,
        .filters, .certificate, .contact-layout > div, .site-footer
    `);

    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.remove("entrada-pendiente");
                entrada.target.classList.add("is-visible");
            } else if (entrada.boundingClientRect.top > 0) {
                /* Solo reinicio los bloques que quedaron debajo de la ventana. */
                entrada.target.classList.remove("is-visible");
                entrada.target.classList.add("entrada-pendiente");
            }
        });
    }, { rootMargin: "0px 0px -48px" });

    pagina.signal.addEventListener("abort", () => observador.disconnect());
    elementos.forEach((elemento) => observador.observe(elemento));

    /* Al filtrar certificados, dejo de observar las tarjetas anteriores y registro las nuevas. */
    const galeria = document.querySelector("#gallery");
    if (galeria) {
        const cambios = new MutationObserver(registros => {
            for (const registro of registros) {
                registro.removedNodes.forEach(nodo => {
                    if (nodo instanceof Element) observador.unobserve(nodo);
                });
                registro.addedNodes.forEach(nodo => {
                    if (nodo instanceof Element) observador.observe(nodo);
                });
            }
        });
        pagina.signal.addEventListener("abort", () => cambios.disconnect());
        cambios.observe(galeria, { childList: true });
    }
}

/* El diagrama, el stack y el resumen comparten el mismo patrón de selección. */
function activarSelecciones() {
    document.querySelectorAll("[data-uso]").forEach(boton => {
        boton.addEventListener("click", () => {
            const grupo = boton.parentElement;
            const evidencia = document.getElementById(boton.getAttribute("aria-controls"));
            if (!evidencia || boton.getAttribute("aria-pressed") === "true") return;

            grupo.querySelectorAll("button").forEach(opcion => {
                opcion.setAttribute("aria-pressed", String(opcion === boton));
            });
            evidencia.textContent = boton.dataset.uso;
            if (evidencia.classList.contains("overview-evidence") &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches) {
                evidencia.getAnimations().forEach(animacion => animacion.cancel());
                evidencia.animate(
                    [{ opacity: 0.25, transform: "translateY(3px)" }, { opacity: 1, transform: "translateY(0)" }],
                    { duration: 180, easing: "ease-out" }
                );
            }
        });
    });
}

function activarFormularioContacto() {
    const formulario = document.getElementById("contact-form");
    if (!formulario) return;

    const correo = document.getElementById("correo-publico");
    const aviso = document.getElementById("copy-status");
    document.getElementById("copy").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(correo.textContent);
            aviso.textContent = "Correo copiado.";
        } catch {
            const rango = document.createRange();
            rango.selectNodeContents(correo);
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(rango);
            aviso.textContent = "Usa la opción Copiar sobre el correo seleccionado.";
        }
    });

    /* GitHub Pages no procesa envíos. Dejo los datos en pantalla si falta un cliente de correo. */
    const feedback = document.getElementById("form-feedback");
    formulario.addEventListener("input", evento => {
        evento.target.setCustomValidity("");
        feedback.textContent = "";
    });
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const { nombre, correo: remitente, asunto, mensaje } = formulario.elements;
        for (const campo of [nombre, remitente, asunto, mensaje]) {
            if (!campo.value.trim()) campo.setCustomValidity("Completa este campo.");
        }
        if (!formulario.reportValidity()) return;

        const cuerpo = mensaje.value.trim() + "\n\n" + nombre.value.trim() + "\n" + remitente.value.trim();
        feedback.textContent = "Envía el borrador desde tu aplicación de correo. Si no se abre, copia mi dirección y escríbeme directamente.";
        location.href = correo.href + "?subject=" + encodeURIComponent(asunto.value.trim()) + "&body=" + encodeURIComponent(cuerpo);
    });
}

/* Cargo una sola vez las herramientas de las páginas que no estaban en la entrada inicial. */
const scriptsPagina = new Map();
function cargarHerramienta(nombre) {
    const src = new URL("assets/js/" + nombre + ".js", baseSitio).href;
    if (!scriptsPagina.has(src)) {
        const script = document.createElement("script");
        script.src = src;
        scriptsPagina.set(src, new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.head.append(script);
        }));
    }
    return scriptsPagina.get(src);
}

async function prepararPagina(id) {
    if (["index", "certificados"].includes(id) && typeof iniciarCertificados !== "function") {
        await cargarHerramienta("certificates-data");
        await cargarHerramienta("certificates");
    }
    if (id.startsWith("proyectos/") && typeof iniciarCapturas !== "function") {
        await cargarHerramienta("screens");
    }
}

function activarNavegacion() {
    /* Fijo las rutas compartidas antes de entrar en el subdirectorio de proyectos. */
    document.querySelectorAll('link[rel="icon"], link[rel="stylesheet"]').forEach(link => {
        link.href = link.href;
    });
    const rutas = new Map(["index", "sobre-mi", "experiencia", "proyectos", "certificados",
        "contacto", "proyectos/escape-planner", "proyectos/mascota-feliz"]
        .map(id => [new URL(id + ".html", baseSitio).pathname, id]));
    rutas.set(baseSitio.pathname, "index");
    let peticion;
    let actual = location.pathname + location.search;
    history.scrollRestoration = "manual";
    let desplazamiento = scrollY;
    window.addEventListener("scroll", () => { desplazamiento = scrollY; }, { passive: true });

    async function visitar(url, regreso = false) {
        peticion?.abort();
        const solicitud = new AbortController();
        peticion = solicitud;
        try {
            const respuesta = await fetch(url, { signal: solicitud.signal });
            if (!respuesta.ok || respuesta.redirected) throw new Error();
            const html = await respuesta.text();
            const destino = new DOMParser().parseFromString(html, "text/html");
            const id = destino.body.dataset.page;
            const bloques = [".site-header", "#contenido", ".site-footer"];
            if (id !== rutas.get(url.pathname) || bloques.some(s => !destino.querySelector(s))) throw new Error();
            await prepararPagina(id);
            if (solicitud.signal.aborted) return;

            if (!regreso) {
                history.replaceState({ y: desplazamiento }, "", location.href);
                history.pushState({ y: 0 }, "", url);
            }
            actual = url.pathname + url.search;
            pagina.abort();
            document.body.dataset.page = id;
            document.title = destino.title;
            const metas = 'meta[name="description"], meta[property^="og:"], link[rel="canonical"], script[type="application/ld+json"]';
            document.head.querySelectorAll(metas).forEach(n => n.remove());
            destino.head.querySelectorAll(metas).forEach(n => document.head.append(n));
            /* Cambio solo estas regiones para no desconectar el iframe ni recargar la música. */
            for (const selector of bloques) {
                document.querySelector(selector).replaceWith(destino.querySelector(selector));
            }
            iniciarPagina();
            const ancla = document.getElementById(url.hash.slice(1));
            const foco = ancla || document.querySelector("#contenido");
            foco.tabIndex = -1;
            foco.focus({ preventScroll: true });
            if (ancla) ancla.scrollIntoView({ behavior: "instant" });
            else scrollTo({ top: regreso ? history.state?.y || 0 : 0, behavior: "instant" });
        } catch {
            // Si falta una página o falla la red, el enlace sigue funcionando de forma convencional.
            if (!solicitud.signal.aborted) location.assign(url);
        }
    }

    document.addEventListener("click", evento => {
        const enlace = evento.target.closest("a[href]");
        if (!enlace || evento.defaultPrevented || evento.button || evento.ctrlKey || evento.metaKey ||
            evento.altKey || evento.shiftKey || enlace.hasAttribute("download") || enlace.target) return;
        const url = new URL(enlace.href);
        if (url.origin !== location.origin || !rutas.has(url.pathname)) return;
        if (url.pathname + url.search === actual && url.hash) {
            peticion?.abort();
            return;
        }
        evento.preventDefault();
        visitar(url);
    });
    window.addEventListener("popstate", () => {
        peticion?.abort();
        if (location.pathname + location.search !== actual) visitar(new URL(location.href), true);
    });
}
