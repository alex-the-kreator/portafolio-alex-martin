/* Comparto el catálogo entre la portada y el visor. La fecha se muestra sin convertir
   la medianoche UTC a la noche anterior en Bogotá. */
function fechaCurso(curso) {
    return curso.fecha.split("-").reverse().join("/");
}

function iniciarCertificados() {
    const ultimo = document.querySelector("#latest-preview");
    if (ultimo) {
        const curso = certificados[0];
        const vista = "assets/certificates/previews/" + curso.id + ".webp";
        ultimo.href = "assets/certificates/pdf/" + curso.id + ".pdf";
        ultimo.setAttribute("aria-label", "Abrir el PDF de " + curso.nombre);
        const imagen = ultimo.querySelector("img");
        if (imagen.getAttribute("src") !== vista) {
            imagen.removeAttribute("width");
            imagen.removeAttribute("height");
            imagen.src = vista;
        }
        document.querySelector("#latest-name").textContent = curso.nombre;
        document.querySelector("#latest-meta").textContent = curso.entidad + " · " + fechaCurso(curso);
        const contexto = document.querySelector("#latest-context");
        if (contexto) contexto.hidden = contexto.dataset.certificado !== curso.id;
    }

    if (document.querySelector("#gallery")) activarGaleria();
}

function activarGaleria() {
    const buscar = id => document.getElementById(id);
    const categoria = buscar("category");
    const entidad = buscar("issuer");
    const galeria = buscar("gallery");
    const visor = buscar("viewer");
    const lienzo = buscar("canvas");
    const imagen = buscar("document");
    let visibles = [];
    let posicion = 0;
    let origen;
    let escala = 1;

    function completarFiltro(select, valores) {
        const opciones = [...new Set(valores)].sort((a, b) => a.localeCompare(b, "es"));
        opciones.forEach(valor => select.add(new Option(valor, valor)));
        select.addEventListener("change", filtrar);
    }
    completarFiltro(categoria, certificados.flatMap(c => c.categorias));
    completarFiltro(entidad, certificados.map(c => c.entidad));

    function vista(curso) {
        return "assets/certificates/previews/" + curso.id + ".webp";
    }

    function tarjeta(curso, indice) {
        const boton = document.createElement("button");
        boton.className = "certificate";
        boton.type = "button";
        boton.setAttribute("aria-haspopup", "dialog");
        const miniatura = new Image();
        miniatura.loading = "lazy";
        miniatura.alt = "";
        miniatura.src = vista(curso);
        const titulo = document.createElement("strong");
        titulo.textContent = curso.nombre;
        const datos = document.createElement("span");
        datos.textContent = curso.entidad + " · " + fechaCurso(curso) + (curso.horas ? " · " + curso.horas + " horas" : "");
        const areas = document.createElement("span");
        areas.textContent = curso.categorias.join(" · ");
        boton.append(miniatura, titulo, datos, areas);
        boton.addEventListener("click", () => {
            origen = boton;
            mostrar(indice);
            visor.showModal();
        });
        return boton;
    }

    /* Navego solo por las credenciales que cumplen ambos filtros. */
    function filtrar() {
        visibles = certificados.filter(curso =>
            (!categoria.value || curso.categorias.includes(categoria.value)) &&
            (!entidad.value || curso.entidad === entidad.value)
        );
        galeria.replaceChildren(...visibles.map(tarjeta));
        buscar("count").textContent = visibles.length
            ? visibles.length + " de " + certificados.length
            : "Sin resultados. Prueba con otra categoría o institución.";
    }
    buscar("reset").addEventListener("click", () => {
        categoria.value = entidad.value = "";
        filtrar();
    });
    filtrar();

    function ampliar(valor) {
        escala = Math.min(3, Math.max(1, valor));
        imagen.style.width = imagen.style.height = escala * 100 + "%";
        buscar("zoom").textContent = escala * 100 + "%";
        buscar("grow").disabled = escala === 3;
        buscar("shrink").disabled = escala === 1;
        lienzo.scrollLeft = (lienzo.scrollWidth - lienzo.clientWidth) / 2;
        lienzo.scrollTop = (lienzo.scrollHeight - lienzo.clientHeight) / 2;
    }

    function mostrar(indice) {
        posicion = (indice + visibles.length) % visibles.length;
        const curso = visibles[posicion];
        const pdf = "assets/certificates/pdf/" + curso.id + ".pdf";
        imagen.src = vista(curso);
        imagen.alt = "Certificado de " + curso.nombre + " expedido por " + curso.entidad;
        buscar("doc-title").textContent = curso.nombre;
        buscar("position").textContent = (posicion + 1) + " de " + visibles.length;
        buscar("original").href = buscar("save").href = pdf;
        buscar("prev").disabled = buscar("next").disabled = visibles.length === 1;
        ampliar(1);
    }
    buscar("prev").onclick = () => mostrar(posicion - 1);
    buscar("next").onclick = () => mostrar(posicion + 1);
    buscar("close").onclick = () => visor.close();
    buscar("grow").onclick = () => ampliar(escala + 0.5);
    buscar("shrink").onclick = () => ampliar(escala - 0.5);
    buscar("zoom").onclick = () => ampliar(1);
    visor.addEventListener("close", () => origen.focus({ preventScroll: true }));
    visor.addEventListener("keydown", evento => {
        if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
        if (evento.key === "+") ampliar(escala + 0.5);
        if (evento.key === "-") ampliar(escala - 0.5);
        if (escala > 1 && evento.target === lienzo) return;
        if (evento.key === "ArrowLeft") mostrar(posicion - 1);
        if (evento.key === "ArrowRight") mostrar(posicion + 1);
    });

    /* Al ampliar dejo libres los gestos para recorrer el documento. */
    let inicio;
    lienzo.addEventListener("touchstart", evento => {
        inicio = evento.touches.length === 1 && escala === 1 ? evento.touches[0] : null;
    }, { passive: true });
    lienzo.addEventListener("touchend", evento => {
        if (!inicio) return;
        const fin = evento.changedTouches[0];
        const dx = fin.clientX - inicio.clientX;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(fin.clientY - inicio.clientY)) {
            mostrar(posicion + (dx < 0 ? 1 : -1));
        }
        inicio = null;
    }, { passive: true });
}
