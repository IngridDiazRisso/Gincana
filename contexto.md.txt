# 🎄 Contexto del proyecto: La Gran Gincana de Navidad

## 1. Objetivo general

**Nombre:** La Gran Gincana de Navidad

**Tecnologías:** HTML, CSS y JavaScript.

**Objetivo:** Crear una aplicación web navideña para organizar una gincana familiar con diferentes juegos, música, participantes, puntuaciones y clasificación final.

### Público
- Entre 6 y 10 participantes aproximadamente.
- Todos adultos, de entre 18 y 50 años.
- Modalidad individual o por equipos.
- Interfaz sencilla, intuitiva y adaptable a móviles.
- Posibilidad de reutilizar la aplicación en futuras celebraciones.

### Publicación
- Publicada en GitHub Pages: https://ingriddiazrisso.github.io/Gincana/
- Pendiente: comprobar en la URL publicada el bingo con YouTube y los cartones por enlace (ver sección 7.5).
- La página debe abrirse desde una dirección web (https:// o localhost), no desde un archivo local. Abierta desde un archivo local, YouTube rechaza el reproductor y la lista no carga.

### Organización
- Duración orientativa: 60-75 minutos.
- Entre 4 y 5 pruebas.
- Alternar actividades físicas, musicales y mentales.
- Acumular puntos para determinar un ganador individual o por equipos.

---

## 2. Secciones de la aplicación

### 2.1. Inicio

Pantalla principal con:
- Título de la gincana.
- Presentación de los juegos.
- Acceso a participantes.
- Acceso al bingo musical.
- Acceso a la clasificación.
- Reglas sugeridas de puntuación.
- Aviso de que el bingo necesita conexión a internet.

### 2.2. Participantes

Funcionalidades implementadas:
- Introducir nombres de participantes.
- Seleccionar competición individual o por equipos.
- Máximo de 10 nombres.
- Guardar participantes.
- Mantener sus puntuaciones.

En modo equipos se introduce el nombre de cada equipo. La asignación de miembros a cada equipo todavía no se gestiona desde la aplicación.

Pendiente:
- Mejorar la gestión de equipos y sus integrantes.

---

## 3. Juegos y puntuaciones

### 🥤 Juego 1: Manos al vaso

Dos participantes se colocan frente a frente con un vaso de plástico entre ambos.

Una tercera persona va diciendo partes del cuerpo aleatoriamente.

Ejemplos:
- Cabeza.
- Hombros.
- Rodillas.
- Orejas.
- Cintura.
- Nariz.

Ambos participantes deben tocarse la parte indicada con las dos manos.

Cuando se dice "¡VASO!", gana quien lo coge primero.

**Puntuación:**
- Ganar un enfrentamiento: +1 punto.
- Coger el vaso antes de tiempo: punto para el rival.

**Implementado:**
- Generador de órdenes aleatorias.
- Aparición aleatoria de la orden "VASO".
- Botón para reiniciar la secuencia.

El resultado se registra manualmente en la clasificación.

Duración propuesta: 10-12 minutos.

---

### 🎶 Juego 2: Bingo musical

Combina el bingo tradicional con el reconocimiento de canciones.

Cada participante recibe un cartón diferente que contiene títulos de canciones y artistas.

Se reproducen fragmentos musicales con el título oculto y los participantes marcan las canciones que reconocen.

**Puntuación acordada:**
- Adivinar correctamente una canción: +1 punto.
- Continuar correctamente una canción: +1 punto.
- Conseguir una línea: +1 punto.
- Conseguir bingo completo: +2 puntos.

Se propuso limitar los puntos extra por adivinar canciones a tres por participante para mantener el equilibrio.

Las pruebas de adivinar canciones pueden realizarse en rondas especiales para no interrumpir continuamente el bingo.

Las puntuaciones del bingo se registran manualmente en la clasificación.

#### Origen de las canciones: listas de YouTube

La canción siempre sale de una lista de YouTube. Ya no existe la biblioteca interna de 100 canciones ni la carga de archivos de audio locales. Tampoco hay botón de búsqueda en Spotify.

**Selector de lista (implementado):**
- Desplegable con tres opciones:
  - **Lista 1**, elegida por defecto.
  - **Lista 2.**
  - **Otra lista (pegar enlace)**, que muestra un campo para pegar el enlace de otra lista de YouTube y un botón «Cargar lista».
- Los identificadores de las dos listas incluidas están en la constante `PRESETS` del código (es lo que va tras `list=` en el enlace):
  - Lista 1: `PLFShQuA1ysJA`
  - Lista 2: `PLPP1QoTSqyuw`
- Para cambiar los nombres «Lista 1» y «Lista 2» o sus identificadores hay que editar `PRESETS`.
- Estos dos identificadores son más cortos de lo habitual en listas de YouTube (suelen tener unos 34 caracteres). No se ha comprobado que carguen. Si no cargan, hay que copiar el enlace completo desde YouTube.
- Al abrir la pestaña Bingo, la lista elegida se lee automáticamente si no estaba guardada.
- «Volver a leer la lista» la recarga desde cero y pide confirmación, porque se pierden los títulos corregidos a mano.
- Se admiten listas públicas o «no listadas». Las listas «Mix» automáticas de YouTube (identificador que empieza por `RD`) no funcionan y se rechazan.
- Se leen hasta unas 200 canciones.

**Importación (implementado):**
- Los identificadores de los vídeos se obtienen con el reproductor incrustado de YouTube (YouTube IFrame API).
- El título y el canal de cada vídeo se leen con el servicio oEmbed de YouTube.
- Los títulos se limpian automáticamente y se convierten al formato «Artista - Título». Se quitan marcas como «Official Video», «Lyrics», «HD» o «Remastered» y se usa el nombre del canal si el título no trae artista.
- Se muestra una lista editable: se puede corregir cada título y desmarcar las canciones que no se quieran usar.
- Los vídeos que YouTube no permite incrustar quedan desactivados con la etiqueta «No incrustable».
- La lista, con los cambios hechos a mano, se guarda en el navegador para cada lista de YouTube, así que cambiar de lista no pierde las correcciones.
- Se muestra cuántas canciones están disponibles. Hacen falta al menos 16.

#### Generación de partidas

Funcionamiento implementado:
- Selección aleatoria de hasta 40 canciones por partida, tomadas de la lista elegida (de todas, si la lista tiene menos de 40).
- Generación de cartones de 4 × 4.
- Cada cartón contiene 16 canciones.
- Todos los cartones se generan a partir de las canciones seleccionadas.
- Cada cartón muestra título y artista.
- Se pueden generar entre 1 y 20 cartones.
- Se pide confirmación antes de sustituir una partida existente.
- Posibilidad de imprimir los cartones.
- Con menos de 25 canciones disponibles, los cartones se parecerán mucho entre sí. Se muestra un aviso.

La selección de 40 canciones permite que el bingo no se alargue excesivamente dentro de la gincana.

**Importante:** hay que generar la partida antes de empezar y no volver a generar otra después. Los cartones impresos o enviados dejarían de coincidir con las canciones.

#### Cartones digitales

Hay dos formas de compartir los cartones, ambas sin servidor:

**1. Cartones por enlace (implementado):**
- Al generar la partida aparece la sección «Cartones por enlace».
- Un enlace por cartón, cada uno con botones para copiar, compartir (si el dispositivo lo admite) y abrir.
- Un enlace con todos los cartones, para que cada persona elija el suyo.
- El cartón va codificado dentro del propio enlace, en la parte `#cartones=...`. No se descarga nada.
- Los datos se comprimen cuando el navegador lo permite.
- Al abrir un enlace, la misma página se muestra como pantalla de cartón, sin menús ni juegos.
- Si el enlace es de un solo cartón, no aparece el selector de cartón.
- Casillas interactivas que se marcan al tocarlas. Hay un botón para limpiar las marcas.
- Las marcas se guardan en el navegador de cada dispositivo, con la clave `bingoNavidad-` seguida del identificador de la partida.
- Si la página se abre desde un archivo local, se muestra un aviso: los enlaces solo funcionarían en ese dispositivo.
- Si se genera una partida nueva, los enlaces ya enviados dejan de coincidir con la partida.

**2. Archivo HTML descargable (implementado, se conserva como alternativa):**
- Genera un archivo independiente, `cartones_bingo_navidad.html`, que se puede compartir y funciona sin conexión.
- Permite elegir el número de cartón y marcar las casillas.
- Guarda las marcas localmente.

**No implementado:**
- Asignación automática de un cartón a cada participante.
- Detección automática de líneas o bingos.
- Sincronización de las marcas entre dispositivos.
- Enlaces cortos. Requerirían un servidor.
- Códigos QR.

#### Mesa del DJ

Funcionalidades implementadas:
- Orden aleatorio de canciones, fijado al generar la partida.
- Botón «Siguiente canción»: pasa a la canción siguiente y reproduce su fragmento de inmediato.
- El título empieza oculto. La pantalla muestra «¿Qué canción es?» y el número de canción.
- El título se revela con el botón «Revelar título» o automáticamente al terminar una cuenta atrás visible.
- Tiempo de la cuenta atrás configurable: 30 s, 45 s, 1 min (por defecto), 1 min 30 s o «Nunca (solo con el botón)».
- Contador de canciones (posición / total).
- Historial de canciones ya reveladas. La canción en curso no aparece hasta que se revela.
- Duración del fragmento: 10, 15 (por defecto), 20 o 30 segundos.
- Punto de inicio del fragmento: «Estribillo aprox.» (por defecto, hacia el 35 % de la canción, es solo una estimación), «Punto aleatorio» o «El principio».
- Botones «Repetir fragmento», «Otro punto» (repite desde un punto aleatorio) y «Parar».
- El vídeo de YouTube está tapado por defecto. Un botón lo muestra o lo tapa.
- Cuando la lista se acaba, avisa de que se han reproducido todas las canciones.

La persona encargada de la música utiliza esta sección.

Se decidió que Ingrid también quiere participar y sorprenderse con las canciones. Por eso otra persona gestiona la música, y el título oculto ayuda a que el resto no vea la respuesta.

#### Reproducción musical

El audio se reproduce desde el reproductor incrustado de YouTube (YouTube IFrame API):
- Es un reproductor pequeño (200 × 200 px), sin controles visibles.
- Arranca en silencio, salta al punto elegido y activa el sonido. Después se detiene tras la duración elegida.
- Si el navegador bloquea el primer arranque, hay que pulsar «Repetir fragmento».
- Muestra mensajes de error si el vídeo no se puede reproducir:
  - Vídeo no incrustable: se puede pasar a otra canción con «Siguiente canción».
  - Vídeo no disponible.
  - Página abierta desde un archivo local.
- La aplicación no incluye archivos musicales ni descarga música.

**Limitaciones:**
- Necesita conexión a internet. Ya no se puede jugar sin conexión.
- Algunos vídeos (por ejemplo, de ciertos sellos discográficos) no permiten incrustarse.
- El punto del «estribillo» es aproximado.
- En móviles, el navegador puede bloquear el primer arranque del sonido.

Estado: la versión V3, con una lista de prueba, fue probada por Ingrid y funcionó bien. La versión V4 (selector de listas, título oculto con cuenta atrás y cartones por enlace) se comprobó solo en sintaxis y en la codificación de los enlaces, y está pendiente de probar con YouTube.

---

### 🔤 Juego 3: Palabras contrarreloj

La aplicación genera aleatoriamente:
- Una temática.
- Una letra.

Ejemplo:

Temática: Cosas que dan miedo.
Letra: M.

Respuestas posibles:
- Monstruos.
- Momias.
- Maldiciones.
- Murciélagos.

#### Reglas

- Los participantes responden por turnos.
- Cada palabra debe comenzar por la letra indicada.
- La respuesta debe tener relación con la temática.
- No se pueden repetir palabras.
- Cada participante dispone inicialmente de 8 segundos.
- Quien no responde a tiempo pierde 1 punto.

Se propusieron aproximadamente cinco rondas.

#### Funcionalidades implementadas

- Generador aleatorio de temáticas.
- Generador aleatorio de letras.
- Botón para generar nueva ronda.
- Botón para cambiar la letra.
- Temporizador configurable.
- Opciones de 5, 8, 10 y 15 segundos.
- Aviso cuando termina el tiempo.

La aplicación no valida automáticamente las respuestas.

El resultado se registra manualmente en la clasificación.

Duración propuesta: 10-12 minutos.

---

### 🎁 Juego 4: El regalo imposible

Materiales:
- Regalo pequeño.
- Varias capas de papel de regalo.
- Guantes gruesos.
- Dado.

#### Reglas

1. Los participantes se colocan alrededor de una mesa.
2. Lanzan el dado por turnos.
3. Cuando alguien obtiene un 6, se pone los guantes.
4. Intenta desenvolver el regalo.
5. Los demás continúan lanzando el dado.
6. Cuando otra persona obtiene un 6, le quita el turno.
7. Gana quien consigue abrir la última capa.

**Puntuación:**
- Abrir el regalo: +3 puntos.

#### Implementado

- Dado digital aleatorio.

El resultado se registra manualmente.

Duración propuesta: 10 minutos.

---

### 🏆 Juego 5: La gran final

Juego opcional de preguntas familiares.

Ejemplos:
- ¿Quién tarda más en prepararse?
- ¿Quién se perdería utilizando GPS?
- ¿Quién se dormiría viendo una película?
- ¿Quién canta más fuerte sin saber la letra?
- ¿Quién sería el peor ayudante de Papá Noel?

#### Reglas

Todos escriben el nombre de un familiar.

Se comparan las respuestas.

**Puntuación:**
- Coincidir con la respuesta más votada: +1 punto.

#### Implementado

- Generador de preguntas aleatorias.

Pendiente:
- Introducción de respuestas desde la aplicación.
- Recuento automático de votos.

Es una prueba opcional, dependiendo del ambiente y del tiempo disponible.

---

## 4. Clasificación y puntuaciones

### Funcionalidades implementadas

- Mostrar participantes.
- Ordenar la clasificación por puntuación.
- Sumar 1 punto.
- Restar 1 punto.
- Sumar 3 puntos.
- Reiniciar puntuaciones.
- Copiar resultados.
- Guardar resultados automáticamente.

Actualmente los puntos se añaden manualmente.

Pendiente:
- Registrar automáticamente los resultados de determinadas pruebas.
- Mostrar desglose de puntos por juego.
- Crear una pantalla especial para anunciar al ganador.
- Añadir una animación navideña de celebración.

---

## 5. Almacenamiento de datos

Actualmente se utiliza localStorage.

### Datos almacenados

En la aplicación principal, con la clave `gincanaNavidad2026_v1`:
- Modalidad individual o por equipos.
- Nombres de participantes.
- Puntuaciones.
- Partida del bingo: identificador, lista de origen, canciones seleccionadas (con su vídeo de YouTube, título y artista), orden de las canciones y combinaciones de cada cartón.
- Posición actual de la mesa del DJ y si el título de la canción actual está revelado.
- Listas de YouTube leídas, guardadas por identificador de lista, con el título editado y si cada canción está activada o no incrustable.
- Lista elegida en el selector.
- Enlace y lista de la opción «Otra lista».

En los cartones por enlace y en el archivo descargable, las marcas de cada dispositivo se guardan con una clave propia: `bingoNavidad-` seguida del identificador de la partida.

### Limitaciones

- Los datos se guardan localmente en el navegador.
- No existe una base de datos.
- No existe sincronización automática entre dispositivos.
- No existe un sistema de usuarios.
- Los dispositivos no comparten automáticamente las puntuaciones ni las marcas de los cartones.
- Las listas de YouTube leídas se guardan solo en el navegador donde se leyeron.

### Enlaces compartidos

Los cartones se comparten mediante enlaces web, y su contenido va dentro del propio enlace (sección 3, Cartones digitales). No hay servidor ni base de datos. También se puede compartir el archivo HTML descargable.

Pendiente:
- Asignar automáticamente un cartón a cada participante.
- Sincronizar las marcas entre los dispositivos.
- Validar automáticamente líneas y bingos desde una pantalla central.

No se ha elegido todavía una solución técnica para la sincronización.

---

## 6. Estado técnico actual

La aplicación se ha desarrollado utilizando:

- HTML.
- CSS.
- JavaScript.
- localStorage.
- YouTube IFrame API y oEmbed de YouTube (cargados desde internet) para el bingo musical.

No utiliza:
- React.
- Frameworks frontend.
- Backend.
- Base de datos.

### Archivos creados durante la conversación

Primera aplicación independiente:

gincana_navidad_palabras.html

Primera versión completa:

gincana_navidad_2026.html

Segunda versión, con reproductor de archivos de audio locales (esa función ya no existe):

gincana_navidad_2026_v2.html

Tercera versión, con listas de YouTube y fragmentos de audio:

Gincana Navideña V3.html

Versión más reciente (V4):

Gincana Navideña V4.html

La versión más reciente contiene:
- Pantalla inicial.
- Participantes.
- Manos al vaso.
- Bingo musical con listas de YouTube (dos incluidas y una opcional pegando un enlace).
- Mesa del DJ con título oculto, cuenta atrás y reproductor de fragmentos.
- Cartones imprimibles, por enlace y descargables.
- Palabras contrarreloj.
- Juegos finales.
- Clasificación.

### Arquitectura actual

Toda la aplicación está incluida en un único archivo HTML.

Este archivo contiene:
- Estructura HTML.
- Estilos dentro de una etiqueta style.
- JavaScript dentro de una etiqueta script.

### Objetivo técnico inmediato

Separar el proyecto en tres archivos:

index.html
styles.css
app.js

Responsabilidades:

**index.html**
- Estructura de la aplicación.
- Secciones.
- Elementos de interfaz.

**styles.css**
- Colores.
- Tipografías.
- Distribución.
- Diseño responsive.
- Estilos de impresión.
- Animaciones futuras.

**app.js**
- Navegación.
- Participantes.
- Juegos.
- Temporizadores.
- Bingo musical.
- Generación de cartones.
- Reproductor.
- Clasificación.
- localStorage.

### Requisito importante

La separación debe conservar las funcionalidades existentes.

No se deben eliminar juegos, controles ni comportamientos durante la refactorización.

La separación todavía está pendiente.

---

## 7. Mejoras pendientes

### 7.1. Rediseño visual

Objetivo solicitado: mejorar el aspecto de la aplicación.

Pendiente de definir:
- Diseño final de la portada.
- Paleta definitiva de colores.
- Tipografías.
- Distribución visual de las secciones.
- Animaciones.
- Diseño del ganador.
- Estilo definitivo de los cartones.

El diseño debe continuar siendo navideño, agradable y adaptable a móviles.

### 7.2. Bingo musical y YouTube

Implementado y descrito en la sección 3 (selector de dos listas más una lista propia, importación, formato «Artista - Título», integración con los cartones y reproducción de fragmentos).

Pendiente:
- Comprobar que las dos listas incluidas cargan con sus identificadores actuales (ver sección 3). La versión V4 no se ha probado con YouTube.
- Revisar la limpieza automática de títulos con las canciones reales de las listas y corregir los casos que queden mal.
- Valorar qué hacer con los vídeos «No incrustables» (por ejemplo, sustituirlos en la lista por otra versión).
- Mejorar la estimación del punto del estribillo, que hoy es aproximada (hacia el 35 % del vídeo).
- Probar que el sonido arranca en los móviles que se vayan a usar.

### 7.3. Cartones digitales

Implementado: enlaces por cartón y enlace con todos los cartones (sección 3).

Pendiente:
- Mejorar la presentación móvil.
- Facilitar que cada participante tenga su propio cartón (hoy se reparte enlace por enlace, sin asignación automática).
- Detectar líneas automáticamente.
- Detectar bingo automáticamente.
- Evitar que se asignen accidentalmente cartones repetidos.
- Estudiar códigos QR para repartir los enlaces.
- Probar los cartones por enlace en distintos móviles.

### 7.4. Sistema de puntuaciones

Pendiente:
- Mejor integración entre juegos y clasificación.
- Desglose por prueba.
- Mejor gestión de equipos.
- Pantalla final del campeón.

### 7.5. Publicación

La aplicación ya está publicada en GitHub Pages (https://ingriddiazrisso.github.io/Gincana/).

Pendiente:
- Organizar los archivos del proyecto.
- Verificar la navegación en la URL publicada.
- Probar en la URL publicada la lectura de las listas de YouTube y la reproducción de los fragmentos.
- Probar los cartones por enlace en diferentes móviles desde la URL publicada.
- Comprobar las funciones de almacenamiento.

---

## 8. Forma de trabajar con Ingrid

### Idioma

Explicar los cambios en español claro y accesible.

### Explicaciones técnicas

- Explicar qué se modifica.
- Explicar por qué se modifica.
- Relacionar los cambios con el funcionamiento del proyecto.
- Evitar introducir complejidad innecesaria.
- Utilizar ejemplos concretos cuando sea necesario.

### Cambios en el código

Regla solicitada:

**No modificar secciones que Ingrid no haya pedido modificar.**

Antes de introducir cambios importantes:
- Tener en cuenta el código existente.
- Conservar las funcionalidades actuales.
- Evitar refactorizaciones innecesarias.
- Distinguir claramente entre errores, mejoras y cambios opcionales.

### Forma de avanzar

Trabajar paso a paso.

Priorizar:
1. Separar correctamente HTML, CSS y JavaScript.
2. Comprobar que todo continúa funcionando.
3. Realizar los cambios visuales solicitados.
4. Mejorar la integración del bingo con YouTube.
5. Ajustar los cartones digitales.
6. Publicar y comprobar la aplicación.

Este orden es una propuesta de trabajo basada en las prioridades expresadas, no un calendario definitivo.

### Preferencias

Ingrid quiere comprender las decisiones técnicas y participar en el desarrollo.

La ayuda debe permitir avanzar sin tener que rehacer constantemente el proyecto.

Se debe dar prioridad a disponer de una aplicación funcional y fácil de utilizar durante la celebración.

---

## 9. Decisiones principales

### Definido

- Proyecto web navideño familiar.
- Entre 6 y 10 adultos.
- Modalidad individual y por equipos.
- HTML, CSS y JavaScript.
- Juegos con sistema de puntuación.
- Clasificación general.
- Bingo con canciones aleatorias tomadas de una lista de YouTube.
- Dos listas de YouTube incluidas y opción de pegar otra.
- Se eliminó la biblioteca interna de canciones y la carga de archivos de audio locales.
- Cartones de 4 × 4, con 16 canciones cada uno.
- Fragmentos con título oculto, que se revela con un botón o con una cuenta atrás.
- Participación desde móviles mediante cartones por enlace, con el archivo descargable como alternativa.
- Publicación en GitHub Pages, ya realizada.
- Almacenamiento mediante localStorage.
- Evitar una solución excesivamente compleja.
- Mantener la posibilidad de que Ingrid participe en el bingo sin conocer el orden de las canciones.

### Pendiente

- Separación definitiva en archivos.
- Rediseño visual.
- Comprobar en la URL publicada el funcionamiento de las listas de YouTube y de los cartones por enlace.
- Asignación automática de un cartón a cada participante.
- Sincronización entre dispositivos.
- Detección automática de líneas y bingos.
- Automatización de puntuaciones.
- Diseño final de la pantalla del ganador.

---

## 10. Próximo paso

**Objetivo inmediato: separar la aplicación actual en:**

- index.html
- styles.css
- app.js

La separación debe realizarse conservando las funciones existentes.

Después se continuará con las mejoras del bingo musical y el rediseño visual, sin modificar innecesariamente las demás secciones.

**Principio fundamental:**

Mantener una aplicación estable, comprensible y funcional, introduciendo las mejoras de manera progresiva.