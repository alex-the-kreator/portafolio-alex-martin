/*
DOMContentLoaded espera a que todo el HTML haya sido cargado y parseado.
Esto evita errores al intentar acceder a elementos que todavía no existen en el DOM.
*/
document.addEventListener("DOMContentLoaded", () => {
    /*
      Aquí ejecuto todas las funciones principales del sitio apenas la estructura HTML está lista.
        */
    aplicarTemaGuardado();
    activarEntradaInicial();
    activarMenuMovil();
    activarCambioTema();
    marcarPaginaActiva();
    activarNavbarFlotante();
    activarElementosReveal();
    activarAcordeonProyectos();
    activarFormularioContacto();
});

/* Esto nos permite recuperar el tema guardado y, si todavía no existe, tomo como referencia la preferencia del sistema. */
function aplicarTemaGuardado() {
    const temaGuardado = localStorage.getItem("alex-theme");
    const prefiereOscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
    /*matchMedia detecta preferencias del usuario.
        Aquí verifico si el sistema está en modo oscuro.
        */
    document.body.classList.toggle("theme-dark", temaGuardado ? temaGuardado === "dark" : prefiereOscuro);
    /*classList.toggle agrega o elimina una clase dinámicamente.
        Si la condición es true agrega "theme-dark".
        */
    document.documentElement.style.colorScheme = document.body.classList.contains("theme-dark") ? "dark" : "light";
     /*olorScheme ayuda al navegador a adaptar formularios y componentes
        nativos al tema claro u oscuro.
        */
}

/* Marcamosel documento como listo para disparar la entrada progresiva del hero apenas carga la portada. */
function activarEntradaInicial() {
    requestAnimationFrame(() => {
        document.body.classList.add("is-ready");
    });
}

/* Esta función controla el menú móvil. Permite abrir y cerrar navegación sin usar librerías externas.*/
function activarMenuMovil() {
/*querySelector selecciona el primer elemento que coincida con el selector CSS.*/
    const toggle = document.querySelector(".nav-toggle");
    const menu = document.querySelector(".nav-links");

    if (!toggle || !menu) {
        return;
    }

    toggle.addEventListener("click", () => {
        const estaAbierto = menu.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(estaAbierto));
        /*setAttribute modifica atributos HTML dinámicamente.aria-expanded mejora accesibilidad.*/
    });

    menu.querySelectorAll("a").forEach((enlace) => {
        enlace.addEventListener("click", () => {
            menu.classList.remove("is-open");
            /*Cuando se selecciona un enlace, el menú móvil se cierra automáticamente.*/
            toggle.setAttribute("aria-expanded", "false");
        });
    });
}

/* Conectamos el botón del navbar para alternar la atmósfera visual y guardar la preferencia localmente. */
function activarCambioTema() {
    const botonTema = document.querySelector(".theme-toggle");

    if (!botonTema) {
        return;
    }
/*Función interna reutilizable para actualizar textos y accesibilidad.*/
    const actualizarTexto = () => {
        const modoOscuroActivo = document.body.classList.contains("theme-dark");
         /*Cambio atributos accesibles dinámicamente.*/
        botonTema.setAttribute("aria-label", modoOscuroActivo ? "Activar modo claro" : "Activar modo oscuro");
        botonTema.setAttribute("title", modoOscuroActivo ? "Cambiar a modo día" : "Cambiar a modo noche");
        document.documentElement.style.colorScheme = modoOscuroActivo ? "dark" : "light";
    };

    actualizarTexto();

    botonTema.addEventListener("click", () => {
        const modoOscuroActivo = document.body.classList.toggle("theme-dark");
        /*Activo o desactivo la clase del modo oscuro.*/
        localStorage.setItem("alex-theme", modoOscuroActivo ? "dark" : "light");
        actualizarTexto();
    });
}

/* Esta función modifica visualmente el navbar cuando el usuario hace scroll.*/
function activarNavbarFlotante() {
    const header = document.querySelector(".site-header");

    if (!header) {
        return;
    }
/*window.scrollY devuelve la cantidad de píxeles desplazados verticalmente.*/
    const actualizarEstado = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
/*passive:true mejora rendimiento en eventos de scroll.*/
    actualizarEstado();
    window.addEventListener("scroll", actualizarEstado, { passive: true });
}

/* Aquí marcamos el enlace actual para que la navegación ubique mejor al visitante dentro del portafolio. */
function marcarPaginaActiva() {
    const paginaActual = document.body.dataset.page;
    const enlaces = document.querySelectorAll("[data-link]");

    enlaces.forEach((enlace) => {
        const coincide = enlace.dataset.link === paginaActual;
        /*Comparo el data-link del enlace con la página actual.*/
        enlace.classList.toggle("is-active", coincide);
    });
}

/* Esta función activa animacines al hacer scroll.*/
function activarElementosReveal() {
    const elementos = document.querySelectorAll(".reveal");

    if (!elementos.length) {
        return;
    }

    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {/*isIntersecting indica si el elemento es visible.*/
                entrada.target.classList.add("is-visible");
                observador.unobserve(entrada.target);
            }
        });
    }, {
        threshold: 0.16 /* threshold define el porcentaje visible necesario  para activar el observer.*/

    });

    elementos.forEach((elemento) => observador.observe(elemento));
}

/* Esta función hace que cada proyectose despliegue tipo acordeón para mostrar más detalle sin recargar la pantalla. */
function activarAcordeonProyectos() {
    const tarjetas = document.querySelectorAll("[data-project-card]");

    if (!tarjetas.length) {
        return;
    }

    tarjetas.forEach((tarjeta) => {
        const boton = tarjeta.querySelector(".project-card__trigger");
        const detalle = tarjeta.querySelector(".project-card__details");

        if (!boton || !detalle) {
            return;
        }

        boton.addEventListener("click", () => {
            const estaAbierto = boton.getAttribute("aria-expanded") === "true";
            /* Obtengo estado actual del acordeón.*/

            tarjetas.forEach((otraTarjeta) => {
            /* Cierro todas las dems tarjetas antes de abrir una nueva.*/
                const otroBoton = otraTarjeta.querySelector(".project-card__trigger");
                const otroDetalle = otraTarjeta.querySelector(".project-card__details");

                if (!otroBoton || !otroDetalle) {
                    return;
                }

                otroBoton.setAttribute("aria-expanded", "false");
                otroDetalle.hidden = true;
                /*hidden oculta visualmente el contenido.*/
                otraTarjeta.classList.remove("is-open");
            });
               /* Si estaba cerrado, lo abro.*/
            if (!estaAbierto) {
                boton.setAttribute("aria-expanded", "true");
                detalle.hidden = false;
                tarjeta.classList.add("is-open");
            }
        });
    });
}

/* Validamos el formulario con reglas básicas y muestro un mensaje visual sin enviar datos a ningún servidor. */
function activarFormularioContacto() {
    const formulario = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");

    if (!formulario || !feedback) {
        return;
    }

    formulario.addEventListener("submit", (evento) => {
    /*preventDefault evita que el formulario recargue la página.*/
        evento.preventDefault();

        const nombre = document.getElementById("nombre");
        const correo = document.getElementById("correo");
        const asunto = document.getElementById("asunto");
        const mensaje = document.getElementById("mensaje");
        /* Agrupo inputs en un arreglopara recorrerlos fácilmente.*/
        const campos = [nombre, correo, asunto, mensaje];
        /*some() verifica si existe al menos un campo vacío.
         trim() elimina espacios innecesarios.*/
        const hayCampoVacio = campos.some((campo) => !campo.value.trim());
        const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.value.trim());
        /* Expresión regular para validar formato básico de email.*/
        const colorBase = "var(--form-border-rest)";
        const colorError = document.body.classList.contains("theme-dark") ? "#ff9f9f" : "#a12a2a";
        /* Reinicio colores de bordes antes de validar.*/
        campos.forEach((campo) => {
            campo.style.borderColor = colorBase;
        });
        /* Validación de campos vacíos.*/
        if (hayCampoVacio) {
            mostrarFeedback("Por favor completa todos los campos antes de enviar el mensaje.", "error");
            campos.filter((campo) => !campo.value.trim()).forEach((campo) => {
                campo.style.borderColor = colorError;
            });
            return;
        }
        /* Validación del formato de correo electrónico.*/
        if (!correoValido) {
            mostrarFeedback("Revisa el correo electrónico porque parece que no tiene un formato válido.", "error");
            correo.style.borderColor = colorError;
            return;
        }
        mostrarFeedback("Mensaje listo. Gracias por escribir; este formulario quedó validado correctamente.", "success");
        formulario.reset();
    });
    /* Función reutilizable para mostrr mensajes visuales.*/
    function mostrarFeedback(mensaje, tipo) {
        feedback.textContent = mensaje;
        feedback.classList.remove("is-success", "is-error");
        feedback.classList.add(tipo === "success" ? "is-success" : "is-error");
    }
}
