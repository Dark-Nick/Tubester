# 🎵 TubesTer v1.2.2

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

## Cambios de la versión 1.2.2
- Se agregó la selección de **1 a 10 jugadores**, con un jugador seleccionado por defecto. Con un solo jugador, las opciones de duración se comportan como dificultad compartida.
- Se pueden editar los nombres de los jugadores y elegir un color fijo o un degradado de dos colores, incluso al configurar una partida con un solo jugador. El botón **Colores aleatorios** elige uno o dos colores según el estilo seleccionado.
- Los perfiles de los diez jugadores se guardan localmente en ese navegador/dispositivo y se conservan aunque se reduzca temporalmente la cantidad de jugadores. Si se borran los datos del sitio o del navegador, también se borran estos perfiles.
- Para partidas con varios jugadores, se puede elegir el jugador inicial desde una lista o sortearlo, y seleccionar orden **Secuencial** o **Aleatorio**. La ayuda explica el orden seleccionado: en el orden secuencial se continúa desde el jugador inicial y se vuelve al primero al completar la ronda; en el aleatorio no se repiten jugadores hasta que todos hayan tenido su turno.
- El botón para sortear al jugador inicial queda resaltado después del sorteo y se desactiva al elegir un jugador manualmente.
- La configuración de Partida Tubester incluye un filtro plegable por décadas, desde antes de 1920 hasta después de 2026, además de canciones sin fecha. **Todas las décadas** está seleccionada por defecto y Limpiar décadas restaura esa opción. Al seleccionar décadas específicas, cada una muestra un porcentaje independiente (0–100%, por defecto 100%), con redondeo hacia arriba y su propio botón para volver a sortear.
- En Partida Tubester, las versiones se identifican como **Versión de catálogo de canciones**; seleccionar una versión o un género lo agrega al instante. Al seleccionar **Todas las versiones** o **Todos los géneros**, se restablece el filtro correspondiente. El filtro por décadas aparece entre esos dos filtros.
- Cada versión seleccionada en Partida Tubester tiene un porcentaje independiente de canciones (0–100%, por defecto 100%) con una barra en degradado rojo, amarillo y verde. Se aplica después de los filtros de género y las muestras por década, redondeando hacia arriba; el botón de sorteo confirma cuando genera un nuevo pack.
- Si no se activan rondas, el contador recomienda 15 canciones por jugador: rojo si no se alcanza, amarillo al alcanzar el mínimo, transición gradual hacia verde entre dos y tres veces el mínimo y verde desde tres veces el mínimo. Si se activan rondas, exige una canción por jugador en cada ronda (jugadores × rondas); el número se muestra rojo si no alcanza ese total, verde si lo alcanza, y se bloquea el inicio mientras falten canciones. El indicador de ronda avanza cuando todos los jugadores completan su turno.
- La selección de jugadores, los perfiles y el orden de turnos se aplican tanto a la partida clásica como a **Partida Tubester**. En dificultad Individual, cada jugador conserva la selección de duración propia.

## 📁 Estructura del Repositorio
* `index.html` - Página principal de la interfaz[cite: 1].
* `app.js` - Lógica principal de funcionamiento y juego[cite: 1].
* `canciones.js` & `canciones.json` - Base de datos y catálogo de pistas musicales[cite: 1].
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
