# 🎵 TubesTer v1.2.1

> **Nota importante:** Este proyecto es una versión pensada para utilizarse como plataforma de música basada en YouTube, **sin ánimo de lucro**, con el objetivo principal de ayudar y servir de alternativa a aquellas personas que no dispongan de Spotify.

¡Un juego web interactivo y ligero para descubrir canciones y ordenarlas cronológicamente, con reproducción de videos de YouTube!

## 🚀 Descripción del Proyecto y cambios de esta versión
**TubesTer** es una aplicación web diseñada para jugar con amigos, adivinar canciones, ordenar temas musicales cronológicamente y disfrutar de la música de forma lúdica directamente desde el navegador. Al estar desarrollada como una **PWA (Progressive Web App)**, ofrece un rendimiento fluido y una experiencia excelente.

Al iniciar una partida clásica puedes elegir entre fragmentos de **15, 30 o 60 segundos**, o escuchar la canción completa en modo **Chill**. También puedes elegir si la canción comienza inmediatamente, tras una cuenta regresiva o al pulsar un botón. Al terminar el fragmento, la canción se revela después de una breve pausa y vuelve a reproducirse desde el inicio.

La configuración permite compartir una sola dificultad o elegir una dificultad individual para cada jugador. En el modo individual, los turnos rotan entre los jugadores y cada uno escucha la duración que seleccionó.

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

## Cambios de la versión 1.2.1
- Se agregó un paquete de 202 canciones colombianas.
- `version` ahora es un array para asociar varias ediciones o etiquetas a una canción.
- Los filtros de versiones de la lista y de Partida Tubester aceptan todas las etiquetas asociadas a cada canción.
- **Buscar duplicados** muestra registros con el mismo artista y título según los filtros actuales, sin distinguir tildes, mayúsculas o puntuación.
- La configuración de partida permite elegir dificultad **Compartida** o **Individual**. En Individual se configuran de 2 a 10 jugadores, cada uno con su duración, y los turnos avanzan cíclicamente durante la partida.
- Se eliminó el botón **Copiar plantilla sin tarjeta (NT)**. El registro y la exportación se realizan con canciones asociadas a un QR escaneado.
- La herramienta ahora se llama **Registrar Nuevas Canciones** y el selector permite elegir la edición asociada al registro.
- El selector indica **Versión / Edición de la carta o canción** e incluye **NT Rock Colombiano**, cuyo valor interno es `nt-rock en español`.
- Después de escanear un QR, se habilitan campos separados para artista y canción. **Copiar en portapapeles** y **Descargar .txt** generan `version|<versión>`, una línea `ID|artista|canción` por entrada, una línea en blanco y el total de canciones agregadas.
- Ambos campos de canción son obligatorios para agregar el registro; se habilitan al escanear y se limpian al cancelar o agregar.
- El esquema del catálogo incluye `pais`, un array con el país de origen del solista o de la agrupación; en colaboraciones se consideran los artistas acreditados, con prioridad al primero y según la mayoría.
- **Explorar catálogo** muestra estadísticas según los filtros activos: canciones, artistas diferentes y países. Incluye barras por década, seleccionables para filtrar, y un panel plegable con décadas desde antes de 1920 hasta después de 2026, cerrado por defecto. Al seleccionar una canción se abre un reproductor integrado que inicia desde el comienzo y permite probar los enlaces alternativos disponibles. El botón `?` junto al total de países abre un mapamundi local que resalta los países presentes en los resultados y muestra su conteo al seleccionarlos.
- El mapa utiliza fronteras simplificadas de Natural Earth a escala 1:110m, distribuidas como datos locales de dominio público para funcionar sin un servicio externo ([fuente](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/)). Barbados y las Islas Vírgenes Británicas se indican con marcadores porque sus territorios son demasiado pequeños para apreciarse en esta escala.
- Para probar el reproductor integrado, abre la aplicación desde `localhost` o HTTPS; YouTube puede bloquear la reproducción al abrir la página directamente como `file://` porque no recibe un encabezado `Referer`.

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
