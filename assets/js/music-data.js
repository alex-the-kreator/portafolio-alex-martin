/* Completo la URL al publicar cada playlist. El id puede deducirse del enlace
   oficial. Las colecciones pendientes quedan fuera de la interfaz. */
const kreatorMusic = {
    /* Aquí solo va el Client ID público del Dashboard de Spotify, nunca el secreto. */
    clientId: "0a096ad118c5474b9e9591a300e8d394",
    perfil: "https://open.spotify.com/user/31b5u66xkfbhcjnqwmzdjqs66gyi",
    /* Si añado favoritas con title, artist, uri y category, inicio con una por sesión. */
    favoritas: [],
    playlists: [
        { nombre: "THE KREATOR FM", descripcion: "Mi música para programar.", url: "https://open.spotify.com/playlist/2mG0ulfJL233WczJRvLp76" },
        { id: null, nombre: "Deep Focus", descripcion: "Para concentrarme al programar.", url: "", categoria: "Deep Focus", icono: "◉", acento: "#00cec8" },
        { id: null, nombre: "Java & Distortion", descripcion: "Guitarras y distorsión.", url: "", categoria: "Java & Distortion", icono: "ϟ", acento: "#12d8c4" },
        { id: null, nombre: "Post-Punk Runtime", descripcion: "Una selección de post-punk.", url: "", categoria: "Post-Punk Runtime", icono: "◇", acento: "#0bdaa9" },
        { id: null, nombre: "Debugging at 3 AM", descripcion: "Para las sesiones de madrugada.", url: "", categoria: "Debugging at 3 AM", icono: "◐", acento: "#06402b" },
        { id: null, nombre: "System Overload", descripcion: "Para subir el volumen.", url: "", categoria: "System Overload", icono: "✦", acento: "#00e893" },
        { id: null, nombre: "After Hours", descripcion: "Después de cerrar el editor.", url: "", categoria: "After Hours", icono: "☾", acento: "#12d8c4" },
        { id: null, nombre: "The Kreator Essentials", descripcion: "Mi selección personal.", url: "", categoria: "The Kreator Essentials", icono: "♪", acento: "#0bdaa9" },
    ],
    /* Cada canción admite nombre, artista y una URL oficial de tipo track. */
    destacada: null,
    trackOfTheWeek: null
};
