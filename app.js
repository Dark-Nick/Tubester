/**
 * ============================================================================
 * TubesTer - Script Principal (app.js)
 * ============================================================================
 * 
 * VERSIÓN 1.2.2
 * - Modo Ciego (Fase 3): Reproducción anti-spoilers con inicio aleatorio 15%-80%.
 * - Pantalla de Revelación (Fase 4): Video visible, Gran Año y Controles Duales.
 * - Despliegue PWA (Fase 5): Service Worker con Network-First y aceleración móvil.
 * - Temporizador de inicio de partida: inicio inmediato, cuenta regresiva o por clic.
 * - Catálogo con varias etiquetas de versión, lista con búsqueda de duplicados y dificultad individual.
 * - Explorar catálogo: estadísticas, gráfico por décadas, filtros y paginación.
 * - Herramienta de Registro: Captura canciones asociadas a códigos QR, con artista y
 *   título por separado, filtro de duplicados, persistencia y exportación.
 */

// ============================================================================
// 1. CONFIGURACIÓN Y ESTADO GLOBAL DEL JUEGO
// ============================================================================

/**
 * Parámetros globales del juego
 */
const CONFIG_JUEGO = {
    /** Duración en segundos que se reproducirá el fragmento en Modo Ciego */
    duracionFragmentoSegundos: 30,

    /** Reproduce la canción completa cuando la duración seleccionada es Chill */
    reproducirCancionCompleta: false,

    /** Inicio de la canción: inmediato, con cuenta regresiva de 2/3s o por clic */
    temporizadorInicio: "no",

    /** Porcentaje mínimo del track donde puede iniciar el audio (15%) */
    porcentajeMinInicio: 0.15,

    /** Porcentaje de seguridad antes de finalizar la canción (20% antes del final) */
    porcentajeMaxFin: 0.20
};

const CANCIONES_MINIMAS_POR_JUGADOR_TUBESTER = 15;

/**
 * Estado dinámico de la partida
 */
const estadoJuego = {
    cancionActual: null,          // Metadata de la canción en juego
    tiempoRestante: 30,           // Cuenta regresiva del temporizador
    intervaloTemporizador: null,  // ID del intervalo de la cuenta regresiva
    timestampInicio: 0,           // Segundo en que inició el fragmento a ciegas
    timestampCorte: 0,            // Segundo exacto donde finalizó el fragmento
    tiempoAgotado: false,         // Evita duplicar la revelación al terminar el audio
    temporizadorRevelacion: null, // Retraso previo a mostrar la canción revelada
    temporizadorInicio: null,     // Temporizador de cuenta regresiva antes de reproducir
    inicioReproduccionSolicitado: false, // Indica que ya se autorizó el inicio de la canción
    youtubeIds: [],               // Videos disponibles para la canción actual
    indiceYoutubeActual: 0,        // Video de respaldo que se está reproduciendo
    estaReproduciendo: false,     // Estado del reproductor
    reproductorListo: false,      // Indica si la YouTube IFrame API está lista
    saltoRealizado: false         // Evita saltos duplicados en la misma canción
};

// ============================================================================
// 2. INICIALIZACIÓN DE LA APLICACIÓN AL CARGAR EL DOM
// ============================================================================

/**
 * Conecta los elementos de la interfaz con la lógica del juego y del registro.
 */
document.addEventListener("DOMContentLoaded", () => {
    // --- Referencias: Menú Principal ---
    const seccionMenu = document.getElementById("seccion-menu");
    const seccionConfiguracion = document.getElementById("seccion-configuracion");
    const seccionConfiguracionTubester = document.getElementById("seccion-configuracion-tubester");
    const seccionListaCanciones = document.getElementById("seccion-lista-canciones");
    const btnNuevaPartida = document.getElementById("btn-nueva-partida");
    const btnVolverMenu = document.getElementById("btn-volver-menu");
    const btnAbrirListaCanciones = document.getElementById("btn-abrir-lista-canciones");
    const btnVolverListaMenu = document.getElementById("btn-volver-lista-menu");
    const btnPartidaClasica = document.getElementById("btn-partida-clasica");
    const btnPartidaTubester = document.getElementById("btn-partida-tubester");
    const opcionesConfiguracionJugadores = document.getElementById("opciones-configuracion-jugadores");
    const listaJugadoresConfiguracion = document.getElementById("lista-jugadores-configuracion");
    const selectorJugadorInicial = document.getElementById("selector-jugador-inicial");
    const btnJugadorInicialAleatorio = document.getElementById("btn-jugador-inicial-aleatorio");
    const ayudaNumeroJugadores = document.getElementById("ayuda-numero-jugadores");
    const ayudaOrdenTurno = document.getElementById("ayuda-orden-turno");
    const btnVolverConfiguracionTubester = document.getElementById("btn-volver-configuracion-tubester");
    const btnRondasTubester = document.getElementById("btn-rondas-tubester");
    const controlCantidadRondas = document.getElementById("control-cantidad-rondas");
    const cantidadRondasTubester = document.getElementById("cantidad-rondas-tubester");
    const valorCantidadRondas = document.getElementById("valor-cantidad-rondas");
    const opcionesDecadasTubester = document.getElementById("opciones-decadas-tubester");
    const btnLimpiarDecadasTubester = document.getElementById("btn-limpiar-decadas-tubester");
    const decadasSeleccionadasTubester = document.getElementById("decadas-seleccionadas-tubester");
    const mensajeSorteoDecadaTubester = document.getElementById("mensaje-sorteo-decada-tubester");
    const selectorVersionTubester = document.getElementById("selector-version-tubester");
    const versionesSeleccionadasTubester = document.getElementById("versiones-seleccionadas-tubester");
    const selectorGeneroTubester = document.getElementById("selector-genero-tubester");
    const generosSeleccionadosTubester = document.getElementById("generos-seleccionados-tubester");
    const mensajeSorteoVersionTubester = document.getElementById("mensaje-sorteo-version-tubester");
    const contadorCancionesTubester = document.getElementById("contador-canciones-tubester");
    const btnIniciarTubester = document.getElementById("btn-iniciar-tubester");
    const indicadorRondaTubester = document.getElementById("indicador-ronda-tubester");
    const btnAbrirRegistro = document.getElementById("btn-abrir-registro");
    const filtroVersionCanciones = document.getElementById("filtro-version-canciones");
    const filtroGeneroCanciones = document.getElementById("filtro-genero-canciones");
    const filtroDecadas = document.getElementById("filtro-decadas");
    const opcionesDecadas = document.getElementById("opciones-decadas");
    const graficoDecadas = document.getElementById("grafico-decadas");
    const btnLimpiarDecadas = document.getElementById("btn-limpiar-decadas");
    const estadisticaCanciones = document.getElementById("estadistica-canciones");
    const estadisticaArtistas = document.getElementById("estadistica-artistas");
    const estadisticaPaises = document.getElementById("estadistica-paises");
    const btnAbrirMapaMundial = document.getElementById("btn-abrir-mapa-mundial");
    const modalMapaMundial = document.getElementById("modal-mapa-mundial");
    const btnCerrarMapaMundial = document.getElementById("btn-cerrar-mapa-mundial");
    const mapaMundialCatalogo = document.getElementById("mapa-mundial-catalogo");
    const formasPaisesMapa = document.getElementById("formas-paises-mapa");
    const marcadoresPaisesMapa = document.getElementById("marcadores-paises-mapa");
    const selectorPaisMapa = document.getElementById("selector-pais-mapa");
    const detallePaisMapa = document.getElementById("detalle-pais-mapa");
    const avisoPaisesSinMapa = document.getElementById("aviso-paises-sin-mapa");
    const btnBuscarDuplicados = document.getElementById("btn-buscar-duplicados");
    const contadorListaCanciones = document.getElementById("contador-lista-canciones");
    const elementosListaCanciones = document.getElementById("elementos-lista-canciones");
    const btnPaginaAnterior = document.getElementById("btn-pagina-anterior");
    const btnPaginaSiguiente = document.getElementById("btn-pagina-siguiente");
    const estadoPaginacionCanciones = document.getElementById("estado-paginacion-canciones");
    const configuracionDuracionCompartida = document.getElementById("configuracion-duracion-compartida");
    const configuracionDuracionIndividual = document.getElementById("configuracion-duracion-individual");
    const cantidadJugadores = document.getElementById("cantidad-jugadores");
    const valorCantidadJugadores = document.getElementById("valor-cantidad-jugadores");
    const opcionesDuracionJugadores = document.getElementById("opciones-duracion-jugadores");
    const modalEditorJugador = document.getElementById("modal-editor-jugador");
    const formEditorJugador = document.getElementById("form-editor-jugador");
    const btnCerrarEditorJugador = document.getElementById("btn-cerrar-editor-jugador");
    const btnCancelarEditorJugador = document.getElementById("btn-cancelar-editor-jugador");
    const inputNombreJugador = document.getElementById("input-nombre-jugador");
    const campoColorFijoJugador = document.getElementById("campo-color-fijo-jugador");
    const camposColoresDegradadoJugador = document.getElementById("campos-colores-degradado-jugador");
    const colorFijoJugador = document.getElementById("color-fijo-jugador");
    const colorInicioDegradadoJugador = document.getElementById("color-inicio-degradado-jugador");
    const colorFinDegradadoJugador = document.getElementById("color-fin-degradado-jugador");
    const btnColoresAleatoriosJugador = document.getElementById("btn-colores-aleatorios-jugador");
    const estadoEditorJugador = document.getElementById("estado-editor-jugador");

    // --- Referencias: Tarjeta del Juego ---
    const seccionJuego = document.getElementById("seccion-juego");
    const badgeModoJuego = document.getElementById("badge-modo-juego");
    const indicadorJugador = document.getElementById("indicador-jugador");
    const indicadorIdCarta = document.getElementById("indicador-id-carta");
    const indicadorMarca = document.getElementById("indicador-marca");
    const cortinaCiega = document.getElementById("cortina-ciega");
    const ecualizadorOndas = document.querySelector(".ecualizador-ondas");
    const textoCortina = document.getElementById("texto-cortina");
    const contadorInicio = document.getElementById("contador-inicio");
    const btnForzarPlay = document.getElementById("btn-forzar-play");
    const ayudaTemporizadorInicio = document.getElementById("ayuda-temporizador-inicio");

    // --- Referencias: Bloque Modo Ciego (Fase 3) ---
    const bloqueModoCiego = document.getElementById("bloque-modo-ciego");
    const temporizadorSegundos = document.getElementById("temporizador-segundos");
    const barraProgresoRelleno = document.getElementById("barra-progreso-relleno");
    const estadoReproduccion = document.getElementById("estado-reproduccion");
    const btnPlayPause = document.getElementById("btn-play-pause");
    const btnRevelar = document.getElementById("btn-revelar");
    const btnCancelarJuego = document.getElementById("btn-cancelar-juego");

    // --- Referencias: Bloque de Revelación (Fase 4) ---
    const bloqueRevelacion = document.getElementById("bloque-revelacion");
    const revelacionAno = document.getElementById("revelacion-ano");
    const revelacionCancion = document.getElementById("revelacion-cancion");
    const revelacionArtista = document.getElementById("revelacion-artista");
    const revelacionAlbum = document.getElementById("revelacion-album");
    const revelacionFecha = document.getElementById("revelacion-fecha");
    const estadoRevelacion = document.getElementById("estado-revelacion");
    const btnReproducirInicio = document.getElementById("btn-reproducir-inicio");
    const btnContinuarCorte = document.getElementById("btn-continuar-corte");
    const btnToggleVideo = document.getElementById("btn-toggle-video");
    const btnSiguienteCarta = document.getElementById("btn-siguiente-carta");
    const btnTerminarPartida = document.getElementById("btn-terminar-partida");

    // --- Referencias: Panel de Error ---
    const seccionResultado = document.getElementById("seccion-resultado");
    const codigoEscaneado = document.getElementById("codigo-escaneado");
    const btnReintentar = document.getElementById("btn-reintentar");
    const btnTerminarSesion = document.getElementById("btn-terminar-sesion");

    // --- Referencias: Modales Principales ---
    const modalScanner = document.getElementById("modal-scanner");
    const btnCerrarScanner = document.getElementById("btn-cerrar-scanner");
    const btnCancelarScanner = document.getElementById("btn-cancelar-scanner");
    const scannerError = document.getElementById("scanner-error");
    const modalReproductorCatalogo = document.getElementById("modal-reproductor-catalogo");
    const btnCerrarReproductorCatalogo = document.getElementById("btn-cerrar-reproductor-catalogo");
    const iframeReproductorCatalogo = document.getElementById("iframe-reproductor-catalogo");
    const estadoReproductorCatalogo = document.getElementById("estado-reproductor-catalogo");
    const btnSiguienteEnlaceCatalogo = document.getElementById("btn-siguiente-enlace-catalogo");

    // --- Referencias: Modal de Registro de Nuevas Canciones (V1.2.1) ---
    const modalRegistro = document.getElementById("modal-registro");
    const btnCerrarRegistro = document.getElementById("btn-cerrar-registro");
    const selectVersionRegistro = document.getElementById("select-version-registro");
    const inputArtistaCarta = document.getElementById("input-artista-carta");
    const inputCancionCarta = document.getElementById("input-cancion-carta");
    const btnCancelarCarta = document.getElementById("btn-cancelar-carta");
    const btnAgregarCarta = document.getElementById("btn-agregar-carta");
    const contenedorScannerRegistro = document.getElementById("contenedor-scanner-registro");
    const alertaRegistro = document.getElementById("alerta-registro");
    const contadorPendientes = document.getElementById("contador-pendientes");
    const listaPendientes = document.getElementById("lista-pendientes");
    const btnCopiarPendientes = document.getElementById("btn-copiar-pendientes");
    const btnDescargarPendientes = document.getElementById("btn-descargar-pendientes");
    const btnLimpiarPendientes = document.getElementById("btn-limpiar-pendientes");

    // Variables internas
    let videosCatalogoActuales = [];
    let indiceVideoCatalogoActual = 0;
    let elementoEnfoqueReproductor = null;
    let elementoEnfoqueMapa = null;
    let distribucionPaisesMapa = new Map();
    let paisesNoMapeadosActuales = [];
    let cancionesDB = [];
    const versionesTubester = new Map();
    const muestrasDecadasTubester = new Map();
    const generosTubester = new Set();
    const decadasTubesterSeleccionadas = new Set();
    const estadoPartidaTubester = {
        activa: false,
        rondasActivadas: false,
        cantidadRondas: 10,
        rondaActual: 0,
        cancionesDisponibles: [],
        cancionesRestantes: []
    };
    const cancionesPorPagina = 10;
    let paginaListaCanciones = 1;
    let mostrarDuplicadosLista = false;
    const decadasCatalogo = [
        { clave: "antes-1920", etiqueta: "Antes de 1920", desde: -Infinity, hasta: 1919 },
        ...Array.from({ length: 10 }, (_, indice) => {
            const desde = 1920 + indice * 10;
            return { clave: `decada-${desde}`, etiqueta: `${desde}-${desde + 9}`, desde, hasta: desde + 9 };
        }),
        { clave: "2020-2026", etiqueta: "2020-2026", desde: 2020, hasta: 2026 },
        { clave: "despues-2026", etiqueta: "Después de 2026", desde: 2027, hasta: Infinity },
        { clave: "sin-fecha", etiqueta: "Sin fecha", desde: null, hasta: null }
    ];
    const decadasSeleccionadas = new Set();
    const coloresInicialesJugadores = [
        "#4ade80", "#60a5fa", "#facc15", "#f472b6", "#c084fc",
        "#fb923c", "#2dd4bf", "#f87171", "#a3e635", "#38bdf8"
    ];
    const clavePerfilesJugadores = "tubester_perfiles_jugadores";
    const perfilesJugadores = coloresInicialesJugadores.map((color, indice) => ({
        nombre: `Jugador ${indice + 1}`,
        estiloColor: "fijo",
        color1: color,
        color2: color
    }));
    let indiceJugadorEditado = null;
    let elementoEnfoqueEditorJugador = null;
    let ordenTurnosPartida = [];
    let posicionTurnoActual = 0;
    let ordenTurnosAleatorio = false;
    const codigosPaisCatalogo = {
        alemania: "DEU",
        argentina: "ARG",
        australia: "AUS",
        barbados: "BRB",
        brasil: "BRA",
        brazil: "BRA",
        canada: "CAN",
        chile: "CHL",
        colombia: "COL",
        cuba: "CUB",
        dinamarca: "DNK",
        ecuador: "ECU",
        espana: "ESP",
        "estados unidos": "USA",
        "estados unidos de america": "USA",
        "united states": "USA",
        "united states of america": "USA",
        francia: "FRA",
        haiti: "HTI",
        irlanda: "IRL",
        "islas virgenes britanicas": "VGB",
        "british virgin islands": "VGB",
        jamaica: "JAM",
        mexico: "MEX",
        noruega: "NOR",
        "nueva zelanda": "NZL",
        "new zealand": "NZL",
        "paises bajos": "NLD",
        netherlands: "NLD",
        peru: "PER",
        "puerto rico": "PRI",
        "reino unido": "GBR",
        "united kingdom": "GBR",
        "gran bretana": "GBR",
        "sudafrica": "ZAF",
        "south africa": "ZAF",
        suecia: "SWE",
        "trinidad y tobago": "TTO",
        uruguay: "URY",
        venezuela: "VEN"
    };
    const etiquetasPaisCatalogo = {
        DEU: "Alemania", ARG: "Argentina", AUS: "Australia", BRB: "Barbados", BRA: "Brasil",
        CAN: "Canadá", CHL: "Chile", COL: "Colombia", CUB: "Cuba", DNK: "Dinamarca",
        ECU: "Ecuador", ESP: "España", USA: "Estados Unidos", FRA: "Francia", HTI: "Haití",
        IRL: "Irlanda", VGB: "Islas Vírgenes Británicas", JAM: "Jamaica", MEX: "México",
        NOR: "Noruega", NZL: "Nueva Zelanda", NLD: "Países Bajos", PER: "Perú",
        PRI: "Puerto Rico", GBR: "Reino Unido", ZAF: "Sudáfrica", SWE: "Suecia",
        TTO: "Trinidad y Tobago", URY: "Uruguay", VEN: "Venezuela"
    };
    let dificultadPartida = "compartida";
    let jugadorActual = 0;
    const duracionesJugadores = Array(10).fill("aficionado");
    let html5QrCode = null;
    let isScanning = false;
    let ytPlayer = null;

    // Variables del escáner de registro continuo
    let html5QrCodeRegistro = null;
    let isScanningRegistro = false;
    let bloqueoEscaneoRegistro = false;
    let codigoCartaEscaneada = null;

    // Canciones pendientes acumuladas (persisten en localStorage)
    const claveCartasPendientes = "tubester_cartas_pendientes";
    const cartasPendientesGuardadas = localStorage.getItem(claveCartasPendientes)
        || localStorage.getItem("hitster_cartas_pendientes")
        || "[]";
    let cartasPendientes = JSON.parse(cartasPendientesGuardadas);
    cargarPerfilesJugadores();

    // =========================================================================
    // 3. CARGA DE BASE DE DATOS (canciones.json / canciones.js)
    // =========================================================================

    /**
     * Carga el catálogo de canciones:
     * 1. Carga inmediata desde window.CANCIONES_LOCALES (inmune a CORS en file://)
     * 2. Sincronización vía fetch a canciones.json para entornos con servidor / GitHub Pages.
     */
    async function cargarBaseDeDatos() {
        if (Array.isArray(window.CANCIONES_LOCALES) && window.CANCIONES_LOCALES.length > 0) {
            cancionesDB = window.CANCIONES_LOCALES;
            console.log(`[TubesTer] Catálogo local cargado: ${cancionesDB.length} canciones.`);
            actualizarFiltrosListaCanciones();
            renderizarListaCanciones();
        }

        try {
            const respuesta = await fetch("./canciones.json");
            if (respuesta.ok) {
                const data = await respuesta.json();
                if (Array.isArray(data) && data.length > 0) {
                    cancionesDB = data;
                    console.log(`[TubesTer] Catálogo sincronizado vía fetch: ${cancionesDB.length} canciones.`);
                    actualizarFiltrosListaCanciones();
                    renderizarListaCanciones();
                }
            }
        } catch (error) {
            console.log("[TubesTer] Servidor local / modo archivo activo. Usando canciones.js");
        }
    }

    /**
     * Busca una canción por cualquiera de sus IDs o por coincidencia en URL
     * @param {string} idBuscado - ID ingresado o leído en el QR
     * @returns {Object|null} - Objeto de la canción o null si no existe
     */
    function buscarCancionPorId(idBuscado) {
        if (!idBuscado || !cancionesDB || cancionesDB.length === 0) return null;

        const idNormalizado = idBuscado.trim().toUpperCase();
        const idCompacto = idNormalizado.replace(/[\s\-_]/g, "");

        return cancionesDB.find(c => {
            const idsCancion = Array.isArray(c.ids) ? c.ids : [];
            const idsNormalizados = idsCancion
                .filter(id => typeof id === "string")
                .map(id => id.trim().toUpperCase());

            return idsNormalizados.includes(idNormalizado) ||
                   idsNormalizados.some(idCancion => {
                       const idCancionCompacto = idCancion.replace(/[\s\-_]/g, "");
                       return idCancionCompacto === idCompacto ||
                              idNormalizado.endsWith("/" + idCancion) ||
                              idNormalizado.includes(idCancion);
                   });
        }) || null;
    }

    // =========================================================================
    // 4. INTEGRACIÓN DE YOUTUBE IFRAME API
    // =========================================================================

    /**
     * Carga de forma asíncrona el script oficial de la YouTube IFrame API
     */
    function cargarYouTubeIframeAPI() {
        if (window.YT && window.YT.Player) {
            inicializarReproductorYouTube();
            return;
        }

        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName("script")[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    /**
     * Callback global requerido por YouTube IFrame API al terminar de cargar.
     */
    window.onYouTubeIframeAPIReady = function() {
        console.log("[TubesTer] YouTube IFrame API lista para su uso.");
        inicializarReproductorYouTube();
    };

    /**
     * Crea una sola instancia del reproductor y conecta sus callbacks de estado.
     */
    function inicializarReproductorYouTube() {
        if (ytPlayer) return;

        try {
            ytPlayer = new YT.Player("youtube-player", {
                height: "100%",
                width: "100%",
                playerVars: {
                    autoplay: 1,
                    controls: 0,
                    disablekb: 1,
                    fs: 0,
                    modestbranding: 1,
                    rel: 0,
                    playsinline: 1,
                    enablejsapi: 1,
                    origin: window.location.origin && window.location.origin !== "null" ? window.location.origin : undefined
                },
                events: {
                    onReady: onPlayerReady,
                    onStateChange: onPlayerStateChange,
                    onError: onPlayerError
                }
            });
        } catch (err) {
            console.error("[TubesTer] Error al inicializar YT.Player:", err);
        }
    }

    /**
     * Callback de YouTube cuando el reproductor ya puede recibir comandos.
     */
    function onPlayerReady() {
        console.log("[TubesTer] Reproductor de YouTube listo y vinculado.");
        estadoJuego.reproductorListo = true;
        if (estadoJuego.cancionActual && estadoJuego.youtubeIds.length > 0) {
            reproducirYoutubeActual();
        }
    }

    /**
     * Intenta el siguiente video de respaldo o muestra el error final de reproducción.
     * @param {Object} event - Evento de error enviado por YouTube.
     */
    function onPlayerError(event) {
        console.error("[TubesTer] Error del reproductor YouTube:", event.data);
        if (pasarAlSiguienteYoutube(event.data)) return;

        const mensaje = "No se pudo reproducir la canción. Se agotaron los enlaces de respaldo.";
        detenerTemporizadorInicio();
        estadoJuego.inicioReproduccionSolicitado = false;
        const estadoVisible = bloqueRevelacion.classList.contains("oculto")
            ? estadoReproduccion
            : estadoRevelacion;
        estadoVisible.textContent = mensaje;
        btnForzarPlay.classList.add("oculto");
    }

    /**
     * Avanza al siguiente enlace de respaldo disponible.
     * @param {number|string} codigoError - Código o causa del video fallido.
     * @returns {boolean} Indica si había otro enlace para intentar.
     */
    function pasarAlSiguienteYoutube(codigoError) {
        const siguienteIndice = estadoJuego.indiceYoutubeActual + 1;
        if (siguienteIndice >= estadoJuego.youtubeIds.length) return false;

        console.warn(`[TubesTer] Falló el video ${estadoJuego.indiceYoutubeActual + 1}; probando respaldo ${siguienteIndice + 1}.`, codigoError);
        detenerTemporizadorInicio();
        estadoJuego.indiceYoutubeActual = siguienteIndice;
        if (!bloqueModoCiego.classList.contains("oculto")) {
            detenerTemporizador();
            estadoJuego.saltoRealizado = false;
        }
        estadoJuego.estaReproduciendo = false;
        estadoJuego.inicioReproduccionSolicitado = false;
        const estadoVisible = bloqueRevelacion.classList.contains("oculto")
            ? estadoReproduccion
            : estadoRevelacion;
        estadoVisible.textContent = `Video no disponible. Probando respaldo ${siguienteIndice + 1} de ${estadoJuego.youtubeIds.length}...`;
        reproducirYoutubeActual();
        return true;
    }

    /**
     * Prepara o reproduce el enlace actual según el temporizador de inicio configurado.
     */
    function reproducirYoutubeActual() {
        if (!ytPlayer || !estadoJuego.reproductorListo) return;

        const videoId = estadoJuego.youtubeIds[estadoJuego.indiceYoutubeActual];
        if (!videoId) {
            estadoReproduccion.textContent = "No hay enlaces de YouTube válidos para esta canción.";
            btnForzarPlay.classList.add("oculto");
            return;
        }

        try {
            if (!estadoJuego.inicioReproduccionSolicitado && CONFIG_JUEGO.temporizadorInicio !== "no") {
                ytPlayer.mute();
                ytPlayer.cueVideoById({ videoId, startSeconds: 0 });

                if (CONFIG_JUEGO.temporizadorInicio === "click") {
                    textoCortina.textContent = "Cuando quieras, pulsa para empezar";
                    contadorInicio.classList.add("oculto");
                    btnForzarPlay.textContent = "▶️ Iniciar canción";
                    btnForzarPlay.classList.remove("oculto");
                } else {
                    btnForzarPlay.classList.add("oculto");
                    iniciarCuentaRegresivaInicio(Number(CONFIG_JUEGO.temporizadorInicio));
                }
                return;
            }

            iniciarReproduccionSolicitada(false);
        } catch (error) {
            console.error("[TubesTer] No se pudo cargar un video de YouTube:", error);
            if (!pasarAlSiguienteYoutube(error)) {
                const estadoVisible = bloqueRevelacion.classList.contains("oculto")
                    ? estadoReproduccion
                    : estadoRevelacion;
                estadoVisible.textContent = "No se pudo cargar la canción. Se agotaron los enlaces de respaldo.";
                detenerTemporizadorInicio();
                estadoJuego.inicioReproduccionSolicitado = false;
                btnForzarPlay.classList.add("oculto");
            }
        }
    }

    /**
     * Muestra la cuenta regresiva previa y autoriza la reproducción al llegar a cero.
     * @param {number} segundos - Duración inicial de la cuenta regresiva.
     */
    function iniciarCuentaRegresivaInicio(segundos) {
        detenerTemporizadorInicio();
        let restante = segundos;
        textoCortina.textContent = "La canción empieza en";
        contadorInicio.textContent = restante;
        contadorInicio.classList.remove("oculto");

        const actualizarCuentaRegresiva = () => {
            restante -= 1;
            contadorInicio.textContent = restante;
            if (restante > 0) {
                estadoJuego.temporizadorInicio = setTimeout(actualizarCuentaRegresiva, 1000);
                return;
            }

            estadoJuego.temporizadorInicio = setTimeout(() => {
                estadoJuego.temporizadorInicio = null;
                iniciarReproduccionSolicitada(true);
            }, 350);
        };

        estadoJuego.temporizadorInicio = setTimeout(actualizarCuentaRegresiva, 1000);
    }

    /**
     * Cancela la cuenta regresiva previa y oculta su indicador.
     */
    function detenerTemporizadorInicio() {
        if (estadoJuego.temporizadorInicio) {
            clearTimeout(estadoJuego.temporizadorInicio);
            estadoJuego.temporizadorInicio = null;
        }
        contadorInicio.classList.add("oculto");
    }

    /**
     * Inicia el audio cuando corresponde, usando el video ya preparado si está disponible.
     * @param {boolean} videoPreparado - Indica si el reproductor ya cargó el video en pausa.
     */
    function iniciarReproduccionSolicitada(videoPreparado) {
        if (!ytPlayer || !estadoJuego.reproductorListo || !estadoJuego.cancionActual) return;

        detenerTemporizadorInicio();
        estadoJuego.inicioReproduccionSolicitado = true;
        textoCortina.textContent = "Música en reproducción a ciegas";
        btnForzarPlay.classList.add("oculto");

        try {
            if (videoPreparado) {
                ytPlayer.playVideo();
            } else {
                const videoId = estadoJuego.youtubeIds[estadoJuego.indiceYoutubeActual];
                if (!videoId) return;
                ytPlayer.mute();
                ytPlayer.loadVideoById({ videoId, startSeconds: 0 });
                ytPlayer.playVideo();
            }
        } catch (error) {
            console.error("[TubesTer] No se pudo iniciar la reproducción:", error);
            if (!pasarAlSiguienteYoutube(error)) {
                const estadoVisible = bloqueRevelacion.classList.contains("oculto")
                    ? estadoReproduccion
                    : estadoRevelacion;
                estadoVisible.textContent = "No se pudo iniciar la canción. Se agotaron los enlaces de respaldo.";
                estadoJuego.inicioReproduccionSolicitado = false;
                btnForzarPlay.classList.add("oculto");
            }
            return;
        }

        setTimeout(() => {
            if (estadoJuego.cancionActual && estadoJuego.inicioReproduccionSolicitado && !estadoJuego.estaReproduciendo) {
                btnForzarPlay.textContent = "▶️ Reintentar audio";
                btnForzarPlay.classList.remove("oculto");
            }
        }, 2500);
    }

    /**
     * Extrae el identificador de 11 caracteres desde una URL habitual de YouTube.
     * @param {string} url - URL completa o ID directo del video.
     * @returns {string|null} ID del video o null si el valor no es válido.
     */
    function extraerVideoId(url) {
        if (!url) return null;
        const texto = url.trim();
        if (/^[\w-]{11}$/.test(texto)) return texto;

        const patron = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/;
        const match = texto.match(patron);
        return match ? match[1] : null;
    }

    /**
     * Elige un punto de inicio aleatorio que deja espacio para reproducir el fragmento.
     * @param {number} duracionTotal - Duración total del video en segundos.
     * @returns {number} Segundo desde el que comenzará la escucha a ciegas.
     */
    function calcularTimestampAleatorio(duracionTotal) {
        const minInicio = Math.floor(duracionTotal * CONFIG_JUEGO.porcentajeMinInicio);
        const limiteMaxTrack = duracionTotal * (1 - CONFIG_JUEGO.porcentajeMaxFin);
        const maxInicio = Math.max(minInicio, Math.floor(limiteMaxTrack - CONFIG_JUEGO.duracionFragmentoSegundos));

        const inicioAleatorio = Math.floor(minInicio + Math.random() * (maxInicio - minInicio + 1));
        console.log(`[TubesTer] Duración total: ${duracionTotal}s | Rango permitido: [${minInicio}s - ${maxInicio}s] | Elegido: ${inicioAleatorio}s`);
        return inicioAleatorio;
    }

    /**
     * Sincroniza el estado del juego con los eventos del reproductor de YouTube.
     * @param {Object} event - Evento de cambio de estado del reproductor.
     */
    function onPlayerStateChange(event) {
        if (event.data === YT.PlayerState.PLAYING) {
            estadoJuego.estaReproduciendo = true;
            actualizarBotonPlayPause(true);
            actualizarBotonToggleVideo(true);
            btnForzarPlay.classList.add("oculto");

            if (!estadoJuego.saltoRealizado && !bloqueModoCiego.classList.contains("oculto")) {
                const duracion = ytPlayer.getDuration();

                if (duracion && duracion > 10) {
                    ejecutarSaltoAleatorioYDesmutear(duracion);
                } else {
                    setTimeout(() => {
                        if (!estadoJuego.saltoRealizado && ytPlayer) {
                            const dur = ytPlayer.getDuration() || 180;
                            ejecutarSaltoAleatorioYDesmutear(dur);
                        }
                    }, 350);
                }
            } else {
                ecualizadorOndas.classList.add("sonando");
                if (!bloqueModoCiego.classList.contains("oculto")) {
                    estadoReproduccion.textContent = CONFIG_JUEGO.reproducirCancionCompleta
                        ? "🎧 Reproduciendo canción completa a ciegas..."
                        : "🎧 Reproduciendo fragmento a ciegas...";
                }
            }
        } else if (event.data === YT.PlayerState.PAUSED) {
            estadoJuego.estaReproduciendo = false;
            actualizarBotonPlayPause(false);
            actualizarBotonToggleVideo(false);
            ecualizadorOndas.classList.remove("sonando");
            if (estadoJuego.saltoRealizado && !estadoJuego.tiempoAgotado && !bloqueModoCiego.classList.contains("oculto")) {
                estadoReproduccion.textContent = "⏸️ Audio pausado";
            }
        } else if (event.data === YT.PlayerState.BUFFERING) {
            if (!bloqueModoCiego.classList.contains("oculto") && estadoJuego.inicioReproduccionSolicitado) {
                estadoReproduccion.textContent = "Cargando audio...";
            }
        } else if (event.data === YT.PlayerState.ENDED && !bloqueModoCiego.classList.contains("oculto")) {
            detenerTemporizador();
            tiempoAgotadoModoCiego();
        }
    }

    /**
     * Salta al fragmento elegido, activa el sonido y arranca el temporizador de escucha.
     * @param {number} duracion - Duración del video en segundos.
     */
    function ejecutarSaltoAleatorioYDesmutear(duracion) {
        estadoJuego.saltoRealizado = true;
        const puntoInicio = CONFIG_JUEGO.reproducirCancionCompleta
            ? 0
            : calcularTimestampAleatorio(duracion);
        estadoJuego.timestampInicio = puntoInicio;

        ytPlayer.seekTo(puntoInicio, true);
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        ytPlayer.playVideo();

        ecualizadorOndas.classList.add("sonando");
        estadoReproduccion.textContent = CONFIG_JUEGO.reproducirCancionCompleta
            ? "🎧 Reproduciendo canción completa a ciegas..."
            : "🎧 Reproduciendo fragmento a ciegas...";
        const duracionDisponible = Math.max(1, duracion - puntoInicio);
        const duracionReproduccion = CONFIG_JUEGO.reproducirCancionCompleta
            ? duracionDisponible
            : Math.min(CONFIG_JUEGO.duracionFragmentoSegundos, duracionDisponible);
        iniciarTemporizador(duracionReproduccion);
    }

    // =========================================================================
    // 5. CONTROL DEL MODO CIEGO Y TEMPORIZADOR (FASE 3)
    // =========================================================================

    /**
     * Configura la ronda a ciegas y prepara la reproducción según la selección de inicio.
     * @param {Object} cancion - Canción encontrada en el catálogo.
     * @param {string} [idEscaneado] - ID leído; las canciones sin tarjeta muestran "NT".
     */
    function iniciarModoCiego(cancion, idEscaneado) {
        actualizarDificultadEnPartida();
        detenerTemporizadorInicio();
        estadoJuego.cancionActual = cancion;
        estadoJuego.saltoRealizado = false;
        estadoJuego.estaReproduciendo = false;
        estadoJuego.tiempoAgotado = false;
        estadoJuego.inicioReproduccionSolicitado = false;
        if (estadoJuego.temporizadorRevelacion) {
            clearTimeout(estadoJuego.temporizadorRevelacion);
            estadoJuego.temporizadorRevelacion = null;
        }

        seccionMenu.classList.add("oculto");
        seccionConfiguracion.classList.add("oculto");
        seccionConfiguracionTubester.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionJuego.classList.remove("oculto");
        document.querySelector(".contenedor-principal").classList.remove("revelacion-activa");
        indicadorMarca.classList.add("oculto");
        indicadorIdCarta.classList.remove("oculto");

        bloqueModoCiego.classList.remove("oculto");
        bloqueRevelacion.classList.add("oculto");
        cortinaCiega.classList.remove("oculto");

        badgeModoJuego.textContent = "🎧 Modo Ciego";
        badgeModoJuego.className = "badge-modo";
        const idCarta = String(idEscaneado || (Array.isArray(cancion.ids) ? cancion.ids[0] : "") || "");
        indicadorIdCarta.textContent = idCarta ? idCarta.slice(-5) : "NT";
        actualizarIndicadorRondaTubester();
        estadoReproduccion.textContent = "Conectando con YouTube...";
        textoCortina.textContent = "Música en reproducción a ciegas";
        contadorInicio.classList.add("oculto");
        btnForzarPlay.classList.add("oculto");
        
        temporizadorSegundos.textContent = CONFIG_JUEGO.reproducirCancionCompleta
            ? "♪"
            : `${CONFIG_JUEGO.duracionFragmentoSegundos}s`;
        barraProgresoRelleno.style.width = "100%";
        barraProgresoRelleno.style.backgroundColor = "#1ed760";
        ecualizadorOndas.classList.remove("sonando");

        const enlacesYoutube = Array.isArray(cancion.youtube_urls) ? cancion.youtube_urls : [];
        estadoJuego.youtubeIds = enlacesYoutube.map(extraerVideoId).filter(Boolean);
        estadoJuego.indiceYoutubeActual = 0;
        if (estadoJuego.youtubeIds.length < enlacesYoutube.length) {
            console.warn(`[TubesTer] Se omitieron ${enlacesYoutube.length - estadoJuego.youtubeIds.length} enlaces de YouTube inválidos para ${cancion.titulo}.`);
        }
        if (estadoJuego.youtubeIds.length === 0) {
            estadoReproduccion.textContent = "Esta canción no tiene enlaces de YouTube válidos.";
            btnForzarPlay.classList.add("oculto");
            return;
        }

        if (!ytPlayer || !estadoJuego.reproductorListo) {
            estadoReproduccion.textContent = "Cargando motor de reproducción...";
            return;
        }

        reproducirYoutubeActual();
    }

    /**
     * Aplica al temporizador la duración seleccionada para un jugador.
     * @param {string} dificultad - Clave de dificultad elegida.
     */
    function aplicarDuracionDificultad(dificultad) {
        const duraciones = {
            melomano: 15,
            aficionado: 30,
            amusia: 60,
            chill: null
        };
        CONFIG_JUEGO.reproducirCancionCompleta = dificultad === "chill";
        CONFIG_JUEGO.duracionFragmentoSegundos = duraciones[dificultad];
    }

    /**
     * Carga hasta diez perfiles persistidos sin reemplazar los valores predeterminados inválidos.
     */
    function cargarPerfilesJugadores() {
        const guardados = localStorage.getItem(clavePerfilesJugadores);
        if (!guardados) return;

        let datos;
        try {
            datos = JSON.parse(guardados);
        } catch (error) {
            console.warn("[TubesTer] No se pudieron leer los perfiles guardados de jugadores.", error);
            return;
        }
        if (!Array.isArray(datos)) {
            console.warn("[TubesTer] El formato de los perfiles guardados no es válido.");
            return;
        }

        datos.slice(0, perfilesJugadores.length).forEach((perfil, indice) => {
            if (!perfil || typeof perfil !== "object") return;
            const nombre = typeof perfil.nombre === "string" ? perfil.nombre.trim().slice(0, 24) : "";
            const color1 = /^#[\da-f]{6}$/i.test(perfil.color1) ? perfil.color1 : null;
            const color2 = /^#[\da-f]{6}$/i.test(perfil.color2) ? perfil.color2 : null;
            if (nombre) perfilesJugadores[indice].nombre = nombre;
            if (perfil.estiloColor === "fijo" || perfil.estiloColor === "degradado") {
                perfilesJugadores[indice].estiloColor = perfil.estiloColor;
            }
            if (color1) perfilesJugadores[indice].color1 = color1;
            if (color2) perfilesJugadores[indice].color2 = color2;
        });
    }

    /**
     * Aplica al texto de un jugador el color sólido o degradado de su perfil.
     * @param {HTMLElement} elemento - Elemento que muestra el nombre.
     * @param {Object} perfil - Perfil visual del jugador.
     */
    function aplicarEstiloNombreJugador(elemento, perfil) {
        elemento.style.backgroundImage = "";
        elemento.style.backgroundClip = "";
        elemento.style.webkitBackgroundClip = "";
        elemento.style.webkitTextFillColor = "";
        elemento.style.color = perfil.color1;
        if (perfil.estiloColor === "degradado") {
            elemento.style.backgroundImage = `linear-gradient(90deg, ${perfil.color1}, ${perfil.color2})`;
            elemento.style.backgroundClip = "text";
            elemento.style.webkitBackgroundClip = "text";
            elemento.style.color = "transparent";
            elemento.style.webkitTextFillColor = "transparent";
        }
    }

    /**
     * Renderiza la lista de jugadores, el selector inicial y los controles de dificultad.
     */
    function actualizarConfiguracionJugadores() {
        const cantidad = Number(cantidadJugadores.value);
        valorCantidadJugadores.textContent = String(cantidad);
        const variosJugadores = cantidad > 1;
        const ordenTurno = document.querySelector('input[name="orden-turno"]:checked')?.value;
        opcionesConfiguracionJugadores.classList.toggle("oculto", !variosJugadores);
        ayudaNumeroJugadores.classList.toggle("oculto", variosJugadores);
        ayudaOrdenTurno.textContent = ordenTurno === "aleatorio"
            ? "En modo aleatorio todos juegan una vez antes de repetir turno."
            : "En modo secuencial se sigue el orden de los jugadores desde quien inicia y se vuelve al primero al completar la ronda.";
        configuracionDuracionCompartida.classList.toggle(
            "oculto",
            dificultadPartida === "individual" && variosJugadores
        );
        configuracionDuracionIndividual.classList.toggle(
            "oculto",
            dificultadPartida !== "individual" || !variosJugadores
        );

        const jugadorInicialActual = Number(selectorJugadorInicial.value);
        selectorJugadorInicial.replaceChildren();
        for (let indice = 0; indice < cantidad; indice += 1) {
            selectorJugadorInicial.appendChild(new Option(
                `${indice + 1} - ${perfilesJugadores[indice].nombre}`,
                String(indice)
            ));
        }
        selectorJugadorInicial.value = Number.isInteger(jugadorInicialActual) && jugadorInicialActual < cantidad
            ? String(jugadorInicialActual)
            : "0";

        if (dificultadPartida === "individual" && variosJugadores) {
            listaJugadoresConfiguracion.classList.add("oculto");
            renderizarDificultadesJugadores();
            return;
        }

        opcionesDuracionJugadores.replaceChildren();
        listaJugadoresConfiguracion.classList.remove("oculto");
        listaJugadoresConfiguracion.replaceChildren();

        for (let indice = 0; indice < cantidad; indice += 1) {
            const perfil = perfilesJugadores[indice];
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "boton-perfil-jugador";
            boton.dataset.jugadorIndice = String(indice);
            boton.setAttribute("aria-label", `Editar perfil de ${perfil.nombre}`);
            boton.title = "Editar nombre y color";

            const nombre = document.createElement("span");
            nombre.className = "nombre-perfil-jugador";
            nombre.textContent = perfil.nombre;
            aplicarEstiloNombreJugador(nombre, perfil);

            const editar = document.createElement("span");
            editar.className = "ayuda-editar-perfil-jugador";
            editar.textContent = "Editar";
            boton.append(nombre, editar);
            listaJugadoresConfiguracion.appendChild(boton);
        }
    }

    /**
     * Sincroniza el jugador activo, su dificultad y el indicador visible en la partida.
     */
    function actualizarDificultadEnPartida() {
        const cantidadJugadoresPartida = Number(cantidadJugadores.value);
        const dificultadIndividualActiva = dificultadPartida === "individual" && cantidadJugadoresPartida > 1;
        const perfil = perfilesJugadores[jugadorActual] || perfilesJugadores[0];
        indicadorJugador.style.backgroundImage = "";
        indicadorJugador.style.backgroundClip = "";
        indicadorJugador.style.webkitBackgroundClip = "";
        indicadorJugador.style.color = "";

        if (!dificultadIndividualActiva) {
            const dificultadCompartida = document.querySelector('input[name="duracion"]:checked');
            if (dificultadCompartida) {
                aplicarDuracionDificultad(dificultadCompartida.value);
            }
        } else {
            const dificultad = duracionesJugadores[jugadorActual] || "aficionado";
            aplicarDuracionDificultad(dificultad);
        }

        if (cantidadJugadoresPartida > 1) {
            const icono = document.createElement("span");
            icono.textContent = "🎮 ";
            icono.setAttribute("aria-hidden", "true");
            const nombre = document.createElement("span");
            nombre.textContent = perfil.nombre;
            aplicarEstiloNombreJugador(nombre, perfil);
            indicadorJugador.replaceChildren(icono, nombre);
            indicadorJugador.classList.remove("oculto");
        } else {
            indicadorJugador.classList.add("oculto");
        }
    }

    /**
     * Crea el orden de una ronda comenzando siempre por el jugador inicial seleccionado.
     * @param {number} inicial - Índice del jugador inicial.
     * @param {number} cantidad - Número de jugadores de la partida.
     * @returns {number[]} Índices de jugadores en el orden de la ronda.
     */
    function crearOrdenTurnos(inicial, cantidad) {
        const restantes = Array.from(
            { length: cantidad - 1 },
            (_, indice) => (inicial + indice + 1) % cantidad
        );
        if (ordenTurnosAleatorio) {
            for (let indice = restantes.length - 1; indice > 0; indice -= 1) {
                const aleatorio = Math.floor(Math.random() * (indice + 1));
                [restantes[indice], restantes[aleatorio]] = [restantes[aleatorio], restantes[indice]];
            }
        }
        return [inicial, ...restantes];
    }

    /**
     * Inicia el orden de turnos para una partida clásica o Tubester.
     */
    function iniciarTurnosPartida() {
        const cantidad = Number(cantidadJugadores.value);
        const inicialSeleccionado = Number(selectorJugadorInicial.value);
        const inicial = Number.isInteger(inicialSeleccionado) && inicialSeleccionado >= 0 && inicialSeleccionado < cantidad
            ? inicialSeleccionado
            : 0;
        ordenTurnosAleatorio = document.querySelector('input[name="orden-turno"]:checked')?.value === "aleatorio";
        ordenTurnosPartida = crearOrdenTurnos(inicial, cantidad);
        posicionTurnoActual = 0;
        jugadorActual = ordenTurnosPartida[0];
    }

    /**
     * Pasa al siguiente jugador; en modo aleatorio vuelve a sortear al completar cada ciclo.
     */
    function avanzarJugadorActual() {
        if (ordenTurnosPartida.length <= 1) return;
        posicionTurnoActual += 1;
        if (posicionTurnoActual >= ordenTurnosPartida.length) {
            ordenTurnosPartida = crearOrdenTurnos(ordenTurnosPartida[0], ordenTurnosPartida.length);
            posicionTurnoActual = 0;
        }
        jugadorActual = ordenTurnosPartida[posicionTurnoActual];
    }

    /**
     * Construye una fila de dificultades individuales por jugador.
     */
    function renderizarDificultadesJugadores() {
        const opciones = [
            { valor: "melomano", texto: "Melo..", etiqueta: "Melómano, 15 segundos" },
            { valor: "aficionado", texto: "Afic..", etiqueta: "Aficionado, 30 segundos" },
            { valor: "amusia", texto: "Amus..", etiqueta: "Amusia, 60 segundos" },
            { valor: "chill", texto: "Chill", etiqueta: "Chill, canción completa" }
        ];
        const totalJugadores = Number(cantidadJugadores.value);
        opcionesDuracionJugadores.replaceChildren();

        for (let indice = 0; indice < totalJugadores; indice += 1) {
            const fila = document.createElement("div");
            fila.className = "fila-dificultad-jugador";

            const perfil = perfilesJugadores[indice];
            const nombre = document.createElement("button");
            nombre.type = "button";
            nombre.className = "nombre-jugador-dificultad";
            nombre.dataset.jugadorIndice = String(indice);
            nombre.setAttribute("aria-label", `Editar perfil de ${perfil.nombre}`);
            nombre.title = "Editar nombre y color";
            nombre.textContent = perfil.nombre;
            aplicarEstiloNombreJugador(nombre, perfil);
            fila.appendChild(nombre);

            const controles = document.createElement("div");
            controles.className = "opciones-segmentadas opciones-duracion-jugador";
            opciones.forEach(opcion => {
                const etiqueta = document.createElement("label");
                etiqueta.className = "opcion-segmentada opcion-duracion-jugador";

                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = `duracion-jugador-${indice}`;
                radio.value = opcion.valor;
                radio.checked = duracionesJugadores[indice] === opcion.valor;
                radio.setAttribute("aria-label", `${perfil.nombre}: ${opcion.etiqueta}`);
                radio.addEventListener("change", () => {
                    duracionesJugadores[indice] = opcion.valor;
                });

                const texto = document.createElement("span");
                texto.textContent = opcion.texto;
                texto.title = opcion.etiqueta;
                etiqueta.append(radio, texto);
                controles.appendChild(etiqueta);
            });

            fila.appendChild(controles);
            opcionesDuracionJugadores.appendChild(fila);
        }
    }

    /**
     * Abre el editor del perfil asociado a un jugador.
     * @param {number} indice - Índice del jugador.
     * @param {HTMLElement} elementoOrigen - Botón que abrió el editor.
     */
    function abrirEditorJugador(indice, elementoOrigen) {
        const perfil = perfilesJugadores[indice];
        if (!perfil) return;

        indiceJugadorEditado = indice;
        elementoEnfoqueEditorJugador = elementoOrigen;
        document.getElementById("titulo-editor-jugador").textContent = `Editar ${perfil.nombre}`;
        inputNombreJugador.value = perfil.nombre;
        colorFijoJugador.value = perfil.color1;
        colorInicioDegradadoJugador.value = perfil.color1;
        colorFinDegradadoJugador.value = perfil.color2;
        document.querySelector(`input[name="estilo-color-jugador"][value="${perfil.estiloColor}"]`).checked = true;
        actualizarCamposColorJugador();
        estadoEditorJugador.textContent = "";
        estadoEditorJugador.classList.remove("error");
        modalEditorJugador.classList.remove("oculto");
        inputNombreJugador.focus();
        inputNombreJugador.select();
    }

    /**
     * Muestra solo el control de color correspondiente al estilo elegido.
     */
    function actualizarCamposColorJugador() {
        const estilo = document.querySelector('input[name="estilo-color-jugador"]:checked').value;
        const degradado = estilo === "degradado";
        campoColorFijoJugador.classList.toggle("oculto", degradado);
        camposColoresDegradadoJugador.classList.toggle("oculto", !degradado);
    }

    /**
     * Elige un color legible de la paleta para un nombre fijo o un degradado.
     */
    function elegirColoresAleatoriosJugador() {
        const paleta = coloresInicialesJugadores;
        const colorAleatorio = () => paleta[Math.floor(Math.random() * paleta.length)];
        const estilo = document.querySelector('input[name="estilo-color-jugador"]:checked').value;
        if (estilo === "fijo") {
            colorFijoJugador.value = colorAleatorio();
            return;
        }

        const inicio = colorAleatorio();
        let fin = colorAleatorio();
        while (fin === inicio) fin = colorAleatorio();
        colorInicioDegradadoJugador.value = inicio;
        colorFinDegradadoJugador.value = fin;
    }

    /**
     * Guarda el perfil editado en memoria y en el almacenamiento local del navegador.
     */
    function guardarPerfilJugador(evento) {
        evento.preventDefault();
        if (indiceJugadorEditado === null) return;

        const nombre = inputNombreJugador.value.trim();
        if (!nombre) {
            inputNombreJugador.setCustomValidity("Escribe un nombre para el jugador.");
            inputNombreJugador.reportValidity();
            inputNombreJugador.setCustomValidity("");
            return;
        }

        const estiloColor = document.querySelector('input[name="estilo-color-jugador"]:checked').value;
        const perfilActual = perfilesJugadores[indiceJugadorEditado];
        const perfilActualizado = {
            nombre: nombre.slice(0, 24),
            estiloColor,
            color1: estiloColor === "fijo" ? colorFijoJugador.value : colorInicioDegradadoJugador.value,
            color2: estiloColor === "fijo" ? perfilActual.color2 : colorFinDegradadoJugador.value
        };
        const perfilesActualizados = perfilesJugadores.map((perfil, indice) =>
            indice === indiceJugadorEditado ? perfilActualizado : perfil
        );

        try {
            localStorage.setItem(clavePerfilesJugadores, JSON.stringify(perfilesActualizados));
        } catch (error) {
            console.error("[TubesTer] No se pudo guardar el perfil del jugador.", error);
            estadoEditorJugador.textContent = "No se pudo guardar el perfil en este navegador. Revisa el almacenamiento disponible.";
            estadoEditorJugador.classList.add("error");
            return;
        }

        perfilesJugadores[indiceJugadorEditado] = perfilActualizado;
        actualizarConfiguracionJugadores();
        cerrarEditorJugador();
    }

    /**
     * Cierra el editor y devuelve el foco al jugador que se estaba editando.
     */
    function cerrarEditorJugador() {
        const indiceCerrado = indiceJugadorEditado;
        modalEditorJugador.classList.add("oculto");
        indiceJugadorEditado = null;
        if (elementoEnfoqueEditorJugador && elementoEnfoqueEditorJugador.isConnected) {
            elementoEnfoqueEditorJugador.focus();
        } else if (indiceCerrado !== null) {
            document.querySelector(`[data-jugador-indice="${indiceCerrado}"]`)?.focus();
        }
        elementoEnfoqueEditorJugador = null;
    }

    /**
     * Inicia el conteo del fragmento; el tiempo avanza solo mientras el audio se reproduce.
     * @param {number} segundosTotales - Duración de escucha en segundos.
     */
    function iniciarTemporizador(segundosTotales) {
        detenerTemporizador();
        estadoJuego.tiempoRestante = segundosTotales;
        const total = segundosTotales;

        actualizarVisualTemporizador(estadoJuego.tiempoRestante, total);

        estadoJuego.intervaloTemporizador = setInterval(() => {
            if (!estadoJuego.estaReproduciendo) return;

            estadoJuego.tiempoRestante -= 0.25;

            if (estadoJuego.tiempoRestante <= 0) {
                detenerTemporizador();
                tiempoAgotadoModoCiego();
            } else {
                actualizarVisualTemporizador(estadoJuego.tiempoRestante, total);
            }
        }, 250);
    }

    /**
     * Actualiza el tiempo restante y degrada la barra de progreso de verde a rojo.
     * @param {number} restante - Segundos que quedan en el fragmento.
     * @param {number} total - Duración inicial del fragmento.
     */
    function actualizarVisualTemporizador(restante, total) {
        const segEnteros = Math.ceil(restante);
        temporizadorSegundos.textContent = `${segEnteros}s`;
        const porcentaje = Math.max(0, Math.min(100, (restante / total) * 100));
        barraProgresoRelleno.style.width = `${porcentaje}%`;
        const transcurrido = 1 - porcentaje / 100;
        const rojo = Math.round(30 + (255 - 30) * transcurrido);
        const verde = Math.round(215 + (59 - 215) * transcurrido);
        const azul = Math.round(96 + (48 - 96) * transcurrido);
        barraProgresoRelleno.style.backgroundColor = `rgb(${rojo}, ${verde}, ${azul})`;
    }

    /**
     * Detiene el intervalo de escucha si hay uno activo.
     */
    function detenerTemporizador() {
        if (estadoJuego.intervaloTemporizador) {
            clearInterval(estadoJuego.intervaloTemporizador);
            estadoJuego.intervaloTemporizador = null;
        }
    }

    /**
     * Alterna entre pausar y reanudar la canción durante el modo ciego.
     */
    function togglePlayPause() {
        if (!ytPlayer || !estadoJuego.inicioReproduccionSolicitado) return;

        if (estadoJuego.estaReproduciendo) {
            ytPlayer.pauseVideo();
        } else {
            ytPlayer.unMute();
            ytPlayer.playVideo();
        }
    }

    /**
     * Cambia el texto del control de escucha según el estado del reproductor.
     * @param {boolean} reproduciendo - Indica si el video está reproduciéndose.
     */
    function actualizarBotonPlayPause(reproduciendo) {
        btnPlayPause.textContent = reproduciendo ? "⏸️ Pausar" : "▶️ Reanudar";
    }

    /**
     * Guarda el punto de corte y programa la revelación de la canción tras dos segundos.
     */
    function tiempoAgotadoModoCiego() {
        if (estadoJuego.tiempoAgotado || !estadoJuego.cancionActual) return;

        estadoJuego.tiempoAgotado = true;
        console.log("[TubesTer] Tiempo agotado. Guardando corte.");
        if (ytPlayer && ytPlayer.getCurrentTime) {
            estadoJuego.timestampCorte = ytPlayer.getCurrentTime();
        }
        if (ytPlayer && ytPlayer.pauseVideo) {
            ytPlayer.pauseVideo();
        }
        estadoReproduccion.textContent = "⏱️ ¡Tiempo terminado! Revelando la canción en 2 segundos...";
        ecualizadorOndas.classList.remove("sonando");
        estadoJuego.temporizadorRevelacion = setTimeout(() => {
            estadoJuego.temporizadorRevelacion = null;
            revelarCarta();
        }, 2000);
    }

    // =========================================================================
    // 6. PANTALLA DE REVELACIÓN Y CONTROLES DUALES (FASE 4)
    // =========================================================================

    /**
     * Separa el año de la fecha de lanzamiento para la pantalla de revelación.
     * @param {string} fechaStr - Fecha con formato AAAA-MM-DD.
     * @returns {{anio: string, fechaCompleta: string}} Año y fecha que se mostrarán.
     */
    function extraerDatosFecha(fechaStr) {
        if (!fechaStr) return { anio: "----", fechaCompleta: "Desconocida" };
        const partes = fechaStr.split("-");
        const anio = partes[0] || "----";
        return {
            anio: anio,
            fechaCompleta: fechaStr
        };
    }

    /**
     * Sustituye la cortina, muestra los datos de la canción y reproduce desde el inicio.
     */
    function revelarCarta() {
        detenerTemporizadorInicio();
        detenerTemporizador();
        if (estadoJuego.temporizadorRevelacion) {
            clearTimeout(estadoJuego.temporizadorRevelacion);
            estadoJuego.temporizadorRevelacion = null;
        }

        if (!estadoJuego.tiempoAgotado && ytPlayer && ytPlayer.getCurrentTime) {
            estadoJuego.timestampCorte = ytPlayer.getCurrentTime();
        }

        const cancion = estadoJuego.cancionActual;
        if (!cancion) return;

        // Retirar cortina (video visible)
        cortinaCiega.classList.add("oculto");
        document.querySelector(".contenedor-principal").classList.add("revelacion-activa");
        indicadorIdCarta.classList.add("oculto");
        indicadorMarca.classList.remove("oculto");

        bloqueModoCiego.classList.add("oculto");
        bloqueRevelacion.classList.remove("oculto");

        badgeModoJuego.textContent = "🎉 Canción revelada";
        badgeModoJuego.className = "badge-modo revelado";

        const { anio, fechaCompleta } = extraerDatosFecha(cancion.lanzamiento);
        revelacionAno.textContent = anio;
        revelacionCancion.textContent = cancion.titulo;
        revelacionArtista.textContent = cancion.artista;
        revelacionAlbum.textContent = cancion.album || "Sencillo / Desconocido";
        revelacionFecha.textContent = fechaCompleta;

        estadoRevelacion.textContent = "▶️ Reproduciendo canción desde el inicio.";
        if (ytPlayer && estadoJuego.reproductorListo && typeof ytPlayer.seekTo === "function") {
            ytPlayer.seekTo(0, true);
            ytPlayer.unMute();
            ytPlayer.setVolume(100);
            ytPlayer.playVideo();
            actualizarBotonToggleVideo(true);
        } else {
            estadoRevelacion.textContent = "El reproductor todavía se está preparando. Intenta de nuevo en unos segundos.";
            actualizarBotonToggleVideo(false);
        }

        console.log(`[TubesTer] Canción revelada: ${cancion.titulo} (${anio}) | Corte: ${Math.floor(estadoJuego.timestampCorte)}s`);
    }

    /**
     * Reinicia la canción revelada desde el segundo cero.
     */
    function reproducirDesdeInicio() {
        if (!ytPlayer || !estadoJuego.reproductorListo || typeof ytPlayer.seekTo !== "function") {
            estadoRevelacion.textContent = "El reproductor todavía se está preparando. Intenta de nuevo en unos segundos.";
            return;
        }
        ytPlayer.seekTo(0, true);
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        ytPlayer.playVideo();
        estadoRevelacion.textContent = "▶️ Festejo: Sonando desde el inicio (0:00)";
        actualizarBotonToggleVideo(true);
    }

    /**
     * Reanuda el video revelado desde el punto donde terminó el fragmento a ciegas.
     */
    function continuarDesdeCorte() {
        if (!ytPlayer || !estadoJuego.reproductorListo || typeof ytPlayer.seekTo !== "function") {
            estadoRevelacion.textContent = "El reproductor todavía se está preparando. Intenta de nuevo en unos segundos.";
            return;
        }
        const puntoCorte = estadoJuego.timestampCorte || estadoJuego.timestampInicio || 0;
        ytPlayer.seekTo(puntoCorte, true);
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        ytPlayer.playVideo();
        estadoRevelacion.textContent = `🔀 Continuando reproducción desde el segundo ${Math.floor(puntoCorte)}s`;
        actualizarBotonToggleVideo(true);
    }

    /**
     * Alterna la reproducción del video visible en la pantalla de revelación.
     */
    function toggleVideoRevelado() {
        if (!ytPlayer || !estadoJuego.reproductorListo) {
            estadoRevelacion.textContent = "El reproductor todavía se está preparando. Intenta de nuevo en unos segundos.";
            return;
        }
        if (estadoJuego.estaReproduciendo) {
            ytPlayer.pauseVideo();
            estadoRevelacion.textContent = "⏸️ Video en pausa";
            actualizarBotonToggleVideo(false);
        } else {
            ytPlayer.playVideo();
            estadoRevelacion.textContent = "▶️ Reproduciendo video";
            actualizarBotonToggleVideo(true);
        }
    }

    /**
     * Sincroniza icono, etiqueta accesible y tooltip del control de pausa/reanudación.
     * @param {boolean} reproduciendo - Indica si el video está reproduciéndose.
     */
    function actualizarBotonToggleVideo(reproduciendo) {
        const accion = reproduciendo ? "Pausar video" : "Reanudar video";
        btnToggleVideo.textContent = reproduciendo ? "⏸️" : "▶️";
        btnToggleVideo.setAttribute("aria-label", accion);
        btnToggleVideo.title = accion;
    }

    /**
     * Inicia una partida Tubester y prepara el primer sorteo del grupo filtrado.
     */
    function iniciarPartidaTubester() {
        const cancionesElegibles = obtenerCancionesElegiblesTubester();
        const rondasActivadas = btnRondasTubester.getAttribute("aria-pressed") === "true";
        const cantidadRondas = Number(cantidadRondasTubester.value);
        const cancionesRequeridas = cantidadRondas * Number(cantidadJugadores.value);
        if (cancionesElegibles.length === 0 ||
            (rondasActivadas && cancionesElegibles.length < cancionesRequeridas)) {
            actualizarDisponibilidadTubester();
            return;
        }

        estadoPartidaTubester.activa = true;
        estadoPartidaTubester.rondasActivadas = rondasActivadas;
        estadoPartidaTubester.cantidadRondas = cantidadRondas;
        estadoPartidaTubester.rondaActual = 1;
        iniciarTurnosPartida();
        estadoPartidaTubester.cancionesDisponibles = cancionesElegibles;
        estadoPartidaTubester.cancionesRestantes = [...cancionesElegibles];
        elegirSiguienteCancionTubester();
    }

    /**
     * Escoge al azar una canción no usada; repone el conjunto cuando se agota.
     */
    function elegirSiguienteCancionTubester() {
        if (estadoPartidaTubester.cancionesRestantes.length === 0) {
            estadoPartidaTubester.cancionesRestantes = [...estadoPartidaTubester.cancionesDisponibles];
        }

        const indiceAleatorio = Math.floor(Math.random() * estadoPartidaTubester.cancionesRestantes.length);
        const [cancionElegida] = estadoPartidaTubester.cancionesRestantes.splice(indiceAleatorio, 1);
        const idCarta = Array.isArray(cancionElegida.ids) ? cancionElegida.ids[0] : "";
        iniciarModoCiego(cancionElegida, idCarta);
    }

    /**
     * Actualiza el indicador de ronda y el texto de avanzar según el progreso.
     */
    function actualizarIndicadorRondaTubester() {
        if (!estadoPartidaTubester.activa || !estadoPartidaTubester.rondasActivadas) {
            indicadorRondaTubester.classList.add("oculto");
            btnSiguienteCarta.textContent = "🃏 Siguiente Carta";
            return;
        }

        const esUltimoTurnoDeRonda = ordenTurnosPartida.length <= 1 ||
            posicionTurnoActual === ordenTurnosPartida.length - 1;
        indicadorRondaTubester.textContent = `Ronda ${estadoPartidaTubester.rondaActual} de ${estadoPartidaTubester.cantidadRondas}`;
        indicadorRondaTubester.classList.remove("oculto");
        btnSiguienteCarta.textContent = estadoPartidaTubester.rondaActual >= estadoPartidaTubester.cantidadRondas &&
            esUltimoTurnoDeRonda
            ? "🏁 Finalizar partida"
            : "🃏 Siguiente Carta";
    }

    /**
     * Avanza de ronda, termina al alcanzar el límite o sortea otra canción.
     */
    function avanzarPartidaTubester() {
        const esUltimoTurnoDeRonda = ordenTurnosPartida.length <= 1 ||
            posicionTurnoActual === ordenTurnosPartida.length - 1;
        if (estadoPartidaTubester.rondasActivadas &&
            estadoPartidaTubester.rondaActual >= estadoPartidaTubester.cantidadRondas &&
            esUltimoTurnoDeRonda) {
            finalizarPartida();
            return;
        }

        avanzarJugadorActual();
        if (estadoPartidaTubester.rondasActivadas && esUltimoTurnoDeRonda) {
            estadoPartidaTubester.rondaActual += 1;
        }
        elegirSiguienteCancionTubester();
    }

    /**
     * Limpia el estado de la ronda actual y vuelve directamente al escáner del juego.
     */
    function siguienteCarta() {
        if (estadoPartidaTubester.activa) {
            avanzarPartidaTubester();
            return;
        }

        detenerTemporizadorInicio();
        if (ytPlayer && ytPlayer.stopVideo) {
            ytPlayer.stopVideo();
        }
        estadoJuego.estaReproduciendo = false;
        detenerTemporizador();
        if (estadoJuego.temporizadorRevelacion) {
            clearTimeout(estadoJuego.temporizadorRevelacion);
            estadoJuego.temporizadorRevelacion = null;
        }

        estadoJuego.cancionActual = null;
        estadoJuego.saltoRealizado = false;
        estadoJuego.tiempoAgotado = false;
        estadoJuego.timestampCorte = 0;
        estadoJuego.timestampInicio = 0;
        document.querySelector(".contenedor-principal").classList.remove("revelacion-activa");
        indicadorMarca.classList.add("oculto");
        indicadorIdCarta.classList.remove("oculto");

        avanzarJugadorActual();
        iniciarScanner();
    }

    /**
     * Finaliza la partida desde el modo ciego.
     */
    function cancelarJuego() {
        finalizarPartida();
    }

    /**
     * Detiene reproductor y temporizadores, limpia la ronda y vuelve al menú principal.
     */
    function finalizarPartida() {
        detenerTemporizadorInicio();
        detenerTemporizador();
        if (estadoJuego.temporizadorRevelacion) {
            clearTimeout(estadoJuego.temporizadorRevelacion);
            estadoJuego.temporizadorRevelacion = null;
        }
        if (ytPlayer && ytPlayer.stopVideo) {
            ytPlayer.stopVideo();
        }

        estadoJuego.cancionActual = null;
        estadoJuego.saltoRealizado = false;
        estadoJuego.tiempoAgotado = false;
        estadoJuego.timestampCorte = 0;
        estadoJuego.timestampInicio = 0;
        estadoPartidaTubester.activa = false;
        estadoPartidaTubester.rondasActivadas = false;
        estadoPartidaTubester.rondaActual = 0;
        estadoPartidaTubester.cancionesDisponibles = [];
        estadoPartidaTubester.cancionesRestantes = [];
        indicadorRondaTubester.classList.add("oculto");
        indicadorJugador.classList.add("oculto");
        jugadorActual = 0;
        btnSiguienteCarta.textContent = "🃏 Siguiente Carta";
        seccionJuego.classList.add("oculto");
        seccionConfiguracion.classList.add("oculto");
        seccionConfiguracionTubester.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionMenu.classList.remove("oculto");
        document.querySelector(".contenedor-principal").classList.remove("revelacion-activa");
        indicadorMarca.classList.add("oculto");
        indicadorIdCarta.classList.remove("oculto");
        cortinaCiega.classList.remove("oculto");
        bloqueRevelacion.classList.add("oculto");
        bloqueModoCiego.classList.remove("oculto");
    }

    // =========================================================================
    // 7. PROCESAMIENTO DE CÓDIGOS QR
    // =========================================================================

    /**
     * Busca el ID escaneado y abre la ronda o el aviso de carta no registrada.
     * @param {string} rawId - Contenido leído del código QR.
     */
    function procesarCodigo(rawId) {
        const id = rawId.trim();
        const cancion = buscarCancionPorId(id);

        if (cancion) {
            console.log("[TubesTer] Carta identificada:", cancion);
            iniciarModoCiego(cancion, id);
        } else {
            seccionConfiguracion.classList.add("oculto");
            seccionMenu.classList.add("oculto");
            seccionJuego.classList.add("oculto");
            codigoEscaneado.textContent = id.slice(-5);
            seccionResultado.classList.remove("oculto");
        }
    }

    // =========================================================================
    // 8. ESCÁNER QR DEL JUEGO (html5-qrcode optimizado)
    // =========================================================================

    /**
     * Abre el modal e inicia la cámara para leer una carta durante la partida.
     */
    async function iniciarScanner() {
        if (typeof Html5Qrcode === "undefined") {
            alert("Error: La librería html5-qrcode no se pudo cargar. Revisa tu conexión a internet.");
            return;
        }

        // Si la cámara de registro estaba activa, la detenemos para liberar el hardware
        if (html5QrCodeRegistro && isScanningRegistro) {
            await detenerScannerRegistro();
        }

        scannerError.classList.add("oculto");
        scannerError.textContent = "";
        modalScanner.classList.remove("oculto");

        try {
            if (!html5QrCode) {
                html5QrCode = new Html5Qrcode("reader");
            }

            const config = {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            };

            await html5QrCode.start(
                { facingMode: "environment" },
                config,
                onScanSuccess,
                () => {}
            );

            isScanning = true;
        } catch (err) {
            console.error("[TubesTer] Error al iniciar cámara:", err);
            mostrarErrorScanner(obtenerMensajeError(err));
        }
    }

    /**
     * Detiene la cámara del juego y cierra su modal.
     */
    async function detenerScanner() {
        if (html5QrCode && isScanning) {
            try {
                await html5QrCode.stop();
            } catch (err) {
                console.warn("[TubesTer] Error al detener escáner:", err);
            } finally {
                isScanning = false;
            }
        }
        modalScanner.classList.add("oculto");
    }

    /**
     * Callback del lector de juego: detiene la cámara y procesa el QR reconocido.
     * @param {string} decodedText - Texto decodificado del QR.
     */
    async function onScanSuccess(decodedText) {
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
        await detenerScanner();
        procesarCodigo(decodedText);
    }

    /**
     * Convierte errores comunes de cámara en instrucciones comprensibles para el usuario.
     * @param {unknown} error - Error devuelto al iniciar la cámara.
     * @returns {string} Mensaje de error localizado.
     */
    function obtenerMensajeError(error) {
        const errorStr = String(error).toLowerCase();
        if (errorStr.includes("notallowederror") || errorStr.includes("permission")) {
            return "Permiso denegado: Por favor habilita el permiso de cámara en tu navegador.";
        }
        if (errorStr.includes("notfounderror") || errorStr.includes("devicesnotfound")) {
            return "No se encontró ninguna cámara disponible en tu dispositivo.";
        }
        return "No fue posible acceder a la cámara. Verifica los permisos del navegador.";
    }

    /**
     * Presenta un error en el modal del escáner de partida.
     * @param {string} mensaje - Mensaje que se mostrará.
     */
    function mostrarErrorScanner(mensaje) {
        scannerError.textContent = mensaje;
        scannerError.classList.remove("oculto");
    }

    // =========================================================================
    // 9. HERRAMIENTA DE REGISTRO DE CARTAS FÍSICAS (V1.0)
    // =========================================================================

    /**
     * Renderiza la lista visual de canciones pendientes acumuladas.
     */
    function renderizarListaPendientes() {
        contadorPendientes.textContent = cartasPendientes.length;

        // Habilitar o deshabilitar botones según si hay cartas
        const hayCartas = cartasPendientes.length > 0;
        btnCopiarPendientes.disabled = !hayCartas;
        btnDescargarPendientes.disabled = !hayCartas;

        if (!hayCartas) {
            listaPendientes.innerHTML = `<p class="texto-vacio">Aún no has registrado canciones en esta sesión.</p>`;
            return;
        }

        listaPendientes.innerHTML = "";
        cartasPendientes.forEach((carta, index) => {
            const item = document.createElement("div");
            item.className = "item-pendiente";
            const detalles = document.createElement("div");
            const id = document.createElement("span");
            id.className = "item-id";
            id.textContent = carta.id;
            const artista = document.createElement("span");
            artista.className = "item-referencia";
            artista.textContent = carta.artista || carta.referencia || "Sin artista";
            const titulo = document.createElement("span");
            titulo.className = "item-referencia";
            titulo.textContent = carta.titulo || "Sin canción";
            detalles.append(id, artista, titulo);

            const eliminar = document.createElement("button");
            eliminar.className = "btn-eliminar-item";
            eliminar.dataset.index = String(index);
            eliminar.title = "Eliminar";
            eliminar.setAttribute("aria-label", `Eliminar canción ${carta.id}`);
            eliminar.textContent = "×";
            item.append(detalles, eliminar);
            listaPendientes.appendChild(item);
        });

        // Eventos para eliminar cartas individuales
        listaPendientes.querySelectorAll(".btn-eliminar-item").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const idx = parseInt(e.target.getAttribute("data-index"), 10);
                eliminarCartaPendiente(idx);
            });
        });
    }

    /**
     * Devuelve las etiquetas de versión de una canción, aceptando el formato anterior.
     * @param {Object} cancion - Registro del catálogo.
     * @returns {string[]} Etiquetas de versión normalizadas.
     */
    function obtenerVersionesCancion(cancion) {
        const versiones = Array.isArray(cancion.version) ? cancion.version : [cancion.version];
        return [...new Set(versiones
            .filter(version => typeof version === "string" && version.trim())
            .map(version => version.trim()))];
    }

    /**
     * Llena los filtros con las versiones y géneros que existen en el catálogo actual.
     */
    function actualizarFiltrosListaCanciones() {
        const agregarOpciones = (selector, valores, textoInicial) => {
            const seleccionAnterior = selector.value;
            selector.replaceChildren(new Option(textoInicial, ""));

            [...new Set(valores
                .filter(valor => typeof valor === "string" && valor.trim())
                .map(valor => valor.trim()))]
                .sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }))
                .forEach(valor => selector.add(new Option(valor, valor)));

            if ([...selector.options].some(opcion => opcion.value === seleccionAnterior)) {
                selector.value = seleccionAnterior;
            }
        };

        agregarOpciones(
            filtroVersionCanciones,
            cancionesDB.flatMap(obtenerVersionesCancion),
            "Todas las versiones"
        );
        agregarOpciones(
            filtroGeneroCanciones,
            cancionesDB.map(cancion => cancion.genero),
            "Todos los géneros"
        );
        actualizarOpcionesTubester();
    }

    /**
     * Actualiza las opciones disponibles de versión y género para configurar Tubester.
     */
    function actualizarOpcionesTubester() {
        const actualizarSelector = (selector, valores, textoInicial, seleccionados) => {
            const seleccionAnterior = selector.value;
            selector.replaceChildren(new Option(textoInicial, ""));
            [...new Set(valores
                .filter(valor => typeof valor === "string" && valor.trim())
                .map(valor => valor.trim()))]
                .sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }))
                .forEach(valor => selector.add(new Option(valor, valor)));
            if ([...selector.options].some(opcion => opcion.value === seleccionAnterior)) {
                selector.value = seleccionAnterior;
            }
            if (seleccionados) {
                seleccionados.forEach(valor => {
                    if (![...selector.options].some(opcion => opcion.value === valor)) {
                        seleccionados.delete(valor);
                    }
                });
            }
        };

        actualizarSelector(
            selectorVersionTubester,
            cancionesDB.flatMap(obtenerVersionesCancion),
            "Todas las versiones"
        );
        for (const version of versionesTubester.keys()) {
            if (![...selectorVersionTubester.options].some(opcion => opcion.value === version)) {
                versionesTubester.delete(version);
            }
        }
        actualizarSelector(
            selectorGeneroTubester,
            cancionesDB.map(cancion => cancion.genero),
            "Todos los géneros",
            generosTubester
        );
        renderizarOpcionesDecadasTubester();
        renderizarFiltrosTubester();
        actualizarDisponibilidadTubester();
    }

    /**
     * Devuelve canciones que coinciden con todos los filtros activos de Tubester.
     * Un conjunto vacío de filtros representa "todas".
     * @returns {Array<Object>} Canciones elegibles para la partida.
     */
    function obtenerCancionesElegiblesTubester() {
        const cancionesBase = obtenerCancionesBaseElegiblesTubester();
        if (!versionesTubester.size) return cancionesBase;

        const cancionesMuestreadas = new Set();
        versionesTubester.forEach(seleccion => {
            seleccion.cancionesSeleccionadas.forEach(cancion => cancionesMuestreadas.add(cancion));
        });
        return cancionesBase.filter(cancion => cancionesMuestreadas.has(cancion));
    }

    /**
     * Devuelve canciones que cumplen los filtros de género y década.
     * @returns {Array<Object>} Canciones base elegibles antes del muestreo por versión.
     */
    function obtenerCancionesBaseElegiblesTubester() {
        const cancionesBase = cancionesDB.filter(cancion =>
            (!generosTubester.size || generosTubester.has(cancion.genero)) &&
            (!decadasTubesterSeleccionadas.size || decadasTubesterSeleccionadas.has(obtenerClaveDecada(cancion)))
        );
        if (!muestrasDecadasTubester.size) return cancionesBase;

        const cancionesMuestreadas = new Set();
        muestrasDecadasTubester.forEach(muestra => {
            muestra.cancionesSeleccionadas.forEach(cancion => cancionesMuestreadas.add(cancion));
        });
        return cancionesBase.filter(cancion => cancionesMuestreadas.has(cancion));
    }

    /**
     * Crea una muestra aleatoria del porcentaje indicado, redondeando hacia arriba.
     * @param {Object[]} canciones - Canciones elegibles para el pack.
     * @param {number} porcentaje - Porcentaje que se conservará.
     * @returns {Set<Object>} Canciones seleccionadas aleatoriamente.
     */
    function crearMuestraAleatoriaTubester(canciones, porcentaje) {
        const cancionesBarajadas = canciones.slice();
        for (let indice = cancionesBarajadas.length - 1; indice > 0; indice -= 1) {
            const indiceAleatorio = Math.floor(Math.random() * (indice + 1));
            [cancionesBarajadas[indice], cancionesBarajadas[indiceAleatorio]] =
                [cancionesBarajadas[indiceAleatorio], cancionesBarajadas[indice]];
        }

        const cantidadSeleccionada = Math.ceil(cancionesBarajadas.length * porcentaje / 100);
        return new Set(cancionesBarajadas.slice(0, cantidadSeleccionada));
    }

    /**
     * Actualiza la muestra aleatoria de una década con su porcentaje actual.
     * @param {string} decada - Clave de década seleccionada.
     */
    function actualizarMuestraDecadaTubester(decada) {
        const muestra = muestrasDecadasTubester.get(decada);
        if (!muestra) return;

        mensajeSorteoDecadaTubester.textContent = "";
        const cancionesElegibles = cancionesDB.filter(cancion =>
            (!generosTubester.size || generosTubester.has(cancion.genero)) &&
            obtenerClaveDecada(cancion) === decada
        );
        muestra.cancionesSeleccionadas =
            crearMuestraAleatoriaTubester(cancionesElegibles, muestra.porcentaje);
    }

    /**
     * Actualiza la muestra aleatoria de una versión con su porcentaje actual.
     * @param {string} version - Versión de catálogo seleccionada.
     */
    function actualizarMuestraVersionTubester(version) {
        const seleccion = versionesTubester.get(version);
        if (!seleccion) return;

        mensajeSorteoVersionTubester.textContent = "";
        const cancionesElegibles = obtenerCancionesBaseElegiblesTubester()
            .filter(cancion => obtenerVersionesCancion(cancion).includes(version));
        seleccion.cancionesSeleccionadas =
            crearMuestraAleatoriaTubester(cancionesElegibles, seleccion.porcentaje);
    }

    /**
     * Vuelve a sortear las muestras activas tras cambiar género o década.
     */
    function actualizarMuestrasVersionesTubester() {
        versionesTubester.forEach((seleccion, version) => actualizarMuestraVersionTubester(version));
    }

    /**
     * Vuelve a sortear las muestras dependientes después de cambiar un filtro base.
     */
    function actualizarMuestrasDependientesTubester() {
        muestrasDecadasTubester.forEach((muestra, decada) => actualizarMuestraDecadaTubester(decada));
        actualizarMuestrasVersionesTubester();
    }

    /**
     * Renderiza las décadas seleccionables para el filtro independiente de Tubester.
     */
    function renderizarOpcionesDecadasTubester() {
        const decadaEnfocada = opcionesDecadasTubester.contains(document.activeElement)
            ? document.activeElement.dataset.decada
            : null;
        opcionesDecadasTubester.replaceChildren();

        const opciones = [
            { clave: "todas", etiqueta: "Todas las décadas" },
            ...decadasCatalogo
        ];
        opciones.forEach(periodo => {
            const etiqueta = document.createElement("label");
            etiqueta.className = "opcion-decada";

            const casilla = document.createElement("input");
            casilla.type = "checkbox";
            casilla.value = periodo.clave;
            casilla.dataset.decada = periodo.clave;
            casilla.checked = periodo.clave === "todas"
                ? decadasTubesterSeleccionadas.size === 0
                : decadasTubesterSeleccionadas.has(periodo.clave);

            const texto = document.createElement("span");
            texto.textContent = periodo.etiqueta;
            etiqueta.append(casilla, texto);
            opcionesDecadasTubester.appendChild(etiqueta);
        });

        if (decadaEnfocada) {
            opcionesDecadasTubester.querySelector(`[data-decada="${decadaEnfocada}"]`)?.focus();
        }
    }

    /**
     * Renderiza las etiquetas seleccionadas con un control para quitar cada filtro.
     * @param {Set<string>} seleccionados - Valores actualmente seleccionados.
     * @param {HTMLElement} contenedor - Contenedor visual de las etiquetas.
     * @param {string} tipo - Clave de versión o género.
     */
    function renderizarEtiquetasFiltroTubester(seleccionados, contenedor, tipo) {
        contenedor.replaceChildren();
        seleccionados.forEach(valor => {
            const etiqueta = document.createElement("span");
            etiqueta.className = "etiqueta-filtro-tubester";
            etiqueta.append(document.createTextNode(valor));

            const quitar = document.createElement("button");
            quitar.type = "button";
            quitar.className = "quitar-filtro-tubester";
            quitar.textContent = "×";
            quitar.setAttribute("aria-label", `Quitar ${tipo}: ${valor}`);
            quitar.addEventListener("click", () => {
                seleccionados.delete(valor);
                actualizarMuestrasDependientesTubester();
                renderizarFiltrosTubester();
                actualizarDisponibilidadTubester();
            });

            etiqueta.appendChild(quitar);
            contenedor.appendChild(etiqueta);
        });
    }

    /**
     * Refresca las etiquetas de filtros y su texto contextual de selección.
     */
    function renderizarFiltrosTubester() {
        renderizarVersionesTubester();
        renderizarDecadasSeleccionadasTubester();
        renderizarEtiquetasFiltroTubester(generosTubester, generosSeleccionadosTubester, "género");
        versionesSeleccionadasTubester.dataset.modo = versionesTubester.size ? "versiones seleccionadas" : "todas las versiones";
        generosSeleccionadosTubester.dataset.modo = generosTubester.size ? "géneros seleccionados" : "todos los géneros";
    }

    /**
     * Renderiza controles de porcentaje para versiones y décadas.
     */
    function renderizarVersionesTubester() {
        renderizarControlesMuestraTubester(versionesTubester, versionesSeleccionadasTubester, "version");
    }

    function renderizarDecadasSeleccionadasTubester() {
        renderizarControlesMuestraTubester(muestrasDecadasTubester, decadasSeleccionadasTubester, "decada");
    }

    function renderizarControlesMuestraTubester(selecciones, contenedor, tipo) {
        const esVersion = tipo === "version";
        const etiquetaTipo = esVersion ? "versión" : "década";
        contenedor.replaceChildren();
        selecciones.forEach((seleccion, nombreMuestra) => {
            const fila = document.createElement("div");
            fila.className = `fila-${tipo}-tubester`;
            fila.dataset.tipoMuestra = tipo;
            fila.dataset.nombreMuestra = nombreMuestra;

            const nombre = document.createElement("span");
            nombre.className = "nombre-muestra-tubester";
            nombre.textContent = nombreMuestra;

            const porcentaje = document.createElement("input");
            porcentaje.type = "range";
            porcentaje.className = `control-porcentaje-${tipo}-tubester`;
            porcentaje.min = "0";
            porcentaje.max = "100";
            porcentaje.step = "1";
            porcentaje.value = String(seleccion.porcentaje);
            porcentaje.dataset.tipoMuestra = tipo;
            porcentaje.dataset.nombreMuestra = nombreMuestra;
            porcentaje.setAttribute("aria-label", `Porcentaje de canciones de la ${etiquetaTipo} ${nombreMuestra}`);

            const valorPorcentaje = document.createElement("output");
            valorPorcentaje.className = "valor-porcentaje-version-tubester";
            valorPorcentaje.dataset.porcentaje = "";
            valorPorcentaje.textContent = `${seleccion.porcentaje}%`;

            const acciones = document.createElement("div");
            acciones.className = "acciones-version-tubester";

            const sortear = document.createElement("button");
            sortear.type = "button";
            sortear.className = "boton-sortear-version-tubester";
            sortear.dataset.accion = "sortear";
            sortear.textContent = "🎲";
            sortear.title = `Sortear un nuevo pack de la ${etiquetaTipo} ${nombreMuestra}`;
            sortear.setAttribute("aria-label", sortear.title);
            sortear.disabled = seleccion.porcentaje === 0 || seleccion.porcentaje === 100;

            acciones.appendChild(sortear);
            if (esVersion) {
                const quitar = document.createElement("button");
                quitar.type = "button";
                quitar.className = "quitar-filtro-tubester";
                quitar.dataset.accion = "quitar";
                quitar.textContent = "×";
                quitar.setAttribute("aria-label", `Quitar versión: ${nombreMuestra}`);
                acciones.appendChild(quitar);
            }
            fila.append(nombre, porcentaje, valorPorcentaje, acciones);
            contenedor.appendChild(fila);
        });
    }

    function manejarCambioPorcentajeMuestraTubester(evento) {
        const control = evento.target.closest('input[type="range"][data-tipo-muestra]');
        if (!control) return;

        const { tipoMuestra, nombreMuestra } = control.dataset;
        const seleccion = tipoMuestra === "version"
            ? versionesTubester.get(nombreMuestra)
            : muestrasDecadasTubester.get(nombreMuestra);
        if (!seleccion) return;

        seleccion.porcentaje = Number(control.value);
        const fila = control.closest(".fila-version-tubester, .fila-decada-tubester");
        fila.querySelector("[data-porcentaje]").textContent = `${seleccion.porcentaje}%`;
        fila.querySelector('[data-accion="sortear"]').disabled =
            seleccion.porcentaje === 0 || seleccion.porcentaje === 100;

        if (tipoMuestra === "version") {
            actualizarMuestraVersionTubester(nombreMuestra);
        } else {
            actualizarMuestraDecadaTubester(nombreMuestra);
            actualizarMuestrasVersionesTubester();
        }
        actualizarDisponibilidadTubester();
    }

    function manejarAccionMuestraTubester(evento) {
        const boton = evento.target.closest("button[data-accion]");
        if (!boton) return;

        const fila = boton.closest("[data-tipo-muestra]");
        const { tipoMuestra, nombreMuestra } = fila.dataset;
        if (boton.dataset.accion === "quitar" && tipoMuestra === "version") {
            versionesTubester.delete(nombreMuestra);
            mensajeSorteoVersionTubester.textContent = "";
            renderizarFiltrosTubester();
        } else if (boton.dataset.accion === "sortear") {
            if (tipoMuestra === "version") {
                actualizarMuestraVersionTubester(nombreMuestra);
                mensajeSorteoVersionTubester.textContent =
                    `¡Listo! Se actualizó el pack aleatorio de la versión ${nombreMuestra}.`;
            } else {
                actualizarMuestraDecadaTubester(nombreMuestra);
                actualizarMuestrasVersionesTubester();
                const etiqueta = decadasCatalogo.find(periodo => periodo.clave === nombreMuestra)?.etiqueta || nombreMuestra;
                mensajeSorteoDecadaTubester.textContent =
                    `¡Listo! Se actualizó el pack aleatorio de la década ${etiqueta}.`;
            }
        } else {
            return;
        }
        actualizarDisponibilidadTubester();
    }

    /**
     * Actualiza el contador y permite iniciar solo cuando el filtro contiene canciones.
     */
    function actualizarDisponibilidadTubester() {
        const total = obtenerCancionesElegiblesTubester().length;
        const rondasActivadas = btnRondasTubester.getAttribute("aria-pressed") === "true";
        const cantidadRondas = Number(cantidadRondasTubester.value);
        const jugadores = Number(cantidadJugadores.value);
        const cancionesRequeridas = cantidadRondas * jugadores;
        const minimoRecomendado = jugadores * CANCIONES_MINIMAS_POR_JUGADOR_TUBESTER;
        const numeroCanciones = document.createElement("span");
        numeroCanciones.className = "numero-disponibles-tubester";
        numeroCanciones.textContent = String(total);

        const recomendacion = document.createElement("span");
        recomendacion.className = "minimo-recomendado-tubester";
        if (rondasActivadas) {
            const haySuficientesParaRondas = total >= cancionesRequeridas;
            numeroCanciones.dataset.nivel = haySuficientesParaRondas ? "abundante" : "insuficiente";
            recomendacion.dataset.nivel = haySuficientesParaRondas ? "suficiente" : "insuficiente";
            recomendacion.textContent = haySuficientesParaRondas
                ? `Requisito cumplido: ${cantidadRondas} rondas × ${jugadores} jugadores = ${cancionesRequeridas} canciones.`
                : `Mínimo para ${cantidadRondas} rondas × ${jugadores} jugadores: ${cancionesRequeridas} canciones. Ajusta los filtros o porcentajes.`;
        } else {
            if (total < minimoRecomendado) {
                numeroCanciones.dataset.nivel = "insuficiente";
            } else if (total < minimoRecomendado * 2) {
                numeroCanciones.dataset.nivel = "recomendado";
            } else if (total < minimoRecomendado * 3) {
                const progresoVerde = (total - minimoRecomendado * 2) / minimoRecomendado;
                const rojo = Math.round(255 + (102 - 255) * progresoVerde);
                const verde = Math.round(200 + (187 - 200) * progresoVerde);
                const azul = Math.round(87 + (106 - 87) * progresoVerde);
                numeroCanciones.dataset.nivel = "transicion";
                numeroCanciones.style.setProperty("--color-disponibilidad", `rgb(${rojo}, ${verde}, ${azul})`);
            } else {
                numeroCanciones.dataset.nivel = "abundante";
            }
            recomendacion.textContent =
                `Mínimo sugerido: ${minimoRecomendado} canciones (${jugadores} × ${CANCIONES_MINIMAS_POR_JUGADOR_TUBESTER} por jugador).`;
        }
        contadorCancionesTubester.replaceChildren(
            numeroCanciones,
            document.createTextNode(` ${total === 1 ? "canción disponible" : "canciones disponibles"}`),
            recomendacion
        );
        btnIniciarTubester.disabled = total === 0 || (rondasActivadas && total < cancionesRequeridas);
    }

    /**
     * Devuelve las canciones que coinciden con los filtros de versión y género.
     * @returns {Object[]} Canciones filtradas por versión y género.
     */
    function obtenerCancionesFiltradasPorVersionGenero() {
        const versionSeleccionada = filtroVersionCanciones.value;
        const generoSeleccionado = filtroGeneroCanciones.value;
        return cancionesDB.filter(cancion =>
            (!versionSeleccionada || obtenerVersionesCancion(cancion).includes(versionSeleccionada)) &&
            (!generoSeleccionado || cancion.genero === generoSeleccionado)
        );
    }

    /**
     * Determina el periodo de década correspondiente a la fecha de lanzamiento.
     * @param {Object} cancion - Canción del catálogo.
     * @returns {string} Clave de década o "sin-fecha".
     */
    function obtenerClaveDecada(cancion) {
        const coincidencia = String(cancion.lanzamiento || "").match(/^(\d{4})/);
        if (!coincidencia) return "sin-fecha";

        const anio = Number(coincidencia[1]);
        const decada = decadasCatalogo.find(periodo =>
            periodo.desde !== null && anio >= periodo.desde && anio <= periodo.hasta
        );
        return decada ? decada.clave : "sin-fecha";
    }

    /**
     * Devuelve canciones que coinciden con todos los filtros activos.
     * @returns {Object[]} Canciones filtradas por versión, género y década.
     */
    function obtenerCancionesFiltradas() {
        const cancionesBase = obtenerCancionesFiltradasPorVersionGenero();
        if (!decadasSeleccionadas.size) return cancionesBase;
        return cancionesBase.filter(cancion => decadasSeleccionadas.has(obtenerClaveDecada(cancion)));
    }

    /**
     * Renderiza las casillas de década disponibles y conserva la selección actual.
     */
    function renderizarOpcionesDecadas() {
        const decadaEnfocada = opcionesDecadas.contains(document.activeElement)
            ? document.activeElement.dataset.decada
            : null;
        opcionesDecadas.replaceChildren();
        decadasCatalogo.forEach(periodo => {
            const etiqueta = document.createElement("label");
            etiqueta.className = "opcion-decada";

            const casilla = document.createElement("input");
            casilla.type = "checkbox";
            casilla.value = periodo.clave;
            casilla.dataset.decada = periodo.clave;
            casilla.checked = decadasSeleccionadas.has(periodo.clave);

            const texto = document.createElement("span");
            texto.textContent = periodo.etiqueta;
            etiqueta.append(casilla, texto);
            opcionesDecadas.appendChild(etiqueta);
        });
        if (decadaEnfocada) {
            opcionesDecadas.querySelector(`[data-decada="${decadaEnfocada}"]`)?.focus();
        }
    }

    /**
     * Renderiza el gráfico de barras con la distribución por década.
     * La distribución respeta los filtros de versión y género, y permite activar décadas.
     */
    function renderizarGraficoDecadas() {
        const desplazamientoHorizontal = graficoDecadas.scrollLeft;
        const decadaEnfocada = graficoDecadas.contains(document.activeElement)
            ? document.activeElement.dataset.decada
            : null;
        const cancionesGrafico = obtenerCancionesFiltradasPorVersionGenero();
        const conteos = new Map(decadasCatalogo.map(periodo => [periodo.clave, 0]));
        cancionesGrafico.forEach(cancion => {
            const clave = obtenerClaveDecada(cancion);
            conteos.set(clave, (conteos.get(clave) || 0) + 1);
        });
        const maximo = Math.max(1, ...conteos.values());

        graficoDecadas.replaceChildren();
        decadasCatalogo.forEach(periodo => {
            const cantidad = conteos.get(periodo.clave) || 0;
            const barra = document.createElement("button");
            barra.type = "button";
            barra.className = "barra-decada";
            barra.dataset.decada = periodo.clave;
            barra.setAttribute("aria-pressed", String(decadasSeleccionadas.has(periodo.clave)));
            barra.setAttribute("aria-label", `${periodo.etiqueta}: ${cantidad} ${cantidad === 1 ? "canción" : "canciones"}. Activar o quitar filtro.`);
            barra.title = `${periodo.etiqueta}: ${cantidad} ${cantidad === 1 ? "canción" : "canciones"}`;

            const valor = document.createElement("span");
            valor.className = "valor-barra-decada";
            valor.textContent = String(cantidad);
            const pista = document.createElement("span");
            pista.className = "pista-barra-decada";
            const relleno = document.createElement("span");
            relleno.className = "relleno-barra-decada";
            relleno.style.height = `${cantidad ? Math.max(6, cantidad / maximo * 100) : 0}%`;
            pista.appendChild(relleno);
            const etiqueta = document.createElement("span");
            etiqueta.className = "etiqueta-barra-decada";
            etiqueta.textContent = periodo.etiqueta;
            barra.append(valor, pista, etiqueta);
            graficoDecadas.appendChild(barra);
        });
        graficoDecadas.scrollLeft = desplazamientoHorizontal;
        if (decadaEnfocada) {
            graficoDecadas.querySelector(`[data-decada="${decadaEnfocada}"]`)?.focus();
        }

        const cantidadSeleccionada = decadasSeleccionadas.size;
        filtroDecadas.querySelector("summary").textContent = cantidadSeleccionada
            ? `Filtrar por décadas (${cantidadSeleccionada} ${cantidadSeleccionada === 1 ? "década seleccionada" : "décadas seleccionadas"})`
            : "Filtrar por décadas";
    }

    /**
     * Actualiza los contadores de canciones, artistas y países para las canciones filtradas.
     * @param {Object[]} canciones - Canciones visibles con los filtros activos.
     */
    function actualizarEstadisticasCatalogo(canciones) {
        const artistas = new Set();
        const paises = new Set();
        const cancionesPorPais = new Map();
        const paisesSinMapear = new Set();
        canciones.forEach(cancion => {
            const artista = normalizarTextoDuplicado(cancion.artista);
            if (artista) artistas.add(artista);

            const paisesCancion = Array.isArray(cancion.pais) ? cancion.pais : [cancion.pais];
            const codigosCancion = new Set();
            paisesCancion.forEach(pais => {
                const paisNormalizado = normalizarTextoDuplicado(pais);
                if (!paisNormalizado) return;

                const codigo = codigosPaisCatalogo[paisNormalizado];
                if (codigo) {
                    paises.add(codigo);
                    codigosCancion.add(codigo);
                } else {
                    paises.add(paisNormalizado);
                    paisesSinMapear.add(String(pais).trim());
                }
            });
            codigosCancion.forEach(codigo => {
                cancionesPorPais.set(codigo, (cancionesPorPais.get(codigo) || 0) + 1);
            });
        });

        estadisticaCanciones.textContent = String(canciones.length);
        estadisticaArtistas.textContent = String(artistas.size);
        estadisticaPaises.textContent = String(paises.size);
        distribucionPaisesMapa = cancionesPorPais;
        paisesNoMapeadosActuales = [...paisesSinMapear];
        if (!modalMapaMundial.classList.contains("oculto")) renderizarMapaMundial();
    }

    /**
     * Normaliza artista o título para comparar duplicados sin distinguir tildes o puntuación.
     * @param {string} valor - Texto a normalizar.
     * @returns {string} Texto normalizado para comparar.
     */
    function normalizarTextoDuplicado(valor) {
        return String(valor || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("es")
            .replace(/[^a-z0-9]+/g, " ")
            .trim()
            .replace(/\s+/g, " ");
    }

    /**
     * Dibuja el mapa local y resalta los países presentes en los resultados filtrados.
     */
    function renderizarMapaMundial() {
        const paisesMapa = window.TUBESTER_MAPA_MUNDIAL;
        if (!Array.isArray(paisesMapa)) {
            console.error("[Explorar catálogo] No se cargaron los datos locales del mapamundi.");
            detallePaisMapa.textContent = "No se pudo cargar el mapa. Vuelve a cargar la aplicación.";
            return;
        }

        const namespaceSvg = "http://www.w3.org/2000/svg";
        const paisesPorCodigo = new Map(paisesMapa.map(pais => [pais.code, pais]));
        const paisSeleccionado = selectorPaisMapa.value;
        formasPaisesMapa.replaceChildren();
        marcadoresPaisesMapa.replaceChildren();

        paisesMapa.forEach(pais => {
            const cantidad = distribucionPaisesMapa.get(pais.code) || 0;
            const nombre = etiquetasPaisCatalogo[pais.code] || pais.name;
            const forma = document.createElementNS(namespaceSvg, "path");
            forma.setAttribute("d", pais.path);
            forma.setAttribute("class", `pais-mapa${cantidad ? " pais-mapa-con-canciones" : ""}`);
            forma.setAttribute("data-pais-codigo", pais.code);
            forma.setAttribute("tabindex", cantidad ? "0" : "-1");
            if (cantidad) {
                forma.setAttribute("role", "button");
                forma.setAttribute("aria-label", `${nombre}: ${cantidad} ${cantidad === 1 ? "canción" : "canciones"}`);
            } else {
                forma.setAttribute("aria-hidden", "true");
            }

            const titulo = document.createElementNS(namespaceSvg, "title");
            titulo.textContent = `${nombre}: ${cantidad} ${cantidad === 1 ? "canción" : "canciones"}`;
            forma.appendChild(titulo);
            formasPaisesMapa.appendChild(forma);
        });

        const marcadores = Array.isArray(window.TUBESTER_MAPA_MARCADORES)
            ? window.TUBESTER_MAPA_MARCADORES
            : [];
        marcadores.forEach(pais => {
            const cantidad = distribucionPaisesMapa.get(pais.code) || 0;
            const nombre = etiquetasPaisCatalogo[pais.code] || pais.name;
            const marcador = document.createElementNS(namespaceSvg, "circle");
            marcador.setAttribute("cx", String(pais.x));
            marcador.setAttribute("cy", String(pais.y));
            marcador.setAttribute("r", cantidad ? "4" : "2.5");
            marcador.setAttribute("class", `marcador-pais-mapa${cantidad ? " pais-mapa-con-canciones" : ""}`);
            marcador.setAttribute("data-pais-codigo", pais.code);
            marcador.setAttribute("tabindex", cantidad ? "0" : "-1");
            if (cantidad) {
                marcador.setAttribute("role", "button");
                marcador.setAttribute("aria-label", `${nombre}: ${cantidad} ${cantidad === 1 ? "canción" : "canciones"}`);
            } else {
                marcador.setAttribute("aria-hidden", "true");
            }

            const titulo = document.createElementNS(namespaceSvg, "title");
            titulo.textContent = `${nombre}: ${cantidad} ${cantidad === 1 ? "canción" : "canciones"}`;
            marcador.appendChild(titulo);
            marcadoresPaisesMapa.appendChild(marcador);
        });

        const opcionesPais = [...distribucionPaisesMapa.entries()]
            .filter(([codigo]) => paisesPorCodigo.has(codigo) || marcadores.some(pais => pais.code === codigo))
            .sort((a, b) => (etiquetasPaisCatalogo[a[0]] || a[0]).localeCompare(etiquetasPaisCatalogo[b[0]] || b[0], "es"));
        selectorPaisMapa.replaceChildren(new Option("Selecciona un país", ""));
        opcionesPais.forEach(([codigo, cantidad]) => {
            const nombre = etiquetasPaisCatalogo[codigo] || paisesPorCodigo.get(codigo)?.name ||
                marcadores.find(pais => pais.code === codigo)?.name || codigo;
            selectorPaisMapa.appendChild(new Option(`${nombre} (${cantidad})`, codigo));
        });
        if (opcionesPais.some(([codigo]) => codigo === paisSeleccionado)) {
            selectorPaisMapa.value = paisSeleccionado;
            mostrarDetallePaisMapa(paisSeleccionado);
        }

        avisoPaisesSinMapa.textContent = paisesNoMapeadosActuales.length
            ? `No se pudieron ubicar en el mapa: ${paisesNoMapeadosActuales.join(", ")}.`
            : "";
        avisoPaisesSinMapa.classList.toggle("oculto", paisesNoMapeadosActuales.length === 0);
    }

    /**
     * Muestra el conteo del país seleccionado bajo los filtros activos.
     * @param {string} codigo - Código ISO del país en el mapa.
     */
    function mostrarDetallePaisMapa(codigo) {
        const pais = window.TUBESTER_MAPA_MUNDIAL?.find(item => item.code === codigo);
        const marcador = window.TUBESTER_MAPA_MARCADORES?.find(item => item.code === codigo);
        const nombre = etiquetasPaisCatalogo[codigo] || pais?.name || marcador?.name || codigo;
        const cantidad = distribucionPaisesMapa.get(codigo) || 0;
        detallePaisMapa.textContent = `${nombre}: ${cantidad} ${cantidad === 1 ? "canción" : "canciones"} con los filtros actuales.`;
        selectorPaisMapa.value = codigo;
    }

    function cerrarMapaMundial() {
        modalMapaMundial.classList.add("oculto");
        if (elementoEnfoqueMapa && elementoEnfoqueMapa.isConnected) elementoEnfoqueMapa.focus();
        elementoEnfoqueMapa = null;
    }

    /**
     * Abre el reproductor de catálogo con los enlaces válidos de una canción.
     * @param {Object} cancion - Canción del catálogo.
     * @param {HTMLElement} elementoOrigen - Control que abrió el reproductor.
     */
    function abrirReproductorCatalogo(cancion, elementoOrigen) {
        elementoEnfoqueReproductor = elementoOrigen;
        videosCatalogoActuales = (Array.isArray(cancion.youtube_urls) ? cancion.youtube_urls : [])
            .map(url => typeof url === "string" ? extraerVideoId(url) : null)
            .filter(Boolean);
        indiceVideoCatalogoActual = 0;
        document.getElementById("titulo-reproductor-catalogo").textContent =
            `${cancion.artista || "Artista desconocido"} - ${cancion.titulo || "Canción sin título"}`;
        modalReproductorCatalogo.classList.remove("oculto");
        btnCerrarReproductorCatalogo.focus();
        actualizarVideoReproductorCatalogo();
    }

    /**
     * Carga el enlace seleccionado desde el inicio y presenta los enlaces alternativos.
     */
    function actualizarVideoReproductorCatalogo() {
        if (!videosCatalogoActuales.length) {
            iframeReproductorCatalogo.removeAttribute("src");
            estadoReproductorCatalogo.textContent = "Esta canción no tiene enlaces de YouTube válidos.";
            btnSiguienteEnlaceCatalogo.classList.add("oculto");
            return;
        }

        const videoId = videosCatalogoActuales[indiceVideoCatalogoActual];
        iframeReproductorCatalogo.src =
            `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&start=0&playsinline=1&rel=0`;
        estadoReproductorCatalogo.textContent = videosCatalogoActuales.length > 1
            ? `Enlace ${indiceVideoCatalogoActual + 1} de ${videosCatalogoActuales.length}. Si no se reproduce, prueba el siguiente enlace.`
            : "Si el video no está disponible, puede que YouTube no permita su reproducción integrada.";
        btnSiguienteEnlaceCatalogo.classList.toggle("oculto", videosCatalogoActuales.length < 2);
    }

    /**
     * Cierra el reproductor, detiene el video y devuelve el foco al control de origen.
     */
    function cerrarReproductorCatalogo() {
        iframeReproductorCatalogo.removeAttribute("src");
        modalReproductorCatalogo.classList.add("oculto");
        videosCatalogoActuales = [];
        indiceVideoCatalogoActual = 0;
        if (elementoEnfoqueReproductor && elementoEnfoqueReproductor.isConnected) {
            elementoEnfoqueReproductor.focus();
        }
        elementoEnfoqueReproductor = null;
    }

    /**
     * Agrupa canciones filtradas que comparten artista y título, sin importar versión o IDs.
     * @param {Object[]} canciones - Canciones filtradas por los controles activos.
     * @returns {Object[][]} Grupos que contienen dos o más registros duplicados.
     */
    function buscarDuplicados(canciones) {
        const grupos = new Map();
        canciones.forEach(cancion => {
            const artista = normalizarTextoDuplicado(cancion.artista);
            const titulo = normalizarTextoDuplicado(cancion.titulo);
            if (!artista || !titulo) return;

            const clave = `${artista}|${titulo}`;
            if (!grupos.has(clave)) grupos.set(clave, []);
            grupos.get(clave).push(cancion);
        });
        return [...grupos.values()].filter(grupo => grupo.length > 1);
    }

    /**
     * Crea una tarjeta visual para un registro del catálogo.
     * @param {Object} cancion - Canción del catálogo.
     * @returns {HTMLElement} Tarjeta de canción.
     */
    function crearElementoCancion(cancion) {
        const elemento = document.createElement("article");
        elemento.className = "elemento-cancion";

        const titulo = document.createElement("h3");
        const botonReproducir = document.createElement("button");
        botonReproducir.type = "button";
        botonReproducir.className = "btn-reproducir-cancion";
        botonReproducir.textContent = `${cancion.artista || "Artista desconocido"} - ${cancion.titulo || "Canción sin título"}`;
        botonReproducir.setAttribute("aria-label", `Reproducir ${botonReproducir.textContent}`);
        botonReproducir.addEventListener("click", () => abrirReproductorCatalogo(cancion, botonReproducir));
        titulo.appendChild(botonReproducir);

        const detalles = document.createElement("p");
        detalles.className = "detalles-cancion";
        const versiones = obtenerVersionesCancion(cancion);
        detalles.textContent = `Género: ${cancion.genero || "Sin especificar"} · Versión: ${versiones.join(", ") || "Sin especificar"}`;
        elemento.append(titulo, detalles);
        return elemento;
    }

    /**
     * Filtra el catálogo y renderiza una página de hasta diez canciones.
     */
    function renderizarListaCanciones() {
        const cancionesFiltradas = obtenerCancionesFiltradas();
        actualizarEstadisticasCatalogo(cancionesFiltradas);
        renderizarOpcionesDecadas();
        renderizarGraficoDecadas();
        const gruposDuplicados = mostrarDuplicadosLista ? buscarDuplicados(cancionesFiltradas) : [];
        const cancionesMostradas = mostrarDuplicadosLista
            ? gruposDuplicados.flat()
            : cancionesFiltradas;
        const totalCanciones = cancionesMostradas.length;
        const totalPaginas = Math.ceil(totalCanciones / cancionesPorPagina);
        paginaListaCanciones = totalPaginas
            ? Math.min(paginaListaCanciones, totalPaginas)
            : 1;
        const inicio = (paginaListaCanciones - 1) * cancionesPorPagina;
        const cancionesPagina = cancionesMostradas.slice(inicio, inicio + cancionesPorPagina);

        contadorListaCanciones.textContent = mostrarDuplicadosLista
            ? `${totalCanciones} registros duplicados en ${gruposDuplicados.length} ${gruposDuplicados.length === 1 ? "grupo" : "grupos"}`
            : `${totalCanciones} ${totalCanciones === 1 ? "canción encontrada" : "canciones encontradas"}`;
        elementosListaCanciones.replaceChildren();

        if (cancionesPagina.length === 0) {
            const vacio = document.createElement("p");
            vacio.className = "lista-canciones-vacia";
            vacio.textContent = mostrarDuplicadosLista
                ? "No hay duplicados en la lista actual."
                : "No hay canciones que coincidan con estos filtros.";
            elementosListaCanciones.appendChild(vacio);
        } else {
            cancionesPagina.forEach(cancion => elementosListaCanciones.appendChild(crearElementoCancion(cancion)));
        }

        estadoPaginacionCanciones.textContent = `${totalPaginas ? paginaListaCanciones : 0} / ${totalPaginas}`;
        btnPaginaAnterior.disabled = paginaListaCanciones <= 1;
        btnPaginaSiguiente.disabled = paginaListaCanciones >= totalPaginas;
    }

    /**
     * Guarda la lista de canciones pendientes en localStorage.
     */
    function guardarCartasPendientes() {
        localStorage.setItem(claveCartasPendientes, JSON.stringify(cartasPendientes));
        renderizarListaPendientes();
    }

    /**
     * Elimina una carta de la lista acumulada y persiste el cambio.
     * @param {number} index - Posición de la carta dentro de la lista.
     */
    function eliminarCartaPendiente(index) {
        cartasPendientes.splice(index, 1);
        guardarCartasPendientes();
        mostrarAlertaRegistro("Carta eliminada de la lista.", "aviso");
    }

    /**
     * Muestra alertas en vivo dentro del modal de registro
     * @param {string} mensaje - Texto
     * @param {'exito'|'error'|'aviso'} tipo - Clase visual
     */
    function mostrarAlertaRegistro(mensaje, tipo = "exito") {
        alertaRegistro.textContent = mensaje;
        alertaRegistro.className = `alerta-registro ${tipo}`;
        alertaRegistro.classList.remove("oculto");

        clearTimeout(alertaRegistro.timeoutId);
        alertaRegistro.timeoutId = setTimeout(() => {
            alertaRegistro.classList.add("oculto");
        }, 3500);
    }

    /**
     * Inicia o reanuda el escáner de registro de cartas físicas
     */
    async function iniciarScannerRegistro() {
        if (typeof Html5Qrcode === "undefined") {
            alert("Error: La librería html5-qrcode no se pudo cargar.");
            return;
        }
        if (isScanningRegistro) return;

        // Si la cámara del juego principal estaba activa, la detenemos
        if (html5QrCode && isScanning) {
            await detenerScanner();
        }

        contenedorScannerRegistro.classList.remove("oculto");
        bloqueoEscaneoRegistro = false;
        mostrarAlertaRegistro("📷 Iniciando cámara...", "aviso");

        try {
            if (!html5QrCodeRegistro) {
                html5QrCodeRegistro = new Html5Qrcode("reader-registro");
            }

            const config = {
                fps: 10,
                qrbox: { width: 260, height: 260 }
                /* Sin aspectRatio forzado — usa la proporción nativa de la cámara */
            };

            await html5QrCodeRegistro.start(
                { facingMode: "environment" },
                config,
                (decodedText) => onScanRegistroSuccess(decodedText),
                () => {}
            );
            isScanningRegistro = true;
            mostrarAlertaRegistro("📷 Cámara lista. Centra el código QR dentro del recuadro.", "aviso");
        } catch (err) {
            console.error("[Registro] Error al iniciar cámara:", err);
            mostrarAlertaRegistro(obtenerMensajeErrorScannerRegistro(err), "error");
            await detenerScannerRegistro();
        }
    }

    /**
     * Traduce errores de permisos o disponibilidad de cámara del registro.
     * @param {unknown} error - Error devuelto al iniciar el lector de registro.
     * @returns {string} Mensaje de error localizado.
     */
    function obtenerMensajeErrorScannerRegistro(error) {
        const nombreError = error && error.name ? error.name : "";
        if (nombreError === "NotAllowedError" || nombreError === "PermissionDeniedError") {
            return "Permiso de cámara denegado. Habilita la cámara para este sitio en el navegador.";
        }
        if (nombreError === "NotFoundError" || nombreError === "DevicesNotFoundError") {
            return "No se encontró una cámara disponible en este dispositivo.";
        }
        if (nombreError === "NotReadableError" || nombreError === "TrackStartError") {
            return "La cámara está ocupada por otra aplicación. Ciérrala e inténtalo de nuevo.";
        }
        if (nombreError === "OverconstrainedError") {
            return "No se encontró una cámara compatible. Prueba con otra cámara del dispositivo.";
        }
        return "No fue posible iniciar la cámara. Revisa los permisos y que el sitio use HTTPS o localhost.";
    }

    /**
     * Detiene el visor de la cámara de registro
     */
    async function detenerScannerRegistro() {
        if (html5QrCodeRegistro && isScanningRegistro) {
            try {
                await html5QrCodeRegistro.stop();
            } catch (err) {
                console.warn("[Registro] Error al detener escáner:", err);
            } finally {
                isScanningRegistro = false;
            }
        }
        contenedorScannerRegistro.classList.add("oculto");
    }

    /**
     * Habilita o limpia los campos de artista y canción para una lectura pendiente.
     * @param {boolean} habilitado - Indica si hay una carta esperando confirmación.
     */
    function actualizarFormularioCartaEscaneada(habilitado) {
        inputArtistaCarta.disabled = !habilitado;
        inputCancionCarta.disabled = !habilitado;
        btnCancelarCarta.disabled = !habilitado;
        btnAgregarCarta.disabled = !habilitado;
        if (!habilitado) {
            inputArtistaCarta.value = "";
            inputCancionCarta.value = "";
        }
    }

    /**
     * Callback cuando la cámara de registro lee un código QR
     */
    function onScanRegistroSuccess(decodedText) {
        if (bloqueoEscaneoRegistro) return;

        const idLeido = decodedText.trim();
        if (!idLeido) return;
        bloqueoEscaneoRegistro = true;
        detenerScannerRegistro();
        if (modalRegistro.classList.contains("oculto")) return;

        // 1. Validar si ya existe en la base de datos oficial (canciones.json / canciones.js)
        const existeEnDB = buscarCancionPorId(idLeido);
        if (existeEnDB) {
            if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
            mostrarAlertaRegistro(`⚠️ Carta YA registrada en la base de datos (${existeEnDB.artista} - ${existeEnDB.titulo})`, "error");
            setTimeout(() => {
                if (!modalRegistro.classList.contains("oculto")) iniciarScannerRegistro();
            }, 2000);
            return;
        }

        // 2. Validar si ya se escaneó en la sesión actual
        const yaEnPendientes = cartasPendientes.some(c => c.id.toUpperCase() === idLeido.toUpperCase());
        if (yaEnPendientes) {
            if (navigator.vibrate) navigator.vibrate(120);
            mostrarAlertaRegistro(`ℹ️ Ya habías escaneado esta carta hace un momento (${idLeido})`, "aviso");
            setTimeout(() => {
                if (!modalRegistro.classList.contains("oculto")) iniciarScannerRegistro();
            }, 2000);
            return;
        }

        // Pausa el escaneo hasta que se agregue o descarte la carta.
        codigoCartaEscaneada = idLeido;
        if (navigator.vibrate) navigator.vibrate([80, 50, 80]);
        actualizarFormularioCartaEscaneada(true);
        inputArtistaCarta.focus();
        mostrarAlertaRegistro(`📝 Carta ${idLeido} escaneada. Escribe el artista y el nombre de la canción.`, "aviso");
    }

    /**
     * Descarta la lectura pendiente y reactiva la cámara de registro.
     */
    async function cancelarCartaEscaneada() {
        if (!codigoCartaEscaneada) return;
        codigoCartaEscaneada = null;
        actualizarFormularioCartaEscaneada(false);
        mostrarAlertaRegistro("Escaneo cancelado. Puedes escanear otra carta.", "aviso");
        await iniciarScannerRegistro();
    }

    /**
     * Valida y guarda la carta escaneada antes de continuar con la siguiente lectura.
     */
    async function agregarCartaEscaneada() {
        if (!codigoCartaEscaneada) return;
        const artista = inputArtistaCarta.value.trim();
        const titulo = inputCancionCarta.value.trim();
        if (!artista || !titulo) {
            mostrarAlertaRegistro("Escribe el nombre del artista y el nombre de la canción antes de agregar.", "error");
            (artista ? inputCancionCarta : inputArtistaCarta).focus();
            return;
        }

        const idLeido = codigoCartaEscaneada;
        cartasPendientes.push({
            id: idLeido,
            artista,
            titulo,
            fecha: new Date().toLocaleDateString()
        });

        guardarCartasPendientes();
        codigoCartaEscaneada = null;
        actualizarFormularioCartaEscaneada(false);
        mostrarAlertaRegistro(`✅ Canción asociada al ID ${idLeido} agregada. Escaneando la siguiente...`, "exito");
        await iniciarScannerRegistro();
    }

    /**
     * Genera la lista de exportación con una fila por canción y la versión seleccionada.
     */
    function generarTextoPendientes(cartas = cartasPendientes) {
        const version = selectVersionRegistro.value;
        const lineasCanciones = cartas.map(carta =>
            `${carta.id}|${carta.artista || carta.referencia || ""}|${carta.titulo || ""}`
        );
        return [`version|${version}`, ...lineasCanciones, "", `Total de canciones agregadas: ${cartas.length}`].join("\n");
    }

    /**
     * Copia texto usando el portapapeles moderno o el fallback del navegador.
     * @param {string} texto - Contenido que se copiará.
     * @param {string} mensajeExito - Confirmación que se mostrará al copiar.
     */
    async function copiarTextoRegistro(texto, mensajeExito) {
        try {
            await navigator.clipboard.writeText(texto);
            mostrarAlertaRegistro(mensajeExito, "exito");
            return;
        } catch (errorPortapapeles) {
            const textarea = document.createElement("textarea");
            textarea.value = texto;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();

            try {
                if (!document.execCommand("copy")) {
                    throw new Error("El navegador rechazó la copia al portapapeles.");
                }
                mostrarAlertaRegistro(mensajeExito, "exito");
            } catch (errorFallback) {
                console.error("[Registro] No se pudo copiar al portapapeles:", errorPortapapeles, errorFallback);
                mostrarAlertaRegistro("No se pudo copiar. Revisa los permisos del portapapeles e inténtalo de nuevo.", "error");
            } finally {
                textarea.remove();
            }
        }
    }

    /**
     * Copia la lista de canciones al portapapeles del dispositivo.
     */
    async function copiarPendientesAlPortapapeles() {
        if (cartasPendientes.length === 0) return;

        await copiarTextoRegistro(
            generarTextoPendientes(),
            "📋 ¡Lista copiada al portapapeles! Pégala en el chat."
        );
    }

    /**
     * Descarga la lista de canciones como archivo de texto.
     */
    function descargarPendientesTxt() {
        if (cartasPendientes.length === 0) return;

        const texto = generarTextoPendientes();
        const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
        const enlace = document.createElement("a");
        enlace.href = URL.createObjectURL(blob);
        enlace.download = `tubester_canciones_${Date.now()}.txt`;
        enlace.click();
        URL.revokeObjectURL(enlace.href);
        mostrarAlertaRegistro("⬇️ Archivo .txt descargado con éxito.", "exito");
    }

    /**
     * Vacía la lista persistida de cartas pendientes tras confirmación del usuario.
     */
    function limpiarPendientes() {
        if (cartasPendientes.length === 0) return;
        if (confirm("¿Estás seguro de vaciar toda la lista de canciones pendientes?")) {
            cartasPendientes = [];
            guardarCartasPendientes();
            mostrarAlertaRegistro("Lista de cartas vaciada.", "aviso");
        }
    }

    // =========================================================================
    // 10. ASIGNACIÓN DE EVENTOS DEL DOM
    // =========================================================================

    // Menú principal y configuración de partida
    btnNuevaPartida.addEventListener("click", () => {
        seccionMenu.classList.add("oculto");
        seccionListaCanciones.classList.add("oculto");
        seccionConfiguracionTubester.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionConfiguracion.classList.remove("oculto");
    });
    btnPartidaTubester.addEventListener("click", () => {
        seccionConfiguracion.classList.add("oculto");
        seccionConfiguracionTubester.classList.remove("oculto");
        actualizarOpcionesTubester();
    });
    btnVolverConfiguracionTubester.addEventListener("click", () => {
        seccionConfiguracionTubester.classList.add("oculto");
        seccionConfiguracion.classList.remove("oculto");
    });
    btnRondasTubester.addEventListener("click", () => {
        const activadas = btnRondasTubester.getAttribute("aria-pressed") !== "true";
        btnRondasTubester.setAttribute("aria-pressed", String(activadas));
        btnRondasTubester.textContent = activadas ? "Sí" : "No";
        controlCantidadRondas.classList.toggle("oculto", !activadas);
        actualizarDisponibilidadTubester();
    });
    cantidadRondasTubester.addEventListener("input", () => {
        valorCantidadRondas.textContent = cantidadRondasTubester.value;
        actualizarDisponibilidadTubester();
    });
    selectorVersionTubester.addEventListener("change", () => {
        const version = selectorVersionTubester.value;
        if (!version) {
            versionesTubester.clear();
            mensajeSorteoVersionTubester.textContent = "";
            renderizarFiltrosTubester();
            actualizarDisponibilidadTubester();
            return;
        }
        if (!versionesTubester.has(version)) {
            versionesTubester.set(version, {
                porcentaje: 100,
                cancionesSeleccionadas: new Set()
            });
            actualizarMuestraVersionTubester(version);
        }
        selectorVersionTubester.value = "";
        renderizarFiltrosTubester();
        actualizarDisponibilidadTubester();
    });
    versionesSeleccionadasTubester.addEventListener("input", manejarCambioPorcentajeMuestraTubester);
    versionesSeleccionadasTubester.addEventListener("click", manejarAccionMuestraTubester);
    decadasSeleccionadasTubester.addEventListener("input", manejarCambioPorcentajeMuestraTubester);
    decadasSeleccionadasTubester.addEventListener("click", manejarAccionMuestraTubester);
    selectorGeneroTubester.addEventListener("change", () => {
        const genero = selectorGeneroTubester.value;
        if (!genero) {
            generosTubester.clear();
            actualizarMuestrasDependientesTubester();
            renderizarFiltrosTubester();
            actualizarDisponibilidadTubester();
            return;
        }
        generosTubester.add(genero);
        selectorGeneroTubester.value = "";
        actualizarMuestrasDependientesTubester();
        renderizarFiltrosTubester();
        actualizarDisponibilidadTubester();
    });
    opcionesDecadasTubester.addEventListener("change", evento => {
        const casilla = evento.target.closest("input[data-decada]");
        if (!casilla) return;

        if (casilla.dataset.decada === "todas") {
            decadasTubesterSeleccionadas.clear();
            muestrasDecadasTubester.clear();
            mensajeSorteoDecadaTubester.textContent = "";
        } else if (casilla.checked) {
            decadasTubesterSeleccionadas.add(casilla.dataset.decada);
            muestrasDecadasTubester.set(casilla.dataset.decada, {
                porcentaje: 100,
                cancionesSeleccionadas: new Set()
            });
            actualizarMuestraDecadaTubester(casilla.dataset.decada);
        } else {
            decadasTubesterSeleccionadas.delete(casilla.dataset.decada);
            muestrasDecadasTubester.delete(casilla.dataset.decada);
            mensajeSorteoDecadaTubester.textContent = "";
        }

        actualizarMuestrasVersionesTubester();
        renderizarOpcionesDecadasTubester();
        renderizarFiltrosTubester();
        actualizarDisponibilidadTubester();
        opcionesDecadasTubester.querySelector(`[data-decada="${casilla.dataset.decada}"]`)?.focus();
    });
    btnLimpiarDecadasTubester.addEventListener("click", () => {
        decadasTubesterSeleccionadas.clear();
        muestrasDecadasTubester.clear();
        mensajeSorteoDecadaTubester.textContent = "";
        actualizarMuestrasVersionesTubester();
        renderizarOpcionesDecadasTubester();
        renderizarFiltrosTubester();
        actualizarDisponibilidadTubester();
    });
    btnIniciarTubester.addEventListener("click", iniciarPartidaTubester);
    btnAbrirListaCanciones.addEventListener("click", () => {
        seccionMenu.classList.add("oculto");
        seccionConfiguracion.classList.add("oculto");
        seccionConfiguracionTubester.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionJuego.classList.add("oculto");
        seccionListaCanciones.classList.remove("oculto");
        paginaListaCanciones = 1;
        decadasSeleccionadas.clear();
        filtroDecadas.open = false;
        mostrarDuplicadosLista = false;
        btnBuscarDuplicados.setAttribute("aria-pressed", "false");
        btnBuscarDuplicados.textContent = "🔎 Buscar duplicados";
        actualizarFiltrosListaCanciones();
        renderizarListaCanciones();
    });
    btnVolverListaMenu.addEventListener("click", () => {
        seccionListaCanciones.classList.add("oculto");
        seccionMenu.classList.remove("oculto");
    });
    btnCerrarReproductorCatalogo.addEventListener("click", cerrarReproductorCatalogo);
    btnSiguienteEnlaceCatalogo.addEventListener("click", () => {
        if (!videosCatalogoActuales.length) return;
        indiceVideoCatalogoActual = (indiceVideoCatalogoActual + 1) % videosCatalogoActuales.length;
        actualizarVideoReproductorCatalogo();
    });
    modalReproductorCatalogo.addEventListener("click", evento => {
        if (evento.target === modalReproductorCatalogo) cerrarReproductorCatalogo();
    });
    btnAbrirMapaMundial.addEventListener("click", () => {
        elementoEnfoqueMapa = btnAbrirMapaMundial;
        modalMapaMundial.classList.remove("oculto");
        renderizarMapaMundial();
        btnCerrarMapaMundial.focus();
    });
    btnCerrarMapaMundial.addEventListener("click", cerrarMapaMundial);
    modalMapaMundial.addEventListener("click", evento => {
        if (evento.target === modalMapaMundial) cerrarMapaMundial();
    });
    mapaMundialCatalogo.addEventListener("click", evento => {
        const pais = evento.target.closest("[data-pais-codigo]");
        if (pais) mostrarDetallePaisMapa(pais.dataset.paisCodigo);
    });
    mapaMundialCatalogo.addEventListener("keydown", evento => {
        if (evento.key !== "Enter" && evento.key !== " ") return;
        const pais = evento.target.closest("[data-pais-codigo]");
        if (!pais) return;
        evento.preventDefault();
        mostrarDetallePaisMapa(pais.dataset.paisCodigo);
    });
    selectorPaisMapa.addEventListener("change", () => {
        if (selectorPaisMapa.value) mostrarDetallePaisMapa(selectorPaisMapa.value);
    });
    filtroVersionCanciones.addEventListener("change", () => {
        paginaListaCanciones = 1;
        renderizarListaCanciones();
    });
    filtroGeneroCanciones.addEventListener("change", () => {
        paginaListaCanciones = 1;
        renderizarListaCanciones();
    });
    opcionesDecadas.addEventListener("change", evento => {
        const casilla = evento.target.closest("input[data-decada]");
        if (!casilla) return;
        const decada = casilla.dataset.decada;
        if (casilla.checked) decadasSeleccionadas.add(decada);
        else decadasSeleccionadas.delete(decada);
        paginaListaCanciones = 1;
        renderizarListaCanciones();
        opcionesDecadas.querySelector(`[data-decada="${decada}"]`)?.focus();
    });
    graficoDecadas.addEventListener("click", evento => {
        const barra = evento.target.closest("button[data-decada]");
        if (!barra) return;
        const decada = barra.dataset.decada;
        if (decadasSeleccionadas.has(decada)) decadasSeleccionadas.delete(decada);
        else decadasSeleccionadas.add(decada);
        paginaListaCanciones = 1;
        renderizarListaCanciones();
        graficoDecadas.querySelector(`[data-decada="${decada}"]`)?.focus();
    });
    btnLimpiarDecadas.addEventListener("click", () => {
        decadasSeleccionadas.clear();
        paginaListaCanciones = 1;
        renderizarListaCanciones();
    });
    btnBuscarDuplicados.addEventListener("click", () => {
        mostrarDuplicadosLista = !mostrarDuplicadosLista;
        btnBuscarDuplicados.setAttribute("aria-pressed", String(mostrarDuplicadosLista));
        btnBuscarDuplicados.textContent = mostrarDuplicadosLista
            ? "← Ver lista completa"
            : "🔎 Buscar duplicados";
        paginaListaCanciones = 1;
        renderizarListaCanciones();
    });
    btnPaginaAnterior.addEventListener("click", () => {
        if (paginaListaCanciones <= 1) return;
        paginaListaCanciones -= 1;
        renderizarListaCanciones();
    });
    btnPaginaSiguiente.addEventListener("click", () => {
        const totalCanciones = mostrarDuplicadosLista
            ? buscarDuplicados(obtenerCancionesFiltradas()).flat().length
            : obtenerCancionesFiltradas().length;
        const totalPaginas = Math.ceil(totalCanciones / cancionesPorPagina);
        if (paginaListaCanciones >= totalPaginas) return;
        paginaListaCanciones += 1;
        renderizarListaCanciones();
    });
    btnVolverMenu.addEventListener("click", () => {
        seccionConfiguracion.classList.add("oculto");
        seccionMenu.classList.remove("oculto");
    });
    document.querySelectorAll('input[name="dificultad-partida"]').forEach(opcion => {
        opcion.addEventListener("change", () => {
            dificultadPartida = opcion.value;
            actualizarConfiguracionJugadores();
        });
    });
    document.querySelectorAll('input[name="orden-turno"]').forEach(opcion => {
        opcion.addEventListener("change", actualizarConfiguracionJugadores);
    });
    cantidadJugadores.addEventListener("input", () => {
        actualizarConfiguracionJugadores();
    });
    btnJugadorInicialAleatorio.addEventListener("click", () => {
        const cantidad = Number(cantidadJugadores.value);
        selectorJugadorInicial.value = String(Math.floor(Math.random() * cantidad));
        btnJugadorInicialAleatorio.setAttribute("aria-pressed", "true");
    });
    selectorJugadorInicial.addEventListener("change", () => {
        btnJugadorInicialAleatorio.setAttribute("aria-pressed", "false");
    });
    listaJugadoresConfiguracion.addEventListener("click", evento => {
        const boton = evento.target.closest("button[data-jugador-indice]");
        if (boton) abrirEditorJugador(Number(boton.dataset.jugadorIndice), boton);
    });
    opcionesDuracionJugadores.addEventListener("click", evento => {
        const boton = evento.target.closest("button[data-jugador-indice]");
        if (boton) abrirEditorJugador(Number(boton.dataset.jugadorIndice), boton);
    });
    document.querySelectorAll('input[name="estilo-color-jugador"]').forEach(opcion => {
        opcion.addEventListener("change", actualizarCamposColorJugador);
    });
    btnColoresAleatoriosJugador.addEventListener("click", elegirColoresAleatoriosJugador);
    formEditorJugador.addEventListener("submit", guardarPerfilJugador);
    inputNombreJugador.addEventListener("input", () => inputNombreJugador.setCustomValidity(""));
    btnCerrarEditorJugador.addEventListener("click", cerrarEditorJugador);
    btnCancelarEditorJugador.addEventListener("click", cerrarEditorJugador);
    modalEditorJugador.addEventListener("click", evento => {
        if (evento.target === modalEditorJugador) cerrarEditorJugador();
    });
    document.querySelectorAll('input[name="duracion"]').forEach((opcion) => {
        opcion.addEventListener("change", () => {
            aplicarDuracionDificultad(opcion.value);
        });
    });
    document.querySelectorAll('input[name="temporizador-inicio"]').forEach((opcion) => {
        opcion.addEventListener("change", () => {
            CONFIG_JUEGO.temporizadorInicio = opcion.value;
            const descripciones = {
                no: "Inicio inmediato",
                "3": "3 segundos para inicio",
                "2": "2 segundos para inicio",
                click: "Hasta que se dé clic en el reproductor"
            };
            ayudaTemporizadorInicio.textContent = descripciones[opcion.value];
        });
    });
    btnPartidaClasica.addEventListener("click", () => {
        iniciarTurnosPartida();
        iniciarScanner();
    });
    btnCerrarScanner.addEventListener("click", detenerScanner);
    btnCancelarScanner.addEventListener("click", detenerScanner);

    // Modo Ciego (Fase 3)
    btnPlayPause.addEventListener("click", togglePlayPause);
    btnRevelar.addEventListener("click", revelarCarta);
    btnCancelarJuego.addEventListener("click", cancelarJuego);

    btnForzarPlay.addEventListener("click", () => {
        if (!ytPlayer || !estadoJuego.reproductorListo) return;

        if (!estadoJuego.inicioReproduccionSolicitado) {
            iniciarReproduccionSolicitada(true);
        } else {
            ytPlayer.unMute();
            ytPlayer.playVideo();
            btnForzarPlay.classList.add("oculto");
        }
    });

    // Controles Duales de la Revelación (Fase 4)
    btnReproducirInicio.addEventListener("click", reproducirDesdeInicio);
    btnContinuarCorte.addEventListener("click", continuarDesdeCorte);
    btnToggleVideo.addEventListener("click", toggleVideoRevelado);
    btnSiguienteCarta.addEventListener("click", siguienteCarta);
    btnTerminarPartida.addEventListener("click", finalizarPartida);

    // Panel de error
    btnReintentar.addEventListener("click", iniciarScanner);
    btnTerminarSesion.addEventListener("click", finalizarPartida);

    // Modal de Registro de Nuevas Cartas (V1.0)
    // La cámara arranca automáticamente al abrir el modal
    btnAbrirRegistro.addEventListener("click", () => {
        codigoCartaEscaneada = null;
        actualizarFormularioCartaEscaneada(false);
        modalRegistro.classList.remove("oculto");
        renderizarListaPendientes();
        iniciarScannerRegistro();
    });

    /**
     * Cierra el registro tras detener la cámara y descartar cualquier lectura pendiente.
     */
    const cerrarModalRegistro = async () => {
        codigoCartaEscaneada = null;
        bloqueoEscaneoRegistro = true;
        actualizarFormularioCartaEscaneada(false);
        await detenerScannerRegistro();
        modalRegistro.classList.add("oculto");
    };

    btnCerrarRegistro.addEventListener("click", cerrarModalRegistro);
    btnCancelarCarta.addEventListener("click", cancelarCartaEscaneada);
    btnAgregarCarta.addEventListener("click", agregarCartaEscaneada);

    btnCopiarPendientes.addEventListener("click", copiarPendientesAlPortapapeles);
    btnDescargarPendientes.addEventListener("click", descargarPendientesTxt);
    btnLimpiarPendientes.addEventListener("click", limpiarPendientes);

    // Tecla Escape para cerrar modales
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (!modalScanner.classList.contains("oculto")) detenerScanner();
            if (!modalRegistro.classList.contains("oculto")) cerrarModalRegistro();
            if (!modalReproductorCatalogo.classList.contains("oculto")) cerrarReproductorCatalogo();
            if (!modalMapaMundial.classList.contains("oculto")) cerrarMapaMundial();
            if (!modalEditorJugador.classList.contains("oculto")) cerrarEditorJugador();
        }
    });

    // =========================================================================
    // 11. ARRANQUE DE SERVICIOS Y PWA
    // =========================================================================
    actualizarConfiguracionJugadores();
    cargarBaseDeDatos();
    cargarYouTubeIframeAPI();

    // Registro del Service Worker para funcionamiento como Progressive Web App (PWA)
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js')
            .then(() => console.log('[TubesTer] PWA Service Worker registrado con éxito.'))
            .catch(err => console.log('[TubesTer] Error al registrar Service Worker:', err));
    }
});
