/**
 * ============================================================================
 * TubesTer - Script Principal (app.js)
 * ============================================================================
 * 
 * VERSIÓN 1.3.0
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
    const seccionConfiguracionBanderas = document.getElementById("seccion-configuracion-banderas");
    const seccionListaCanciones = document.getElementById("seccion-lista-canciones");
    const btnNuevaPartida = document.getElementById("btn-nueva-partida");
    const btnVolverMenu = document.getElementById("btn-volver-menu");
    const btnAbrirListaCanciones = document.getElementById("btn-abrir-lista-canciones");
    const btnVolverListaMenu = document.getElementById("btn-volver-lista-menu");
    const btnPartidaClasica = document.getElementById("btn-partida-clasica");
    const btnPartidaTubester = document.getElementById("btn-partida-tubester");
    const btnModoBanderasTubester = document.getElementById("btn-modo-banderas-tubester");
    const btnModoMapaMundiTubester = document.getElementById("btn-modo-mapa-mundi-tubester");
    const seccionConfiguracionMapa = document.getElementById("seccion-configuracion-mapa");
    const btnVolverConfiguracionMapa = document.getElementById("btn-volver-configuracion-mapa");
    const opcionesContinentesMapa = document.getElementById("opciones-continentes-mapa");
    const contadorCancionesMapa = document.getElementById("contador-canciones-mapa");
    const estadoConfiguracionMapa = document.getElementById("estado-configuracion-mapa");
    const btnIniciarMapa = document.getElementById("btn-iniciar-mapa");
    const btnVolverConfiguracionBanderas = document.getElementById("btn-volver-configuracion-banderas");
    const opcionesDificultadCompartidaBanderas = document.getElementById("opciones-dificultad-compartida-banderas");
    const dificultadCompartidaBanderas = document.getElementById("dificultad-compartida-banderas");
    const dificultadIndividualBanderas = document.getElementById("dificultad-individual-banderas");
    const btnIniciarBanderas = document.getElementById("btn-iniciar-banderas");
    const indicadorRondaBanderas = document.getElementById("indicador-ronda-banderas");
    const opcionesBanderasPartida = document.getElementById("opciones-banderas-partida");
    const modalInicioTurnoBanderas = document.getElementById("modal-inicio-turno-banderas");
    const tituloInicioTurnoBanderas = document.getElementById("titulo-inicio-turno-banderas");
    const detalleRondaBanderas = document.getElementById("detalle-ronda-banderas");
    const jugadorInicioBanderas = document.getElementById("jugador-inicio-banderas");
    const btnComenzarTurnoBanderas = document.getElementById("btn-comenzar-turno-banderas");
    const estadoCatalogoBanderas = document.getElementById("estado-catalogo-banderas");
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
    const btnElegirOtraCancion = document.getElementById("btn-elegir-otra-cancion");
    const btnPlayPause = document.getElementById("btn-play-pause");
    const btnRevelar = document.getElementById("btn-revelar");
    const btnCancelarJuego = document.getElementById("btn-cancelar-juego");

    // --- Referencias: Bloque de Revelación (Fase 4) ---
    const bloqueRevelacion = document.getElementById("bloque-revelacion");
    const revelacionAno = document.getElementById("revelacion-ano");
    const banderasRevelacionCancion = document.getElementById("banderas-revelacion-cancion");
    const resultadoRespuestaBanderas = document.getElementById("resultado-respuesta-banderas");
    const modalResultadosBanderas = document.getElementById("modal-resultados-banderas");
    const resumenResultadosBanderas = document.getElementById("resumen-resultados-banderas");
    const listaResultadosBanderas = document.getElementById("lista-resultados-banderas");
    const btnCerrarResultadosBanderas = document.getElementById("btn-cerrar-resultados-banderas");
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
    const interfazMapaJuego = document.getElementById("interfaz-mapa-juego");
    const mapaMundialJuego = document.getElementById("mapa-mundial-juego");
    const copiasPaisesMapaJuego = document.getElementById("copias-paises-mapa-juego");
    const copiasMarcadoresMapaJuego = document.getElementById("copias-marcadores-mapa-juego");
    const jugadorMapaJuego = document.getElementById("jugador-mapa-juego");
    const indicadorRondaMapa = document.getElementById("indicador-ronda-mapa");
    const btnPausaMapa = document.getElementById("btn-pausa-mapa");
    const btnZoomMapaMas = document.getElementById("btn-zoom-mapa-mas");
    const btnZoomMapaMenos = document.getElementById("btn-zoom-mapa-menos");
    const btnConfirmarMapa = document.getElementById("btn-confirmar-mapa");
    const resultadoMapa = document.getElementById("resultado-mapa");
    const feedbackMapa = document.getElementById("feedback-mapa");
    const cancionReveladaMapa = document.getElementById("cancion-revelada-mapa");
    const btnSiguienteMapa = document.getElementById("btn-siguiente-mapa");
    const barraTiempoMapaRelleno = document.getElementById("barra-tiempo-mapa-relleno");
    const modalPausaMapa = document.getElementById("modal-pausa-mapa");
    const btnContinuarMapa = document.getElementById("btn-continuar-mapa");
    const btnTerminarMapa = document.getElementById("btn-terminar-mapa");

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
    const estadoPartidaBanderas = {
        activa: false,
        rondasActivadas: false,
        cantidadRondas: 0,
        rondaActual: 0,
        cancionesDisponibles: [],
        cancionesRestantes: [],
        cancionPendiente: null,
        paisesCorrectos: [],
        banderaSeleccionada: null,
        respuestaValidada: false,
        puntuaciones: Array(10).fill(0)
    };
    const estadoPartidaMapa = {
        activa: false,
        rondasActivadas: false,
        cantidadRondas: 0,
        rondaActual: 0,
        cancionesDisponibles: [],
        cancionesRestantes: [],
        cancionPendiente: null,
        paisesCorrectos: [],
        paisSeleccionado: null,
        respuestaValidada: false,
        puntuaciones: Array(10).fill(0),
        reproduciaAlPausar: false
    };
    const continentesMapa = new Set();
    let jugarTodoElMundo = true;
    let modoMapaActivo = false;
    let mapaVistaActual = null;
    let gestoMapa = null;
    const punterosMapa = new Map();
    let paisesBanderasDisponibles = null;
    let paisesBanderasPorCodigo = new Map();
    let modoBanderasActivo = false;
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
        anguila: "AIA",
        anguilla: "AIA",
        "antigua and barbuda": "ATG",
        "antigua y barbuda": "ATG",
        aruba: "ABW",
        bahamas: "BHS",
        "the bahamas": "BHS",
        bonaire: "BES",
        "bonaire sint eustatius and saba": "BES",
        "bonaire san eustaquio y saba": "BES",
        "saint barthelemy": "BLM",
        "san bartolome": "BLM",
        "cayman islands": "CYM",
        "islas caiman": "CYM",
        "cocos islands": "CCK",
        "cocos keeling islands": "CCK",
        "islas cocos": "CCK",
        "cook islands": "COK",
        "islas cook": "COK",
        "christmas island": "CXR",
        "isla de navidad": "CXR",
        curacao: "CUW",
        curazao: "CUW",
        dominica: "DMA",
        "dominican republic": "DOM",
        "republica dominicana": "DOM",
        "federated states of micronesia": "FSM",
        micronesia: "FSM",
        "polinesia francesa": "PYF",
        "french polynesia": "PYF",
        grenada: "GRD",
        granada: "GRD",
        guadeloupe: "GLP",
        guadalupe: "GLP",
        guam: "GUM",
        "heard island and mcdonald islands": "HMD",
        "islas heard y mcdonald": "HMD",
        kiribati: "KIR",
        "saint kitts and nevis": "KNA",
        "st kitts and nevis": "KNA",
        "san cristobal y nieves": "KNA",
        "saint lucia": "LCA",
        "st lucia": "LCA",
        "santa lucia": "LCA",
        "saint martin": "MAF",
        "san martin": "MAF",
        "marshall islands": "MHL",
        "islas marshall": "MHL",
        martinique: "MTQ",
        martinica: "MTQ",
        montserrat: "MSR",
        nauru: "NRU",
        "new caledonia": "NCL",
        "nueva caledonia": "NCL",
        niue: "NIU",
        "norfolk island": "NFK",
        "isla norfolk": "NFK",
        "northern mariana islands": "MNP",
        "islas marianas del norte": "MNP",
        palau: "PLW",
        palaos: "PLW",
        pitcairn: "PCN",
        "pitcairn islands": "PCN",
        "islas pitcairn": "PCN",
        "samoa americana": "ASM",
        "american samoa": "ASM",
        samoa: "WSM",
        "solomon islands": "SLB",
        "islas salomon": "SLB",
        "sint maarten": "SXM",
        "saint maarten": "SXM",
        "turks and caicos islands": "TCA",
        "islas turcas y caicos": "TCA",
        tokelau: "TKL",
        tonga: "TON",
        tuvalu: "TUV",
        "united states minor outlying islands": "UMI",
        vanuatu: "VUT",
        fiji: "FJI",
        fiyi: "FJI",
        "wallis and futuna": "WLF",
        "wallis y futuna": "WLF",
        "saint vincent and the grenadines": "VCT",
        "st vincent and the grenadines": "VCT",
        "san vicente y las granadinas": "VCT",
        "virgin islands u.s.": "VIR",
        "u.s. virgin islands": "VIR",
        "virgin islands us": "VIR",
        "us virgin islands": "VIR",
        "islas virgenes de estados unidos": "VIR",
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
    const etiquetasPaisMapa = {
        ...etiquetasPaisCatalogo,
        ABW: "Aruba", AIA: "Anguila", ASM: "Samoa Americana", ATG: "Antigua y Barbuda",
        BES: "Bonaire, San Eustaquio y Saba", BHS: "Bahamas", BLM: "San Bartolomé",
        BRB: "Barbados",
        CCK: "Islas Cocos", COK: "Islas Cook", CUW: "Curazao", CYM: "Islas Caimán",
        CXR: "Isla de Navidad", DMA: "Dominica", DOM: "República Dominicana",
        FSM: "Estados Federados de Micronesia",
        FJI: "Fiyi", GLP: "Guadalupe", GRD: "Granada", GUM: "Guam",
        HMD: "Islas Heard y McDonald", KIR: "Kiribati", KNA: "San Cristóbal y Nieves",
        LCA: "Santa Lucía", MAF: "San Martín", MHL: "Islas Marshall",
        MNP: "Islas Marianas del Norte", MSR: "Montserrat", MTQ: "Martinica",
        NCL: "Nueva Caledonia", NFK: "Isla Norfolk", NIU: "Niue", NRU: "Nauru",
        PCN: "Islas Pitcairn", PLW: "Palaos", PNG: "Papúa Nueva Guinea",
        PRI: "Puerto Rico", PYF: "Polinesia Francesa", SLB: "Islas Salomón",
        SXM: "Sint Maarten", TCA: "Islas Turcas y Caicos", TKL: "Tokelau",
        TON: "Tonga", TUV: "Tuvalu", UMI: "Islas menores de Estados Unidos",
        VCT: "San Vicente y las Granadinas", VUT: "Vanuatu",
        VIR: "Islas Vírgenes de Estados Unidos", WLF: "Wallis y Futuna", WSM: "Samoa"
    };
    const codigosIso2Pais = {
        DEU: "DE", ARG: "AR", AUS: "AU", BHS: "BS", BRB: "BB", BRA: "BR", CAN: "CA", CHL: "CL",
        COL: "CO", CUB: "CU", DNK: "DK", ECU: "EC", ESP: "ES", USA: "US", FRA: "FR",
        DOM: "DO", HTI: "HT", IRL: "IE", VGB: "VG", JAM: "JM", MEX: "MX", NOR: "NO", NZL: "NZ",
        NLD: "NL", PER: "PE", PRI: "PR", GBR: "GB", ZAF: "ZA", SWE: "SE", TTO: "TT",
        URY: "UY", VEN: "VE", ABW: "AW", AIA: "AI", ASM: "AS", ATG: "AG", BES: "BQ",
        BLM: "BL", CCK: "CC", COK: "CK", CUW: "CW", CYM: "KY", CXR: "CX", DMA: "DM",
        FSM: "FM", FJI: "FJ", GLP: "GP", GRD: "GD", GUM: "GU", HMD: "HM", KIR: "KI",
        KNA: "KN", LCA: "LC", MAF: "MF", MHL: "MH", MNP: "MP", MSR: "MS", MTQ: "MQ",
        NCL: "NC", NFK: "NF", NIU: "NU", NRU: "NR", PCN: "PN", PLW: "PW", PNG: "PG",
        PYF: "PF", SLB: "SB", SXM: "SX", TCA: "TC", TKL: "TK", TON: "TO", TUV: "TV",
        UMI: "UM", VCT: "VC", VUT: "VU", VIR: "VI", WLF: "WF", WSM: "WS"
    };
    const regionesAmericasMapa = {
        norteamerica: new Set(["CAN", "MEX", "USA"]),
        centroamerica: new Set(["BLZ", "CRI", "SLV", "GTM", "HND", "NIC", "PAN"]),
        sudamerica: new Set(["ARG", "BOL", "BRA", "CHL", "COL", "ECU", "GUY", "PER", "PRY", "SUR", "URY", "VEN"]),
        caribe: new Set([
            "AIA", "ATG", "ABW", "BHS", "BRB", "BLM", "BES", "CUB", "CUW", "DMA", "DOM",
            "GRD", "GLP", "HTI", "JAM", "KNA", "CYM", "LCA", "MAF", "MTQ", "MSR", "PRI",
            "SXM", "TCA", "TTO", "VCT", "VGB", "VIR"
        ])
    };
    const continentesPaisFallbackMapa = {
        DEU: "Europe", AUS: "Oceania", DNK: "Europe", ESP: "Europe", FRA: "Europe",
        IRL: "Europe", NOR: "Europe", NZL: "Oceania", NLD: "Europe", GBR: "Europe",
        ZAF: "Africa", SWE: "Europe", ASM: "Oceania", CCK: "Oceania", COK: "Oceania",
        CXR: "Oceania", FSM: "Oceania", FJI: "Oceania", GUM: "Oceania", HMD: "Oceania",
        KIR: "Oceania", MHL: "Oceania", MNP: "Oceania", NCL: "Oceania", NFK: "Oceania",
        NIU: "Oceania", NRU: "Oceania", PCN: "Oceania", PLW: "Oceania", PNG: "Oceania",
        PYF: "Oceania", SLB: "Oceania", TKL: "Oceania", TON: "Oceania", TUV: "Oceania",
        UMI: "Oceania", VUT: "Oceania", WLF: "Oceania", WSM: "Oceania"
    };
    const listaContinentesMapa = [
        { valor: "africa", etiqueta: "África" },
        { valor: "asia", etiqueta: "Asia" },
        { valor: "europa", etiqueta: "Europa" },
        { valor: "oceania", etiqueta: "Oceanía" },
        { valor: "america", etiqueta: "América (Norte, Centro y Sur)" },
        { valor: "norteamerica", etiqueta: "Norteamérica" },
        { valor: "centroamerica", etiqueta: "Centroamérica" },
        { valor: "sudamerica", etiqueta: "Sudamérica" },
        { valor: "caribe", etiqueta: "Caribe" }
    ];
    const codigosMapaDisponible = new Set(
        (window.TUBESTER_MAPA_MUNDIAL || []).map(pais => pais.code)
            .concat((window.TUBESTER_MAPA_MARCADORES || []).map(pais => pais.code))
    );
    let dificultadPartida = "compartida";
    let dificultadCompartidaBandera = "normal";
    const dificultadesBanderasJugadores = Array(10).fill("normal");
    const opcionesDificultadBanderas = [
        { valor: "normal", etiqueta: "Normal", cantidad: 4 },
        { valor: "conocedor", etiqueta: "Conocedor", cantidad: 6 },
        { valor: "experto", etiqueta: "Experto", cantidad: 10 },
        { valor: "caos", etiqueta: "Caos", cantidad: 15 }
    ];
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
        console.log(`[TubesTer] Canción con problemas de URL: ${estadoJuego.cancionActual.titulo} | ${estadoJuego.cancionActual.artista}`);
        console.error("[TubesTer] Error del reproductor YouTube:", event.data);
        if (pasarAlSiguienteYoutube(event.data)) return;

        manejarErrorFinalReproduccion(`No se pudo reproducir "${estadoJuego.cancionActual.titulo}" de ${estadoJuego.cancionActual.artista}. Se agotaron los enlaces de respaldo.`);
    }

    function manejarErrorFinalReproduccion(mensaje) {
        detenerTemporizadorInicio();
        detenerTemporizador();
        estadoJuego.estaReproduciendo = false;
        estadoJuego.inicioReproduccionSolicitado = false;
        const estadoVisible = bloqueRevelacion.classList.contains("oculto")
            ? estadoReproduccion
            : estadoRevelacion;
        estadoVisible.textContent = mensaje;
        btnForzarPlay.classList.add("oculto");
        btnElegirOtraCancion.classList.add("oculto");
        btnRevelar.disabled = true;

        const estadoPartida = estadoPartidaTubester.activa
            ? estadoPartidaTubester
            : estadoPartidaBanderas.activa
                ? estadoPartidaBanderas
                : estadoPartidaMapa.activa
                    ? estadoPartidaMapa
                    : null;
        if (!estadoPartida || bloqueModoCiego.classList.contains("oculto")) return;

        const hayOtraCancion = estadoPartida.cancionesRestantes.length > 0 ||
            estadoPartida.cancionesDisponibles.some(cancion => cancion !== estadoJuego.cancionActual);
        if (hayOtraCancion) {
            btnElegirOtraCancion.classList.remove("oculto");
        } else {
            estadoVisible.textContent += " No hay otra canción disponible en este catálogo.";
        }
    }

    function elegirOtraCancionMismoTurno() {
        const estadoPartida = estadoPartidaTubester.activa
            ? estadoPartidaTubester
            : estadoPartidaBanderas.activa
                ? estadoPartidaBanderas
                : estadoPartidaMapa.activa
                    ? estadoPartidaMapa
                    : null;
        if (!estadoPartida) return;

        if (estadoPartida.cancionesRestantes.length === 0) {
            estadoPartida.cancionesRestantes = estadoPartida.cancionesDisponibles
                .filter(cancion => cancion !== estadoJuego.cancionActual);
        }
        if (estadoPartida.cancionesRestantes.length === 0) {
            btnElegirOtraCancion.classList.add("oculto");
            return;
        }

        btnElegirOtraCancion.classList.add("oculto");
        btnRevelar.disabled = false;
        if (estadoPartidaTubester.activa) {
            elegirSiguienteCancionTubester();
        } else if (estadoPartidaBanderas.activa) {
            prepararSiguienteTurnoBanderas();
        } else {
            prepararSiguienteTurnoMapa();
        }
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
            console.log(`[TubesTer] Canción con problemas de URL: ${estadoJuego.estaReproduciendo} |`);
            manejarErrorFinalReproduccion("Esta canción no tiene enlaces de YouTube válidos.");
            return;
        }

        try {
            if (!estadoJuego.inicioReproduccionSolicitado &&
                CONFIG_JUEGO.temporizadorInicio !== "no" &&
                !modoBanderasActivo && !modoMapaActivo) {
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
                estadoVisible.textContent = `No se pudo cargar la canción: ${cancion.titulo} (${anio}). Se agotaron los enlaces de respaldo.`;
                manejarErrorFinalReproduccion("No se pudo cargar la canción. Se agotaron los enlaces de respaldo.");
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
                console.log(`[TubesTer ENTRO AQUI 928] canción elegida: ${cancionElegida.titulo}  |  ${cancionElegida.artista}`);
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
        seccionConfiguracionMapa.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionJuego.classList.remove("oculto");
        const contenedorPrincipal = document.querySelector(".contenedor-principal");
        contenedorPrincipal.classList.remove("revelacion-activa");
        indicadorMarca.classList.add("oculto");
        indicadorIdCarta.classList.toggle("oculto", modoBanderasActivo || modoMapaActivo);

        bloqueModoCiego.classList.remove("oculto");
        bloqueRevelacion.classList.add("oculto");
        cortinaCiega.classList.remove("oculto");
        btnElegirOtraCancion.classList.add("oculto");
        btnRevelar.disabled = false;

        if (modoMapaActivo) {
            contenedorPrincipal.classList.add("modo-mapa-activo");
            interfazMapaJuego.classList.remove("oculto");
            resultadoMapa.classList.add("oculto");
            btnConfirmarMapa.disabled = estadoPartidaMapa.paisSeleccionado === null;
            btnConfirmarMapa.classList.toggle("oculto", estadoPartidaMapa.paisSeleccionado === null);
            actualizarResaltadoPaisesMapa();
            actualizarIndicadoresMapa();
        } else if (modoBanderasActivo) {
            contenedorPrincipal.classList.add("modo-banderas-activo");
            estadoReproduccion.after(btnForzarPlay);
            badgeModoJuego.textContent = "🚩 Modo Banderas";
            indicadorRondaTubester.classList.add("oculto");
            opcionesBanderasPartida.classList.remove("oculto");
            actualizarIndicadoresBanderas();
        } else {
            contenedorPrincipal.classList.remove("modo-banderas-activo", "modo-mapa-activo");
            interfazMapaJuego.classList.add("oculto");
            cortinaCiega.appendChild(btnForzarPlay);
            opcionesBanderasPartida.classList.add("oculto");
            badgeModoJuego.textContent = "🎧 Modo Ciego";
        }
        badgeModoJuego.className = "badge-modo";
        const idCarta = String(idEscaneado || (Array.isArray(cancion.ids) ? cancion.ids[0] : "") || "");
        indicadorIdCarta.textContent = idCarta ? idCarta.slice(-5) : "NT";
        if (!modoBanderasActivo && !modoMapaActivo) actualizarIndicadorRondaTubester();
        estadoReproduccion.textContent = "Conectando con YouTube...";
        textoCortina.textContent = "Música en reproducción a ciegas";
        contadorInicio.classList.add("oculto");
        btnForzarPlay.classList.add("oculto");
        
        temporizadorSegundos.textContent = CONFIG_JUEGO.reproducirCancionCompleta
            ? "♪"
            : `${CONFIG_JUEGO.duracionFragmentoSegundos}s`;
        barraProgresoRelleno.style.width = "100%";
        barraProgresoRelleno.style.backgroundColor = "#1ed760";
        barraTiempoMapaRelleno.style.width = "100%";
        barraTiempoMapaRelleno.style.backgroundColor = "#1ed760";
        ecualizadorOndas.classList.remove("sonando");
        const enlacesYoutube = Array.isArray(cancion.youtube_urls) ? cancion.youtube_urls : [];
        estadoJuego.youtubeIds = enlacesYoutube.map(extraerVideoId).filter(Boolean);
        estadoJuego.indiceYoutubeActual = 0;
        if (estadoJuego.youtubeIds.length < enlacesYoutube.length) {
            console.warn(`[TubesTer] Se omitieron ${enlacesYoutube.length - estadoJuego.youtubeIds.length} enlaces de YouTube inválidos para ${cancion.titulo}.`);
        }
        if (estadoJuego.youtubeIds.length === 0) {
            manejarErrorFinalReproduccion(`Esta canción no tiene enlaces de YouTube válidos: ${cancion.artista} - ${cancion.titulo}.`);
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

    function renderizarConfiguracionBanderas() {
        const dificultadSeleccionada = document.querySelector('input[name="tipo-dificultad-banderas"]:checked')?.value || "compartida";
        const esIndividual = dificultadSeleccionada === "individual";
        dificultadCompartidaBanderas.classList.toggle("oculto", esIndividual);
        dificultadIndividualBanderas.classList.toggle("oculto", !esIndividual);

        opcionesDificultadCompartidaBanderas.replaceChildren();
        opcionesDificultadBanderas.forEach(opcion => {
            const etiqueta = document.createElement("label");
            etiqueta.className = "opcion-radio";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "dificultad-bandera-compartida";
            radio.value = opcion.valor;
            radio.checked = dificultadCompartidaBandera === opcion.valor;

            const texto = document.createElement("span");
            const nombre = document.createElement("strong");
            nombre.textContent = opcion.etiqueta;
            const cantidad = document.createElement("small");
            cantidad.textContent = `${opcion.cantidad} banderas`;
            texto.append(nombre, cantidad);
            etiqueta.append(radio, texto);
            opcionesDificultadCompartidaBanderas.appendChild(etiqueta);
        });

        dificultadIndividualBanderas.replaceChildren();
        const tabla = document.createElement("table");
        tabla.className = "tabla-dificultad-banderas";
        const encabezado = document.createElement("thead");
        const filaEncabezado = document.createElement("tr");
        const tituloJugadores = document.createElement("th");
        tituloJugadores.scope = "col";
        tituloJugadores.textContent = "Jugadores";
        filaEncabezado.appendChild(tituloJugadores);
        opcionesDificultadBanderas.forEach(opcion => {
            const titulo = document.createElement("th");
            titulo.scope = "col";
            titulo.textContent = opcion.etiqueta;
            titulo.title = `${opcion.etiqueta}: ${opcion.cantidad} banderas`;
            filaEncabezado.appendChild(titulo);
        });
        encabezado.appendChild(filaEncabezado);
        tabla.appendChild(encabezado);

        const cuerpo = document.createElement("tbody");
        const cantidadJugadoresActual = Number(cantidadJugadores.value);
        for (let indice = 0; indice < cantidadJugadoresActual; indice += 1) {
            const fila = document.createElement("tr");

            const nombre = document.createElement("span");
            nombre.className = "nombre-jugador-banderas";
            nombre.textContent = perfilesJugadores[indice].nombre;
            aplicarEstiloNombreJugador(nombre, perfilesJugadores[indice]);
            const celdaNombre = document.createElement("th");
            celdaNombre.scope = "row";
            celdaNombre.appendChild(nombre);
            fila.appendChild(celdaNombre);

            opcionesDificultadBanderas.forEach(opcion => {
                const celda = document.createElement("td");
                const etiqueta = document.createElement("label");
                etiqueta.className = "radio-dificultad-bandera";

                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = `dificultad-bandera-jugador-${indice}`;
                radio.value = opcion.valor;
                radio.checked = dificultadesBanderasJugadores[indice] === opcion.valor;
                radio.dataset.jugadorIndice = String(indice);
                radio.setAttribute(
                    "aria-label",
                    `${perfilesJugadores[indice].nombre}: ${opcion.etiqueta}, ${opcion.cantidad} banderas`
                );
                etiqueta.appendChild(radio);
                celda.appendChild(etiqueta);
                fila.appendChild(celda);
            });
            cuerpo.appendChild(fila);
        }
        tabla.appendChild(cuerpo);
        dificultadIndividualBanderas.appendChild(tabla);
    }

    function obtenerCantidadBanderasParaJugador() {
        const dificultadSeleccionada = document.querySelector('input[name="tipo-dificultad-banderas"]:checked')?.value;
        const valorDificultad = dificultadSeleccionada === "individual"
            ? dificultadesBanderasJugadores[jugadorActual]
            : dificultadCompartidaBandera;
        return opcionesDificultadBanderas.find(opcion => opcion.valor === valorDificultad)?.cantidad || 4;
    }

    function mostrarEstadoCatalogoBanderas(mensaje, nivel = "aviso") {
        estadoCatalogoBanderas.textContent = mensaje;
        estadoCatalogoBanderas.dataset.nivel = nivel;
        estadoCatalogoBanderas.classList.toggle("oculto", !mensaje);
    }

    function crearCatalogoBanderasDesdeCanciones() {
        const paises = new Map();
        const codigosUsados = new Set();
        cancionesDB.forEach(cancion => {
            const paisesCancion = Array.isArray(cancion.pais) ? cancion.pais : [cancion.pais];
            paisesCancion.forEach(nombre => {
                const codigo = codigosPaisCatalogo[normalizarTextoDuplicado(nombre)];
                if (codigo) codigosUsados.add(codigo);
            });
        });
        codigosUsados.forEach(codigoIso3 => {
            const codigo = codigosIso2Pais[codigoIso3];
            const nombre = etiquetasPaisMapa[codigoIso3];
            if (!codigo || !nombre) return;
            paises.set(codigo, {
                codigo,
                nombre,
                archivo: `flags/4x3/${codigo.toLowerCase()}.svg`
            });
        });
        return [...paises.values()];
    }

    async function cargarCatalogoPaisesBanderas() {
        if (paisesBanderasDisponibles) return paisesBanderasDisponibles;

        try {
            const respuesta = await fetch("./country.json");
            if (!respuesta.ok) {
                throw new Error(`country.json respondió con estado ${respuesta.status}.`);
            }
            const catalogo = await respuesta.json();
            if (!Array.isArray(catalogo)) {
                throw new Error("country.json no contiene una lista de países válida.");
            }

            const catalogoIso = catalogo
                .filter(pais => pais && pais.iso === true && /^[a-z]{2}$/i.test(pais.code) && pais.flag_4x3)
                .map(pais => ({
                    codigo: pais.code.toUpperCase(),
                    nombre: pais.name,
                    archivo: pais.flag_4x3,
                    continente: pais.continent || ""
                }));
            if (catalogoIso.length < 100) {
                throw new Error(`Se cargaron solo ${catalogoIso.length} banderas ISO; se esperaban al menos 100.`);
            }
            paisesBanderasDisponibles = catalogoIso;
            paisesBanderasPorCodigo = new Map(
                paisesBanderasDisponibles.map(pais => [pais.codigo, pais])
            );
            mostrarEstadoCatalogoBanderas("", "exito");
            return paisesBanderasDisponibles;
        } catch (error) {
            if (window.location.protocol === "file:") {
                console.warn("[TubesTer] No se puede leer country.json desde file://; usando los países del catálogo musical.", error);
                paisesBanderasDisponibles = crearCatalogoBanderasDesdeCanciones();
                paisesBanderasPorCodigo = new Map(
                    paisesBanderasDisponibles.map(pais => [pais.codigo, pais])
                );
                mostrarEstadoCatalogoBanderas(
                    "Archivo local: para usar banderas de todos los países, abre TubesTer desde un servidor HTTP(S). Por ahora se usarán los países de las canciones.",
                    "aviso"
                );
                return paisesBanderasDisponibles;
            }

            console.error("[TubesTer] No se pudo cargar el catálogo de países para Modo Banderas:", error);
            paisesBanderasDisponibles = null;
            paisesBanderasPorCodigo = new Map();
            mostrarEstadoCatalogoBanderas(
                "No se pudo cargar el catálogo de banderas. Comprueba la conexión e inténtalo de nuevo.",
                "error"
            );
            return null;
        }
    }

    function obtenerPaisesCorrectosBanderas(cancion) {
        const paises = Array.isArray(cancion.pais) ? cancion.pais : [cancion.pais];
        const resultados = new Map();
        paises.forEach(nombre => {
            const nombrePais = String(nombre || "").trim();
            if (!nombrePais) return;
            const codigoIso3 = codigosPaisCatalogo[normalizarTextoDuplicado(nombrePais)];
            const codigo = codigosIso2Pais[codigoIso3];
            const paisCatalogo = paisesBanderasPorCodigo.get(codigo);
            if (!paisCatalogo) {
                throw new Error(`No hay bandera ISO local para "${nombrePais}" en "${cancion.titulo}".`);
            }
            if (!resultados.has(codigo)) {
                resultados.set(codigo, {
                    ...paisCatalogo,
                    nombre: etiquetasPaisCatalogo[codigoIso3] || nombrePais
                });
            }
        });
        if (resultados.size === 0) {
            throw new Error(`La canción "${cancion.titulo}" no tiene países asociados.`);
        }
        return [...resultados.values()];
    }

    function obtenerRegionesMapaPais(codigoIso3) {
        for (const [region, codigos] of Object.entries(regionesAmericasMapa)) {
            if (codigos.has(codigoIso3)) {
                return region === "caribe"
                    ? ["caribe"]
                    : [region, "america"];
            }
        }

        const codigoIso2 = codigosIso2Pais[codigoIso3];
        const pais = codigoIso2 ? paisesBanderasPorCodigo.get(codigoIso2) : null;
        const continente = normalizarTextoDuplicado(
            pais?.continente || continentesPaisFallbackMapa[codigoIso3]
        );
        const regiones = {
            africa: "africa",
            asia: "asia",
            europe: "europa",
            oceania: "oceania",
            "north america": "norteamerica",
            "south america": "sudamerica"
        };
        const region = regiones[continente];
        return region
            ? [region, ...(region === "norteamerica" || region === "sudamerica" ? ["america"] : [])]
            : [];
    }

    function obtenerCodigosCorrectosMapa(cancion) {
        const paises = Array.isArray(cancion.pais) ? cancion.pais : [cancion.pais];
        const codigos = new Set();
        const regionesSeleccionadas = new Set(continentesMapa);
        if (regionesSeleccionadas.has("america")) {
            regionesSeleccionadas.add("norteamerica");
            regionesSeleccionadas.add("centroamerica");
            regionesSeleccionadas.add("sudamerica");
        }

        paises.forEach(nombre => {
            const codigoIso3 = codigosPaisCatalogo[normalizarTextoDuplicado(nombre)];
            if (!codigoIso3 || !codigosMapaDisponible.has(codigoIso3)) return;
            if (!jugarTodoElMundo) {
                const regiones = obtenerRegionesMapaPais(codigoIso3);
                if (!regiones.some(region => regionesSeleccionadas.has(region))) return;
            }
            codigos.add(codigoIso3);
        });
        return [...codigos];
    }

    function obtenerCancionesElegiblesMapaMundi() {
        return obtenerCancionesElegiblesTubester()
            .filter(cancion => obtenerCodigosCorrectosMapa(cancion).length > 0);
    }

    function renderizarConfiguracionMapa() {
        opcionesContinentesMapa.replaceChildren();

        const etiquetaTodoElMundo = document.createElement("label");
        etiquetaTodoElMundo.className = "opcion-continente-mapa opcion-todo-el-mundo";
        const casillaTodoElMundo = document.createElement("input");
        casillaTodoElMundo.type = "checkbox";
        casillaTodoElMundo.dataset.todoElMundo = "true";
        casillaTodoElMundo.checked = jugarTodoElMundo;
        const textoTodoElMundo = document.createElement("span");
        textoTodoElMundo.textContent = "🌐 Todo el mundo";
        etiquetaTodoElMundo.append(casillaTodoElMundo, textoTodoElMundo);
        opcionesContinentesMapa.appendChild(etiquetaTodoElMundo);

        opcionesContinentesMapa.appendChild(document.createElement("hr"));
        opcionesContinentesMapa.lastElementChild.className = "separador-continentes-mapa";

        opcionesContinentesMapa.append(
            ...listaContinentesMapa.map(opcion => {
                const etiqueta = document.createElement("label");
                etiqueta.className = "opcion-continente-mapa";
                const casilla = document.createElement("input");
                casilla.type = "checkbox";
                casilla.value = opcion.valor;
                casilla.dataset.continenteMapa = opcion.valor;
                casilla.checked = !jugarTodoElMundo && continentesMapa.has(opcion.valor);
                const texto = document.createElement("span");
                texto.textContent = opcion.etiqueta;
                etiqueta.append(casilla, texto);
                return etiqueta;
            })
        );
        actualizarDisponibilidadMapa();
    }

    function actualizarDisponibilidadMapa() {
        const cancionesElegibles = obtenerCancionesElegiblesMapaMundi();
        const total = cancionesElegibles.length;
        const rondasActivadas = btnRondasTubester.getAttribute("aria-pressed") === "true";
        const cantidadRondas = Number(cantidadRondasTubester.value);
        const jugadores = Number(cantidadJugadores.value);
        const cancionesRequeridas = cantidadRondas * jugadores;
        contadorCancionesMapa.replaceChildren();

        const totalDisponible = document.createElement("span");
        totalDisponible.className = "numero-disponibles-tubester";
        totalDisponible.dataset.nivel = total > 0 ? "abundante" : "insuficiente";
        totalDisponible.textContent = String(total);
        contadorCancionesMapa.append(
            totalDisponible,
            document.createTextNode(` ${total === 1 ? "canción disponible" : "canciones disponibles"}`)
        );

        const noHayCanciones = total === 0;
        const faltanCancionesParaRondas = rondasActivadas && total < cancionesRequeridas;
        btnIniciarMapa.disabled = noHayCanciones || faltanCancionesParaRondas;
        if (noHayCanciones) {
            mostrarEstadoConfiguracionMapa(
                "Con esta selección de continentes y filtros no hay canciones disponibles; es imposible iniciar la partida.",
                "error"
            );
        } else if (faltanCancionesParaRondas) {
            mostrarEstadoConfiguracionMapa(
                `Para ${cantidadRondas} rondas y ${jugadores} jugadores se necesitan ${cancionesRequeridas} canciones; con los filtros actuales hay ${total}.`,
                "error"
            );
        } else {
            mostrarEstadoConfiguracionMapa("", "exito");
        }
    }

    function mostrarEstadoConfiguracionMapa(mensaje, nivel) {
        estadoConfiguracionMapa.textContent = mensaje;
        estadoConfiguracionMapa.dataset.nivel = nivel;
        estadoConfiguracionMapa.classList.toggle("oculto", !mensaje);
    }

    function renderizarMapaDePartida() {
        const paisesMapa = window.TUBESTER_MAPA_MUNDIAL;
        if (!Array.isArray(paisesMapa) || paisesMapa.length === 0) {
            console.error("[TubesTer] No se cargaron las geometrías locales para Modo Mapamundi.");
            mostrarEstadoConfiguracionMapa("No se pudo cargar el mapa local. Vuelve a cargar la aplicación.", "error");
            return false;
        }

        const namespaceSvg = "http://www.w3.org/2000/svg";
        const marcadores = Array.isArray(window.TUBESTER_MAPA_MARCADORES)
            ? window.TUBESTER_MAPA_MARCADORES
            : [];
        copiasPaisesMapaJuego.replaceChildren();
        copiasMarcadoresMapaJuego.replaceChildren();

        [-1, 0, 1].forEach(copia => {
            const grupoPaises = document.createElementNS(namespaceSvg, "g");
            grupoPaises.setAttribute("transform", `translate(${copia * 960} 0)`);
            paisesMapa.forEach(pais => {
                const forma = document.createElementNS(namespaceSvg, "path");
                forma.setAttribute("d", pais.path);
                forma.setAttribute("class", "pais-mapa pais-mapa-juego");
                forma.setAttribute("data-pais-codigo", pais.code);
                forma.setAttribute("tabindex", "0");
                forma.setAttribute("role", "button");
                forma.setAttribute(
                    "aria-label",
                    `Seleccionar ${etiquetasPaisMapa[pais.code] || pais.name}`
                );
                grupoPaises.appendChild(forma);
            });
            copiasPaisesMapaJuego.appendChild(grupoPaises);

            const grupoMarcadores = document.createElementNS(namespaceSvg, "g");
            grupoMarcadores.setAttribute("transform", `translate(${copia * 960} 0)`);
            marcadores.forEach(pais => {
                const marcador = document.createElementNS(namespaceSvg, "circle");
                marcador.setAttribute("cx", String(pais.x));
                marcador.setAttribute("cy", String(pais.y));
                marcador.setAttribute("r", "3");
                marcador.setAttribute("class", "marcador-pais-mapa marcador-pais-juego");
                marcador.setAttribute("data-pais-codigo", pais.code);
                marcador.setAttribute("tabindex", "0");
                marcador.setAttribute("role", "button");
                marcador.setAttribute(
                    "aria-label",
                    `Seleccionar ${etiquetasPaisMapa[pais.code] || pais.name}`
                );
                grupoMarcadores.appendChild(marcador);
            });
            copiasMarcadoresMapaJuego.appendChild(grupoMarcadores);
        });
        return true;
    }

    function normalizarXMapa(x) {
        return ((x % 960) + 960) % 960;
    }

    function establecerVistaMapa(x, y, altura) {
        const rectangulo = mapaMundialJuego.getBoundingClientRect();
        const aspecto = rectangulo.width > 0 && rectangulo.height > 0
            ? rectangulo.width / rectangulo.height
            : 2;
        const alturaMaxima = Math.min(480, 960 / aspecto);
        const alturaMinima = Math.min(100, alturaMaxima);
        const alturaFinal = Math.max(alturaMinima, Math.min(alturaMaxima, altura));
        const anchoFinal = alturaFinal * aspecto;
        mapaVistaActual = {
            x: normalizarXMapa(x),
            y: Math.max(0, Math.min(480 - alturaFinal, y)),
            width: anchoFinal,
            height: alturaFinal
        };
        mapaMundialJuego.setAttribute(
            "viewBox",
            `${mapaVistaActual.x} ${mapaVistaActual.y} ${anchoFinal} ${alturaFinal}`
        );
    }

    function ajustarVistaInicialMapa() {
        if (!modoMapaActivo) return;
        const rectangulo = mapaMundialJuego.getBoundingClientRect();
        if (!rectangulo.width || !rectangulo.height) return;
        const aspecto = rectangulo.width / rectangulo.height;
        const altura = Math.min(480, 960 / aspecto);
        const ancho = altura * aspecto;
        establecerVistaMapa((960 - ancho) / 2, (480 - altura) / 2, altura);
    }

    function aplicarZoomMapa(factor, puntoX = 0.5, puntoY = 0.5) {
        if (!mapaVistaActual) ajustarVistaInicialMapa();
        if (!mapaVistaActual) return;
        const vista = mapaVistaActual;
        const anclaX = vista.x + puntoX * vista.width;
        const anclaY = vista.y + puntoY * vista.height;
        const altura = vista.height * factor;
        const rectangulo = mapaMundialJuego.getBoundingClientRect();
        const aspecto = rectangulo.width / rectangulo.height;
        establecerVistaMapa(
            anclaX - puntoX * altura * aspecto,
            anclaY - puntoY * altura,
            altura
        );
    }

    function seleccionarPaisMapa(codigo) {
        if (!modoMapaActivo || estadoPartidaMapa.respuestaValidada) return;
        estadoPartidaMapa.paisSeleccionado = codigo;
        btnConfirmarMapa.disabled = false;
        btnConfirmarMapa.classList.remove("oculto");
        actualizarResaltadoPaisesMapa();
    }

    function actualizarResaltadoPaisesMapa() {
        const codigosCorrectos = new Set(
            estadoPartidaMapa.respuestaValidada ? estadoPartidaMapa.paisesCorrectos : []
        );
        mapaMundialJuego.querySelectorAll("[data-pais-codigo]").forEach(elemento => {
            const codigo = elemento.dataset.paisCodigo;
            elemento.classList.toggle("pais-mapa-seleccionado", codigo === estadoPartidaMapa.paisSeleccionado);
            elemento.classList.toggle("pais-mapa-correcto", codigosCorrectos.has(codigo));
        });
    }

    function iniciarGestoMapa(evento) {
        if (!modoMapaActivo || estadoPartidaMapa.respuestaValidada) return;
        evento.preventDefault();
        mapaMundialJuego.setPointerCapture(evento.pointerId);
        punterosMapa.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });

        if (punterosMapa.size > 1) {
            const puntos = [...punterosMapa.values()];
            gestoMapa = {
                tipo: "zoom",
                distancia: Math.hypot(puntos[0].x - puntos[1].x, puntos[0].y - puntos[1].y),
                movido: true
            };
            return;
        }

        const vista = mapaVistaActual || { x: 0, y: 0, width: 960, height: 480 };
        gestoMapa = {
            tipo: "pan",
            puntero: evento.pointerId,
            inicioX: evento.clientX,
            inicioY: evento.clientY,
            vistaX: vista.x,
            vistaY: vista.y,
            movido: false,
            codigo: evento.target.closest("[data-pais-codigo]")?.dataset.paisCodigo || null
        };
    }

    function moverGestoMapa(evento) {
        if (!punterosMapa.has(evento.pointerId) || !gestoMapa) return;
        punterosMapa.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
        const rectangulo = mapaMundialJuego.getBoundingClientRect();
        if (punterosMapa.size > 1 && gestoMapa.tipo === "zoom") {
            const puntos = [...punterosMapa.values()];
            const distancia = Math.hypot(puntos[0].x - puntos[1].x, puntos[0].y - puntos[1].y);
            if (!gestoMapa.distancia || !distancia) return;
            const medioX = (puntos[0].x + puntos[1].x) / 2;
            const medioY = (puntos[0].y + puntos[1].y) / 2;
            aplicarZoomMapa(
                gestoMapa.distancia / distancia,
                (medioX - rectangulo.left) / rectangulo.width,
                (medioY - rectangulo.top) / rectangulo.height
            );
            gestoMapa.distancia = distancia;
            return;
        }

        if (gestoMapa.tipo !== "pan" || gestoMapa.puntero !== evento.pointerId) return;
        const deltaX = evento.clientX - gestoMapa.inicioX;
        const deltaY = evento.clientY - gestoMapa.inicioY;
        if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) gestoMapa.movido = true;
        if (!gestoMapa.movido || !mapaVistaActual) return;
        establecerVistaMapa(
            gestoMapa.vistaX - (deltaX / rectangulo.width) * mapaVistaActual.width,
            gestoMapa.vistaY - (deltaY / rectangulo.height) * mapaVistaActual.height,
            mapaVistaActual.height
        );
    }

    function terminarGestoMapa(evento) {
        if (!punterosMapa.has(evento.pointerId)) return;
        const gestoActual = gestoMapa;
        punterosMapa.delete(evento.pointerId);
        if (gestoActual?.tipo === "pan" && !gestoActual.movido && gestoActual.codigo) {
            seleccionarPaisMapa(gestoActual.codigo);
        }

        if (punterosMapa.size === 1) {
            const [puntero, punto] = [...punterosMapa.entries()][0];
            gestoMapa = {
                tipo: "pan",
                puntero,
                inicioX: punto.x,
                inicioY: punto.y,
                vistaX: mapaVistaActual.x,
                vistaY: mapaVistaActual.y,
                movido: true,
                codigo: null
            };
        } else {
            gestoMapa = null;
        }
    }

    function actualizarIndicadoresMapa() {
        const perfil = perfilesJugadores[jugadorActual] || perfilesJugadores[0];
        jugadorMapaJuego.replaceChildren();
        const icono = document.createElement("span");
        icono.textContent = "🌎";
        icono.setAttribute("aria-hidden", "true");
        const nombre = document.createElement("span");
        nombre.textContent = perfil.nombre;
        aplicarEstiloNombreJugador(nombre, perfil);
        const puntos = document.createElement("span");
        puntos.className = "puntos-jugador-banderas";
        const totalPuntos = estadoPartidaMapa.puntuaciones[jugadorActual] || 0;
        puntos.textContent = `⭐ ${totalPuntos} ${totalPuntos === 1 ? "punto" : "puntos"}`;
        jugadorMapaJuego.append(icono, nombre, puntos);

        indicadorRondaMapa.textContent = estadoPartidaMapa.rondasActivadas
            ? `Ronda ${estadoPartidaMapa.rondaActual} de ${estadoPartidaMapa.cantidadRondas}`
            : "";
        indicadorRondaMapa.classList.toggle("oculto", !estadoPartidaMapa.rondasActivadas);
    }

    function prepararSiguienteTurnoMapa() {
        detenerTemporizadorInicio();
        detenerTemporizador();
        if (estadoJuego.temporizadorRevelacion) {
            clearTimeout(estadoJuego.temporizadorRevelacion);
            estadoJuego.temporizadorRevelacion = null;
        }
        if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo();

        estadoJuego.cancionActual = null;
        estadoJuego.estaReproduciendo = false;
        estadoJuego.inicioReproduccionSolicitado = false;
        estadoJuego.saltoRealizado = false;
        estadoJuego.tiempoAgotado = false;
        estadoJuego.timestampCorte = 0;
        estadoJuego.timestampInicio = 0;

        if (!estadoPartidaMapa.cancionesRestantes.length) {
            estadoPartidaMapa.cancionesRestantes = [...estadoPartidaMapa.cancionesDisponibles];
        }
        const indiceAleatorio = Math.floor(Math.random() * estadoPartidaMapa.cancionesRestantes.length);
        [estadoPartidaMapa.cancionPendiente] =
            estadoPartidaMapa.cancionesRestantes.splice(indiceAleatorio, 1);
        estadoPartidaMapa.paisesCorrectos = obtenerCodigosCorrectosMapa(
            estadoPartidaMapa.cancionPendiente
        );
        estadoPartidaMapa.paisSeleccionado = null;
        estadoPartidaMapa.respuestaValidada = false;
        btnConfirmarMapa.disabled = true;
        btnConfirmarMapa.classList.add("oculto");
        resultadoMapa.classList.add("oculto");
        feedbackMapa.textContent = "";
        cancionReveladaMapa.textContent = "";

        seccionMenu.classList.add("oculto");
        seccionConfiguracion.classList.add("oculto");
        seccionConfiguracionTubester.classList.add("oculto");
        seccionConfiguracionBanderas.classList.add("oculto");
        seccionConfiguracionMapa.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionJuego.classList.remove("oculto");
        const contenedorPrincipal = document.querySelector(".contenedor-principal");
        contenedorPrincipal.classList.add("modo-mapa-activo");
        contenedorPrincipal.classList.remove("modo-banderas-activo", "revelacion-activa");
        modoMapaActivo = true;
        modoBanderasActivo = false;
        bloqueModoCiego.classList.remove("oculto");
        bloqueRevelacion.classList.add("oculto");
        interfazMapaJuego.classList.remove("oculto");
        if (!copiasPaisesMapaJuego.childElementCount && !renderizarMapaDePartida()) return;
        ajustarVistaInicialMapa();
        actualizarResaltadoPaisesMapa();
        indicadorIdCarta.classList.add("oculto");
        indicadorMarca.classList.add("oculto");
        badgeModoJuego.textContent = "🌎 Modo Mapamundi";
        badgeModoJuego.className = "badge-modo";
        estadoReproduccion.textContent = "Pulsa Iniciar para comenzar este turno.";
        actualizarIndicadoresMapa();

        const detalle = estadoPartidaMapa.rondasActivadas
            ? `Ronda ${estadoPartidaMapa.rondaActual} de ${estadoPartidaMapa.cantidadRondas}`
            : "Prepárate para ubicar el país de la siguiente canción.";
        detalleRondaBanderas.textContent = detalle;
        const perfil = perfilesJugadores[jugadorActual] || perfilesJugadores[0];
        jugadorInicioBanderas.textContent = perfil.nombre;
        aplicarEstiloNombreJugador(jugadorInicioBanderas, perfil);
        tituloInicioTurnoBanderas.setAttribute("aria-label", `Turno de ${perfil.nombre}`);
        document.querySelector(".etiqueta-inicio-banderas").textContent = "🌎 MODO MAPAMUNDI";
        modalInicioTurnoBanderas.classList.remove("oculto");
        btnComenzarTurnoBanderas.focus();
    }

    async function iniciarPartidaMapa() {
        btnIniciarMapa.disabled = true;
        await cargarCatalogoPaisesBanderas();
        actualizarDisponibilidadMapa();
        if (!Array.isArray(window.TUBESTER_MAPA_MUNDIAL) ||
            window.TUBESTER_MAPA_MUNDIAL.length === 0) {
            btnIniciarMapa.disabled = true;
            mostrarEstadoConfiguracionMapa("No se pudo cargar el mapa local. Vuelve a cargar la aplicación.", "error");
            return;
        }
        const cancionesElegibles = obtenerCancionesElegiblesMapaMundi();
        const rondasActivadas = btnRondasTubester.getAttribute("aria-pressed") === "true";
        const cantidadRondas = Number(cantidadRondasTubester.value);
        const cancionesRequeridas = cantidadRondas * Number(cantidadJugadores.value);
        if (!cancionesElegibles.length ||
            (rondasActivadas && cancionesElegibles.length < cancionesRequeridas)) {
            actualizarDisponibilidadMapa();
            return;
        }

        estadoPartidaMapa.activa = true;
        estadoPartidaMapa.rondasActivadas = rondasActivadas;
        estadoPartidaMapa.cantidadRondas = cantidadRondas;
        estadoPartidaMapa.rondaActual = 1;
        estadoPartidaMapa.cancionesDisponibles = cancionesElegibles;
        estadoPartidaMapa.cancionesRestantes = [...cancionesElegibles];
        estadoPartidaMapa.puntuaciones = Array(10).fill(0);
        iniciarTurnosPartida();
        prepararSiguienteTurnoMapa();
    }

    function validarRespuestaMapa() {
        if (!modoMapaActivo || estadoPartidaMapa.respuestaValidada) return;
        estadoPartidaMapa.respuestaValidada = true;
        const acerto = estadoPartidaMapa.paisesCorrectos.includes(
            estadoPartidaMapa.paisSeleccionado
        );
        const nombresCorrectos = estadoPartidaMapa.paisesCorrectos
            .map(codigo => etiquetasPaisMapa[codigo] || codigo)
            .join(", ");
        const perfil = perfilesJugadores[jugadorActual] || perfilesJugadores[0];
        if (acerto) {
            estadoPartidaMapa.puntuaciones[jugadorActual] += 1;
            feedbackMapa.textContent = `¡Correcto, ${perfil.nombre}! +1 punto.`;
            feedbackMapa.dataset.resultado = "correcto";
        } else {
            const prefijo = estadoPartidaMapa.paisSeleccionado
                ? "No acertaste."
                : "No seleccionaste un país.";
            feedbackMapa.textContent = `${prefijo} La respuesta era: ${nombresCorrectos}. No se restan puntos.`;
            feedbackMapa.dataset.resultado = "incorrecto";
        }

        const cancion = estadoJuego.cancionActual;
        const anio = extraerDatosFecha(cancion.lanzamiento).anio;
        cancionReveladaMapa.textContent = `${anio} · ${cancion.titulo} — ${cancion.artista}`;
        resultadoMapa.classList.remove("oculto");
        btnConfirmarMapa.classList.add("oculto");
        actualizarIndicadoresMapa();
        actualizarResaltadoPaisesMapa();
    }

    function avanzarPartidaMapa() {
        const ultimoTurno = ordenTurnosPartida.length <= 1 ||
            posicionTurnoActual === ordenTurnosPartida.length - 1;
        if (estadoPartidaMapa.rondasActivadas &&
            estadoPartidaMapa.rondaActual >= estadoPartidaMapa.cantidadRondas &&
            ultimoTurno) {
            finalizarPartida();
            return;
        }

        avanzarJugadorActual();
        if (estadoPartidaMapa.rondasActivadas && ultimoTurno) {
            estadoPartidaMapa.rondaActual += 1;
        }
        prepararSiguienteTurnoMapa();
    }

    function pausarPartidaMapa() {
        if (!estadoPartidaMapa.activa || !modalPausaMapa.classList.contains("oculto")) return;
        estadoPartidaMapa.reproduciaAlPausar = estadoJuego.estaReproduciendo;
        estadoJuego.estaReproduciendo = false;
        if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo();
        modalPausaMapa.classList.remove("oculto");
        btnContinuarMapa.focus();
    }

    function reanudarPartidaMapa() {
        modalPausaMapa.classList.add("oculto");
        if (estadoPartidaMapa.reproduciaAlPausar && ytPlayer && ytPlayer.playVideo) {
            ytPlayer.playVideo();
        }
        estadoPartidaMapa.reproduciaAlPausar = false;
        btnPausaMapa.focus();
    }

    function barajarElementos(elementos) {
        for (let indice = elementos.length - 1; indice > 0; indice -= 1) {
            const indiceAleatorio = Math.floor(Math.random() * (indice + 1));
            [elementos[indice], elementos[indiceAleatorio]] =
                [elementos[indiceAleatorio], elementos[indice]];
        }
        return elementos;
    }

    function renderizarBanderasPartida(cancion) {
        const cantidad = obtenerCantidadBanderasParaJugador();
        const paisesCorrectos = obtenerPaisesCorrectosBanderas(cancion);
        const codigosCorrectos = new Set(paisesCorrectos.map(pais => pais.codigo));
        const distractores = barajarElementos(
            paisesBanderasDisponibles.filter(pais => !codigosCorrectos.has(pais.codigo))
        );
        const opciones = barajarElementos([
            ...paisesCorrectos,
            ...distractores.slice(0, Math.max(0, cantidad - paisesCorrectos.length))
        ]);

        estadoPartidaBanderas.paisesCorrectos = paisesCorrectos;
        estadoPartidaBanderas.banderaSeleccionada = null;
        estadoPartidaBanderas.respuestaValidada = false;
        opcionesBanderasPartida.replaceChildren();
        opcionesBanderasPartida.dataset.cantidad = String(opciones.length);
        opciones.forEach((pais, indice) => {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "bandera-opcion";
            boton.setAttribute("aria-pressed", "false");
            boton.setAttribute("aria-label", `Opción ${indice + 1}`);
            boton.title = `Opción ${indice + 1}`;
            boton.dataset.codigoPais = pais.codigo;

            const imagen = document.createElement("img");
            imagen.className = "bandera-opcion-imagen";
            imagen.src = pais.archivo;
            imagen.alt = "";
            imagen.draggable = false;
            boton.appendChild(imagen);
            opcionesBanderasPartida.appendChild(boton);
        });
    }

    function renderizarBanderasRevelacion() {
        banderasRevelacionCancion.replaceChildren();
        estadoPartidaBanderas.paisesCorrectos.forEach((pais, indice) => {
            const bandera = document.createElement("img");
            bandera.className = indice === 0
                ? "bandera-revelacion-principal"
                : "bandera-revelacion-secundaria";
            bandera.src = pais.archivo;
            bandera.alt = `Bandera de ${pais.nombre}`;
            bandera.title = pais.nombre;
            banderasRevelacionCancion.appendChild(bandera);
        });
        banderasRevelacionCancion.classList.toggle(
            "oculto",
            estadoPartidaBanderas.paisesCorrectos.length === 0
        );
    }

    function actualizarIndicadoresBanderas() {
        const perfil = perfilesJugadores[jugadorActual] || perfilesJugadores[0];
        indicadorJugador.replaceChildren();
        const icono = document.createElement("span");
        icono.textContent = "🎮 ";
        icono.setAttribute("aria-hidden", "true");
        const nombre = document.createElement("span");
        nombre.textContent = perfil.nombre;
        aplicarEstiloNombreJugador(nombre, perfil);
        const puntos = document.createElement("span");
        puntos.className = "puntos-jugador-banderas";
        const totalPuntos = estadoPartidaBanderas.puntuaciones[jugadorActual] || 0;
        puntos.textContent = `⭐ ${totalPuntos} ${totalPuntos === 1 ? "punto" : "puntos"}`;
        indicadorJugador.append(icono, nombre, puntos);
        indicadorJugador.classList.remove("oculto");

        indicadorRondaBanderas.textContent = estadoPartidaBanderas.rondasActivadas
            ? `Ronda ${estadoPartidaBanderas.rondaActual} de ${estadoPartidaBanderas.cantidadRondas}`
            : "";
        indicadorRondaBanderas.classList.toggle("oculto", !estadoPartidaBanderas.rondasActivadas);
        if (estadoPartidaBanderas.rondasActivadas) {
            const ultimoTurno = ordenTurnosPartida.length <= 1 ||
                posicionTurnoActual === ordenTurnosPartida.length - 1;
            btnSiguienteCarta.textContent =
                estadoPartidaBanderas.rondaActual >= estadoPartidaBanderas.cantidadRondas && ultimoTurno
                    ? "🏁 Finalizar partida"
                    : "🃏 Siguiente turno";
        } else {
            btnSiguienteCarta.textContent = "🃏 Siguiente turno";
        }
    }

    function prepararSiguienteTurnoBanderas() {
        detenerTemporizadorInicio();
        detenerTemporizador();
        if (estadoJuego.temporizadorRevelacion) {
            clearTimeout(estadoJuego.temporizadorRevelacion);
            estadoJuego.temporizadorRevelacion = null;
        }
        if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo();

        estadoJuego.cancionActual = null;
        estadoJuego.estaReproduciendo = false;
        estadoJuego.inicioReproduccionSolicitado = false;
        estadoJuego.saltoRealizado = false;
        estadoJuego.tiempoAgotado = false;
        estadoJuego.timestampCorte = 0;
        estadoJuego.timestampInicio = 0;

        if (estadoPartidaBanderas.cancionesRestantes.length === 0) {
            estadoPartidaBanderas.cancionesRestantes = [...estadoPartidaBanderas.cancionesDisponibles];
        }
        const indiceAleatorio = Math.floor(Math.random() * estadoPartidaBanderas.cancionesRestantes.length);
        [estadoPartidaBanderas.cancionPendiente] =
            estadoPartidaBanderas.cancionesRestantes.splice(indiceAleatorio, 1);

        seccionMenu.classList.add("oculto");
        seccionConfiguracion.classList.add("oculto");
        seccionConfiguracionTubester.classList.add("oculto");
        seccionConfiguracionBanderas.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionJuego.classList.remove("oculto");
        const contenedorPrincipal = document.querySelector(".contenedor-principal");
        contenedorPrincipal.classList.add("modo-banderas-activo");
        contenedorPrincipal.classList.remove("revelacion-activa");
        bloqueModoCiego.classList.remove("oculto");
        bloqueRevelacion.classList.add("oculto");
        indicadorIdCarta.classList.add("oculto");
        indicadorMarca.classList.add("oculto");
        badgeModoJuego.textContent = "🚩 Modo Banderas";
        badgeModoJuego.className = "badge-modo";
        estadoReproduccion.textContent = "Pulsa Iniciar para comenzar este turno.";
        actualizarDificultadEnPartida();
        actualizarIndicadoresBanderas();
        try {
            renderizarBanderasPartida(estadoPartidaBanderas.cancionPendiente);
        } catch (error) {
            console.error("[TubesTer] No se pudieron preparar las opciones de banderas:", error);
            estadoReproduccion.textContent = "No se pudieron preparar las banderas de este turno. Termina la partida e inténtalo de nuevo.";
            opcionesBanderasPartida.replaceChildren();
            return;
        }
        resultadoRespuestaBanderas.textContent = "";
        resultadoRespuestaBanderas.classList.add("oculto");
        opcionesBanderasPartida.classList.remove("oculto");

        detalleRondaBanderas.textContent = estadoPartidaBanderas.rondasActivadas
            ? `Ronda ${estadoPartidaBanderas.rondaActual} de ${estadoPartidaBanderas.cantidadRondas}`
            : "Prepárate para escuchar la siguiente canción.";
        const perfil = perfilesJugadores[jugadorActual] || perfilesJugadores[0];
        jugadorInicioBanderas.textContent = perfil.nombre;
        aplicarEstiloNombreJugador(jugadorInicioBanderas, perfil);
        tituloInicioTurnoBanderas.setAttribute("aria-label", `Turno de ${perfil.nombre}`);
        modalInicioTurnoBanderas.classList.remove("oculto");
        btnComenzarTurnoBanderas.focus();
    }

    async function iniciarPartidaBanderas() {
        btnIniciarBanderas.disabled = true;
        mostrarEstadoCatalogoBanderas("Cargando catálogo de banderas…", "aviso");
        const catalogo = await cargarCatalogoPaisesBanderas();
        if (!catalogo || catalogo.length === 0) {
            actualizarDisponibilidadTubester();
            return;
        }
        actualizarDisponibilidadTubester();

        let cancionesSinPaisReconocido = 0;
        const cancionesElegibles = obtenerCancionesElegiblesTubester().filter(cancion => {
            try {
                obtenerPaisesCorrectosBanderas(cancion);
                return true;
            } catch (error) {
                cancionesSinPaisReconocido += 1;
                console.warn("[TubesTer] Se omitió una canción sin países compatibles con las banderas:", error);
                return false;
            }
        });
        const rondasActivadas = btnRondasTubester.getAttribute("aria-pressed") === "true";
        const cantidadRondas = Number(cantidadRondasTubester.value);
        const minimoCanciones = cantidadRondas * Number(cantidadJugadores.value);
        if (cancionesElegibles.length === 0 ||
            (rondasActivadas && cancionesElegibles.length < minimoCanciones)) {
            if (cancionesSinPaisReconocido > 0) {
                mostrarEstadoCatalogoBanderas(
                    `Se omitieron ${cancionesSinPaisReconocido} canciones sin países reconocidos. Ajusta los filtros; quedan ${cancionesElegibles.length} canciones válidas.`,
                    "error"
                );
            } else {
                mostrarEstadoCatalogoBanderas(
                    `No hay suficientes canciones con países válidos. Quedan ${cancionesElegibles.length}.`,
                    "error"
                );
            }
            actualizarDisponibilidadTubester();
            return;
        }

        if (cancionesSinPaisReconocido > 0) {
            mostrarEstadoCatalogoBanderas(
                `Se omitieron ${cancionesSinPaisReconocido} canciones sin países reconocidos; se jugará con ${cancionesElegibles.length}.`,
                "aviso"
            );
        } else if (window.location.protocol !== "file:") {
            mostrarEstadoCatalogoBanderas("", "exito");
        }

        modoBanderasActivo = true;
        estadoPartidaBanderas.activa = true;
        estadoPartidaBanderas.rondasActivadas = rondasActivadas;
        estadoPartidaBanderas.cantidadRondas = cantidadRondas;
        estadoPartidaBanderas.rondaActual = 1;
        estadoPartidaBanderas.cancionesDisponibles = cancionesElegibles;
        estadoPartidaBanderas.cancionesRestantes = [...cancionesElegibles];
        estadoPartidaBanderas.puntuaciones = Array(10).fill(0);
        iniciarTurnosPartida();
        prepararSiguienteTurnoBanderas();
    }

    function validarRespuestaBanderas() {
        if (!modoBanderasActivo || estadoPartidaBanderas.respuestaValidada) return;
        estadoPartidaBanderas.respuestaValidada = true;

        const acerto = estadoPartidaBanderas.paisesCorrectos.some(
            pais => pais.codigo === estadoPartidaBanderas.banderaSeleccionada
        );
        const nombresCorrectos = estadoPartidaBanderas.paisesCorrectos
            .map(pais => pais.nombre)
            .join(", ");
        const perfil = perfilesJugadores[jugadorActual] || perfilesJugadores[0];
        if (acerto) {
            estadoPartidaBanderas.puntuaciones[jugadorActual] += 1;
            resultadoRespuestaBanderas.textContent = `¡Correcto, ${perfil.nombre}! +1 punto.`;
            resultadoRespuestaBanderas.dataset.resultado = "correcto";
        } else {
            const prefijo = estadoPartidaBanderas.banderaSeleccionada
                ? "No acertaste."
                : "No seleccionaste una bandera.";
            resultadoRespuestaBanderas.textContent = `${prefijo} La respuesta era: ${nombresCorrectos}. No se restan puntos.`;
            resultadoRespuestaBanderas.dataset.resultado = "incorrecto";
        }
        resultadoRespuestaBanderas.classList.remove("oculto");

        opcionesBanderasPartida.querySelectorAll(".bandera-opcion").forEach(boton => {
            const esCorrecta = estadoPartidaBanderas.paisesCorrectos.some(
                pais => pais.codigo === boton.dataset.codigoPais
            );
            boton.disabled = true;
            boton.classList.toggle("respuesta-correcta", esCorrecta);
            boton.classList.toggle(
                "respuesta-incorrecta",
                boton.dataset.codigoPais === estadoPartidaBanderas.banderaSeleccionada && !esCorrecta
            );
        });
        actualizarIndicadoresBanderas();
    }

    function mostrarResultadosPartida(rondasActivadas, cantidadRondas, modoMapa = false) {
        const puntuaciones = modoMapa
            ? estadoPartidaMapa.puntuaciones
            : estadoPartidaBanderas.puntuaciones;
        const totalJugadores = Number(cantidadJugadores.value);
        const resultados = Array.from({ length: totalJugadores }, (_, indice) => ({
            indice,
            perfil: perfilesJugadores[indice],
            puntos: puntuaciones[indice] || 0
        })).sort((a, b) => b.puntos - a.puntos || a.indice - b.indice);

        document.getElementById("titulo-resultados-banderas").textContent = modoMapa
            ? "Resultados de Modo Mapamundi"
            : "Resultados de Modo Banderas";
        resumenResultadosBanderas.textContent = rondasActivadas
            ? `Partida de ${cantidadRondas} rondas.`
            : "Partida finalizada.";
        listaResultadosBanderas.replaceChildren();
        resultados.forEach((resultado, indice) => {
            const fila = document.createElement("li");
            const nombre = document.createElement("span");
            nombre.className = "nombre-resultado-banderas";
            nombre.textContent = resultado.perfil.nombre;
            aplicarEstiloNombreJugador(nombre, resultado.perfil);
            const puntos = document.createElement("strong");
            puntos.textContent = `${resultado.puntos} ${resultado.puntos === 1 ? "punto" : "puntos"}`;
            fila.setAttribute("aria-label", `Puesto ${indice + 1}: ${resultado.perfil.nombre}, ${puntos.textContent}`);
            fila.append(nombre, puntos);
            listaResultadosBanderas.appendChild(fila);
        });
        modalResultadosBanderas.classList.remove("oculto");
        btnCerrarResultadosBanderas.focus();
    }

    function avanzarPartidaBanderas() {
        const ultimoTurno = ordenTurnosPartida.length <= 1 ||
            posicionTurnoActual === ordenTurnosPartida.length - 1;
        if (estadoPartidaBanderas.rondasActivadas &&
            estadoPartidaBanderas.rondaActual >= estadoPartidaBanderas.cantidadRondas &&
            ultimoTurno) {
            finalizarPartida();
            return;
        }

        avanzarJugadorActual();
        if (estadoPartidaBanderas.rondasActivadas && ultimoTurno) {
            estadoPartidaBanderas.rondaActual += 1;
        }
        prepararSiguienteTurnoBanderas();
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
        barraTiempoMapaRelleno.style.width = `${porcentaje}%`;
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

        if (modoBanderasActivo) {
            validarRespuestaBanderas();
            renderizarBanderasRevelacion();
        } else if (modoMapaActivo) {
            validarRespuestaMapa();
        } else {
            banderasRevelacionCancion.classList.add("oculto");
            resultadoRespuestaBanderas.classList.add("oculto");
        }

        // Retirar cortina (video visible)
        cortinaCiega.classList.add("oculto");
        if (!modoMapaActivo) {
            document.querySelector(".contenedor-principal").classList.add("revelacion-activa");
        }
        indicadorIdCarta.classList.add("oculto");
        indicadorMarca.classList.toggle("oculto", modoBanderasActivo || modoMapaActivo);

        bloqueModoCiego.classList.add("oculto");
        bloqueRevelacion.classList.toggle("oculto", modoMapaActivo);
        resultadoMapa.classList.toggle("oculto", !modoMapaActivo);

        badgeModoJuego.textContent = modoMapaActivo
            ? "🌎 Modo Mapamundi"
            : modoBanderasActivo ? "🚩 Modo Banderas" : "🎉 Canción revelada";
        badgeModoJuego.className = modoBanderasActivo ? "badge-modo" : "badge-modo revelado";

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
        console.log(`[TubesTer HACK] canción elegida: ${cancionElegida.titulo}  |  ${cancionElegida.artista}`);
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
        if (estadoPartidaMapa.activa) {
            avanzarPartidaMapa();
            return;
        }
        if (estadoPartidaBanderas.activa) {
            avanzarPartidaBanderas();
            return;
        }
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
        const finalizarModoBanderas = estadoPartidaBanderas.activa;
        const finalizarModoMapa = estadoPartidaMapa.activa;
        const rondasBanderasActivadas = estadoPartidaBanderas.rondasActivadas;
        const cantidadRondasBanderas = estadoPartidaBanderas.cantidadRondas;
        const rondasMapaActivadas = estadoPartidaMapa.rondasActivadas;
        const cantidadRondasMapa = estadoPartidaMapa.cantidadRondas;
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
        estadoPartidaBanderas.activa = false;
        estadoPartidaBanderas.rondasActivadas = false;
        estadoPartidaBanderas.cantidadRondas = 0;
        estadoPartidaBanderas.rondaActual = 0;
        estadoPartidaBanderas.cancionesDisponibles = [];
        estadoPartidaBanderas.cancionesRestantes = [];
        estadoPartidaBanderas.cancionPendiente = null;
        estadoPartidaMapa.activa = false;
        estadoPartidaMapa.rondasActivadas = false;
        estadoPartidaMapa.cantidadRondas = 0;
        estadoPartidaMapa.rondaActual = 0;
        estadoPartidaMapa.cancionesDisponibles = [];
        estadoPartidaMapa.cancionesRestantes = [];
        estadoPartidaMapa.cancionPendiente = null;
        estadoPartidaMapa.paisesCorrectos = [];
        estadoPartidaMapa.paisSeleccionado = null;
        estadoPartidaMapa.respuestaValidada = false;
        estadoPartidaMapa.reproduciaAlPausar = false;
        modoMapaActivo = false;
        modoBanderasActivo = false;
        modalInicioTurnoBanderas.classList.add("oculto");
        modalPausaMapa.classList.add("oculto");
        opcionesBanderasPartida.classList.add("oculto");
        opcionesBanderasPartida.replaceChildren();
        indicadorRondaBanderas.classList.add("oculto");
        indicadorRondaTubester.classList.add("oculto");
        indicadorJugador.classList.add("oculto");
        interfazMapaJuego.classList.add("oculto");
        jugadorActual = 0;
        btnSiguienteCarta.textContent = "🃏 Siguiente Carta";
        seccionJuego.classList.add("oculto");
        seccionConfiguracion.classList.add("oculto");
        seccionConfiguracionTubester.classList.add("oculto");
        seccionConfiguracionBanderas.classList.add("oculto");
        seccionResultado.classList.add("oculto");
        seccionMenu.classList.remove("oculto");
        const contenedorPrincipal = document.querySelector(".contenedor-principal");
        contenedorPrincipal.classList.remove("revelacion-activa", "modo-banderas-activo", "modo-mapa-activo");
        cortinaCiega.appendChild(btnForzarPlay);
        indicadorMarca.classList.add("oculto");
        indicadorIdCarta.classList.remove("oculto");
        cortinaCiega.classList.remove("oculto");
        bloqueRevelacion.classList.add("oculto");
        bloqueModoCiego.classList.remove("oculto");
        document.querySelector(".etiqueta-inicio-banderas").textContent = "🚩 MODO BANDERAS";
        if (finalizarModoBanderas) {
            mostrarResultadosPartida(rondasBanderasActivadas, cantidadRondasBanderas);
        } else if (finalizarModoMapa) {
            mostrarResultadosPartida(rondasMapaActivadas, cantidadRondasMapa, true);
        }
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
        const partidaNoDisponible = total === 0 || (rondasActivadas && total < cancionesRequeridas);
        btnIniciarTubester.disabled = partidaNoDisponible;
        btnIniciarBanderas.disabled = partidaNoDisponible;
        actualizarDisponibilidadMapa();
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
            const nombre = etiquetasPaisMapa[pais.code] || pais.name;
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
            const nombre = etiquetasPaisMapa[pais.code] || pais.name;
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
            .sort((a, b) => (etiquetasPaisMapa[a[0]] || a[0]).localeCompare(etiquetasPaisMapa[b[0]] || b[0], "es"));
        selectorPaisMapa.replaceChildren(new Option("Selecciona un país", ""));
        opcionesPais.forEach(([codigo, cantidad]) => {
            const nombre = etiquetasPaisMapa[codigo] || paisesPorCodigo.get(codigo)?.name ||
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
        const nombre = etiquetasPaisMapa[codigo] || pais?.name || marcador?.name || codigo;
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
        seccionConfiguracionBanderas.classList.add("oculto");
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
        seccionConfiguracionMapa.classList.add("oculto");
        seccionConfiguracion.classList.remove("oculto");
    });
    btnModoBanderasTubester.addEventListener("click", () => {
        seccionConfiguracionTubester.classList.add("oculto");
        seccionConfiguracionBanderas.classList.remove("oculto");
        renderizarConfiguracionBanderas();
    });
    btnVolverConfiguracionBanderas.addEventListener("click", () => {
        seccionConfiguracionBanderas.classList.add("oculto");
        seccionConfiguracionTubester.classList.remove("oculto");
    });
    btnModoMapaMundiTubester.addEventListener("click", async () => {
        seccionConfiguracionTubester.classList.add("oculto");
        seccionConfiguracionMapa.classList.remove("oculto");
        renderizarConfiguracionMapa();
        if (!paisesBanderasDisponibles) {
            btnIniciarMapa.disabled = true;
            mostrarEstadoConfiguracionMapa("Cargando regiones del mapa…", "aviso");
            await cargarCatalogoPaisesBanderas();
            renderizarConfiguracionMapa();
        }
    });
    btnVolverConfiguracionMapa.addEventListener("click", () => {
        seccionConfiguracionMapa.classList.add("oculto");
        seccionConfiguracionTubester.classList.remove("oculto");
    });
    opcionesContinentesMapa.addEventListener("change", evento => {
        const casillaTodoElMundo = evento.target.closest("input[data-todo-el-mundo]");
        if (casillaTodoElMundo) {
            jugarTodoElMundo = casillaTodoElMundo.checked;
            if (jugarTodoElMundo) continentesMapa.clear();
        } else {
            const casillaContinente = evento.target.closest("input[data-continente-mapa]");
            if (!casillaContinente) return;
            jugarTodoElMundo = false;
            if (casillaContinente.checked) continentesMapa.add(casillaContinente.value);
            else continentesMapa.delete(casillaContinente.value);
            if (!continentesMapa.size) jugarTodoElMundo = true;
        }
        renderizarConfiguracionMapa();
    });
    btnIniciarMapa.addEventListener("click", iniciarPartidaMapa);
    document.querySelectorAll('input[name="tipo-dificultad-banderas"]').forEach(opcion => {
        opcion.addEventListener("change", renderizarConfiguracionBanderas);
    });
    opcionesDificultadCompartidaBanderas.addEventListener("change", evento => {
        const radio = evento.target.closest('input[name="dificultad-bandera-compartida"]');
        if (radio) dificultadCompartidaBandera = radio.value;
    });
    dificultadIndividualBanderas.addEventListener("change", evento => {
        const radio = evento.target.closest('input[type="radio"][data-jugador-indice]');
        if (radio) dificultadesBanderasJugadores[Number(radio.dataset.jugadorIndice)] = radio.value;
    });
    opcionesBanderasPartida.addEventListener("click", evento => {
        const boton = evento.target.closest(".bandera-opcion");
        if (!boton || boton.disabled || !estadoPartidaBanderas.activa ||
            estadoPartidaBanderas.respuestaValidada) return;
        estadoPartidaBanderas.banderaSeleccionada = boton.dataset.codigoPais;
        opcionesBanderasPartida.querySelectorAll(".bandera-opcion").forEach(opcion => {
            const seleccionada = opcion === boton;
            opcion.classList.toggle("seleccionada", seleccionada);
            opcion.setAttribute("aria-pressed", String(seleccionada));
        });
    });
    btnIniciarBanderas.addEventListener("click", iniciarPartidaBanderas);
    btnCerrarResultadosBanderas.addEventListener("click", () => {
        modalResultadosBanderas.classList.add("oculto");
        document.getElementById("titulo-resultados-banderas").textContent = "Resultados de Modo Banderas";
        btnNuevaPartida.focus();
    });
    btnPausaMapa.addEventListener("click", pausarPartidaMapa);
    btnContinuarMapa.addEventListener("click", reanudarPartidaMapa);
    btnTerminarMapa.addEventListener("click", finalizarPartida);
    btnZoomMapaMas.addEventListener("click", () => aplicarZoomMapa(0.8));
    btnZoomMapaMenos.addEventListener("click", () => aplicarZoomMapa(1.25));
    btnConfirmarMapa.addEventListener("click", revelarCarta);
    btnSiguienteMapa.addEventListener("click", siguienteCarta);
    mapaMundialJuego.addEventListener("pointerdown", iniciarGestoMapa);
    mapaMundialJuego.addEventListener("pointermove", moverGestoMapa);
    mapaMundialJuego.addEventListener("pointerup", terminarGestoMapa);
    mapaMundialJuego.addEventListener("pointercancel", terminarGestoMapa);
    mapaMundialJuego.addEventListener("keydown", evento => {
        if (evento.key !== "Enter" && evento.key !== " ") return;
        const pais = evento.target.closest("[data-pais-codigo]");
        if (!pais) return;
        evento.preventDefault();
        seleccionarPaisMapa(pais.dataset.paisCodigo);
    });
    window.addEventListener("resize", () => {
        if (modoMapaActivo && mapaVistaActual) {
            establecerVistaMapa(mapaVistaActual.x, mapaVistaActual.y, mapaVistaActual.height);
        }
    });
    btnComenzarTurnoBanderas.addEventListener("click", () => {
        if (estadoPartidaMapa.activa) {
            const cancion = estadoPartidaMapa.cancionPendiente;
            if (!cancion) {
                console.error("[TubesTer] No hay una canción preparada para Modo Mapamundi.");
                mostrarEstadoConfiguracionMapa("No se pudo preparar la canción. Termina la partida e inténtalo de nuevo.", "error");
                modalInicioTurnoBanderas.classList.add("oculto");
                return;
            }
            modalInicioTurnoBanderas.classList.add("oculto");
            const idCarta = Array.isArray(cancion.ids) ? cancion.ids[0] : "";
            iniciarModoCiego(cancion, idCarta);
            return;
        }
        const cancion = estadoPartidaBanderas.cancionPendiente;
        if (!estadoPartidaBanderas.activa || !cancion) {
            console.error("[TubesTer] No hay una canción preparada para iniciar el turno de Banderas.");
            estadoReproduccion.textContent = "No se pudo preparar la canción. Termina la partida e inténtalo de nuevo.";
            modalInicioTurnoBanderas.classList.add("oculto");
            return;
        }
        modalInicioTurnoBanderas.classList.add("oculto");
        const idCarta = Array.isArray(cancion.ids) ? cancion.ids[0] : "";
        iniciarModoCiego(cancion, idCarta);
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
    btnElegirOtraCancion.addEventListener("click", elegirOtraCancionMismoTurno);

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
