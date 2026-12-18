/* Añado cada captura como { src, alt } con la ruta relativa a la página del caso.
   Solo publico imágenes revisadas que no contengan datos privados. */
const capturas = {
    "escape-planner": [],
    "mascota-feliz": []
};
function iniciarCapturas() {
    const galeria = document.querySelector("#screens");
    if (!galeria) return;
    for (const captura of capturas[document.querySelector("[data-case]").dataset.case]) {
        const imagen = new Image();
        imagen.loading = "lazy";
        imagen.alt = captura.alt;
        imagen.src = captura.src;
        galeria.append(imagen);
        galeria.hidden = false;
    }
}
