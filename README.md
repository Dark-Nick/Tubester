# 🎵 TubesTer v1.3.0

> **Nota importante:** Este proyecto es una versión pensada para utilizarse como plataforma de música basada en YouTube, **sin ánimo de lucro**, con el objetivo principal de ayudar y servir de alternativa a aquellas personas que no dispongan de Spotify.

¡Un juego web interactivo y ligero para descubrir canciones y ordenarlas cronológicamente, con reproducción de videos de YouTube!

## 🚀 Descripción del Proyecto y cambios de esta versión
**TubesTer** es una aplicación web diseñada para jugar con amigos, adivinar canciones, ordenar temas musicales cronológicamente y disfrutar de la música de forma lúdica directamente desde el navegador. Al estar desarrollada como una **PWA (Progressive Web App)**, ofrece un rendimiento fluido y una experiencia excelente.

Al iniciar una partida clásica puedes elegir entre fragmentos de **15, 30 o 60 segundos**, o escuchar la canción completa en modo **Chill**. También puedes elegir si la canción comienza inmediatamente, tras una cuenta regresiva o al pulsar un botón. Al terminar el fragmento, la canción se revela después de una breve pausa y vuelve a reproducirse desde el inicio.

La configuración permite seleccionar de 1 a 10 jugadores, editar sus nombres y personalizar el color fijo o degradado de cada uno. Los perfiles se guardan en el navegador. En partidas con varios jugadores se puede elegir quién empieza y jugar en orden secuencial o aleatorio, sin repetir jugador hasta completar la ronda. La dificultad puede ser compartida o individual, con una duración propia para cada jugador.

El visualizador de audio es una animación decorativa; no analiza directamente el sonido del reproductor de YouTube.

La pantalla de canción revelada prioriza el botón **Siguiente Carta** para facilitar rondas continuas en móviles; los controles de reproducción compactos incluyen etiquetas accesibles y ayuda emergente en escritorio.

El catálogo usa `ids` para asociar varias cartas físicas a una canción y `youtube_urls` para guardar enlaces de reproducción en orden de respaldo. Si un video falla, el reproductor prueba el siguiente enlace disponible. Ejemplo:

```json
{
  "ids": ["HIT_001", "EDICION_001"],
  "version": ["original"],
  "titulo": "Nombre de la canción",
  "artista": "Nombre del artista",
  "pais": ["País de origen del artista"],
  "genero": "Rock",
  "youtube_urls": [
    "https://www.youtube.com/watch?v=VIDEO_PRINCIPAL",
    "https://www.youtube.com/watch?v=VIDEO_RESPALDO"
  ]
}
```

El campo `version` es un array de etiquetas y `pais` es un array de países asociados al artista: para un solista se usa su país de origen y para una agrupación, el país de origen del grupo. En colaboraciones, se consideran los artistas indicados en el crédito, priorizando al primero y tomando en cuenta la mayoría de los participantes.

Las canciones con el mismo artista y título se pueden revisar desde **Buscar duplicados** en el catálogo, respetando los filtros seleccionados.

## 🛠️ Tecnologías Utilizadas
* **JavaScript (~60%):** Lógica del juego, manejo de eventos y control de reproducción[cite: 1].
* **CSS (~24.1%):** Estilos personalizados, diseño responsivo y atractiva interfaz de usuario[cite: 1].
* **HTML (~15.9%):** Estructura base de la aplicación[cite: 1].
* **PWA:** Configuración mediante Service Worker (`sw.js`) y `manifest.json`[cite: 1].

## Cambios de la versión 1.3.0
- La configuración Tubester ofrece los accesos **Modo Clásico**, **Modo Banderas** y **Modo Mapa Mundi**.
- Se añadió la pantalla de configuración de **Modo Banderas**, con dificultad compartida o individual. Las opciones Normal, Conocedor, Experto y Caos corresponden a 4, 6, 10 y 15 banderas, respectivamente; Normal queda seleccionado por defecto. Las dificultades se eligen con opciones visibles, y el modo individual muestra una matriz de botones de radio por jugador. Las elecciones se conservan al cambiar de pantalla.
- **Modo Banderas** carga el catálogo ISO desde `country.json` y usa las imágenes SVG locales de `flags/4x3/`. Cada turno mezcla las banderas correctas de la canción con distractores hasta completar la dificultad elegida; no muestra sus nombres antes de responder. Se acepta cualquiera de los países asociados a una canción. La respuesta se valida al revelar o al agotarse el tiempo: cada acierto suma un punto al jugador del turno, sin penalización por error; el marcador acompaña al jugador y los resultados se ordenan al terminar la partida. En `file://` se usa como alternativa el conjunto de países del catálogo musical; por HTTP(S), el Service Worker precarga las banderas ISO para uso sin conexión.
- **Modo Mapa Mundi** permite filtrar el catálogo por una o varias regiones: África, Asia, Europa, Oceanía, América como grupo (Norte, Centro y Sur), cada subregión americana por separado y Caribe. «Todo el mundo» está seleccionado por defecto; si una canción incluye varios países, basta con que uno pertenezca a las regiones elegidas. Durante el turno se muestra el mapa interactivo a pantalla completa, con zoom mediante botones o gestos táctiles y desplazamiento horizontal circular. Las islas pequeñas del Caribe y Oceanía se representan con marcadores visibles y seleccionables cuando su contorno no se distingue a esta escala. Se selecciona un país con un toque; el botón de confirmar aparece entonces y valida la respuesta. Los aciertos suman un punto y los errores no restan. La pausa detiene la partida y el audio, y los resultados aparecen al terminar. El mapa usa geometría local en `mapa-mundial.js` y países/datos ISO de `country.json`.

## 📁 Estructura del Repositorio
* `index.html` - Página principal de la interfaz[cite: 1].
* `app.js` - Lógica principal de funcionamiento y juego[cite: 1].
* `canciones.js` & `canciones.json` - Base de datos y catálogo de pistas musicales[cite: 1].
* `country.json` & `flags/4x3/` - Catálogo de países y banderas SVG locales para Modo Banderas.
* `style.css` - Estilos visuales del proyecto[cite: 1].
* `mapa-mundial.js` - Geometría local del mapamundi basada en datos públicos de Natural Earth.
* `sw.js` - Service Worker para la gestión offline de la PWA[cite: 1].
* `manifest.json` - Manifiesto de la aplicación web progresiva[cite: 1].
* `icono.svg` - Identidad visual / icono del proyecto[cite: 1].

## 📱 Cómo Jugar e Instalar la PWA
Para disfrutar de la mejor experiencia y asegurar que la base de datos cargue perfectamente, accede directamente a la plataforma en línea:

👉 **Enlace web:** [https://dark-nick.github.io/Tubester/] *(Recuerda activar GitHub Pages en la configuración de tu repositorio si aún no está activo).*

### ¿Cómo instalarla en tu celular como una aplicación?
1. Entra al enlace de la app desde el navegador de tu smartphone (**Chrome** en Android o **Safari** en iOS).
2. Despliega el menú del navegador (los tres puntos en la esquina superior derecha en Android, o el botón de compartir en iOS).
3. Selecciona la opción **"Agregar a la pantalla principal"** o **"Instalar aplicación"**.
4. ¡Listo! Se creará un acceso directo con el icono oficial del juego en tu pantalla de inicio para que lo uses como una aplicación nativa.

---
Desarrollado con inteligencIA, ingenierIA, conocimiento y pasión por [Dark-Nick](https://github.com/Dark-Nick)[cite: 1].
