MI CUADERNO DE CROCHÉ — VERSIÓN EXPERIMENTAL 18.2
===================================================

Esta versión parte de la versión experimental 18.1. Mantiene la aplicación y
mejora las instrucciones de análisis para que Gemini reconstruya los patrones
como una lista de una línea por vuelta/fila, detecte saltos de numeración y
señale o infiera con marca explícita la información que falta.

ANÁLISIS CON GEMINI
-------------------
El Worker utiliza el modelo gemini-2.5-flash mediante la API oficial de Gemini.
Google ofrece una modalidad gratuita para determinados modelos y dentro de
límites de uso. La disponibilidad, límites y condiciones pueden variar según
país, cuenta y modelo. Consulta:
https://ai.google.dev/gemini-api/docs/pricing

IMPORTANTE SOBRE PRIVACIDAD:
En el nivel gratuito, Google puede utilizar el contenido enviado para mejorar
sus productos según sus condiciones. No envíes patrones privados ni datos
personales si no estás de acuerdo con esas condiciones.

CONFIGURACIÓN DEL SERVICIO (CLOUDFLARE WORKERS)
-----------------------------------------------
1. Entra en https://aistudio.google.com/ y crea una API key.
2. Guarda la clave en un lugar seguro. No la pegues en la aplicación ni en
   GitHub.
3. En Cloudflare, crea un Worker nuevo.
4. Copia TODO el contenido de cloudflare-worker.js en el editor del Worker.
5. En Settings > Variables and Secrets, añade:
      Nombre: GEMINI_API_KEY
      Tipo:   Secret
      Valor:  tu clave de Google AI Studio
6. Pulsa Deploy.
7. Copia la URL HTTPS que Cloudflare asigna al Worker, por ejemplo:
      https://nombre-del-worker.tucuenta.workers.dev
8. En Mi cuaderno de croché > Escanear patrón con IA, pega esa URL en
   "Servicio de IA (URL del Worker)".

No introduzcas la clave Gemini en el campo URL. Ese campo es únicamente la
dirección pública del Worker.

LÍMITES Y COSTES
----------------
La API de Gemini dispone de un nivel gratuito para modelos seleccionados,
con límites de solicitudes y uso. La modalidad gratuita no es ilimitada y
Google puede modificar sus condiciones. Para evitar cargos, no actives un
plan de pago ni la facturación de la API. Si se agota la cuota gratuita,
espera a que se restablezca o revisa los límites en Google AI Studio.

Cloudflare Workers también tiene un plan gratuito sujeto a límites. Esta
aplicación no necesita que introduzcas una tarjeta para utilizar un Worker
dentro de la cuota gratuita disponible.

FUNCIONAMIENTO
--------------
- Acepta fotografías y PDFs (la aplicación convierte hasta 8 páginas PDF
  en imágenes antes de enviarlas).
- Analiza patrones circulares, en espiral y rectangulares de ida y vuelta.
- Devuelve instrucciones editables, tipo de patrón, confianza y dudas.
- Requiere revisión humana antes de tejer: una IA puede confundir símbolos,
  repeticiones, cierres o conteos.

NOTAS TÉCNICAS
-------------
- La clave GEMINI_API_KEY solo se guarda como Secret en Cloudflare.
- El Worker no incorpora claves en la aplicación.
- CORS queda abierto para facilitar la configuración inicial. Para uso
  público conviene restringirlo al dominio de tu aplicación.
- La versión 17 original se conserva dentro de original_sin_modificar.
- Esta versión no modifica automáticamente el proyecto ni el contador:
  las instrucciones se presentan para revisión en el cuadro de texto.


MEJORA 18.2 — LECTURA VUELTA POR VUELTA
---------------------------------------
El Worker ahora instruye a Gemini para:
- Inspeccionar el texto, la leyenda y el diagrama conjuntamente.
- Devolver una línea independiente por cada vuelta o fila.
- Mantener numeración continua sin ocultar saltos.
- Detectar vueltas/filas ausentes, símbolos dudosos y datos ilegibles.
- Completar solo lo que pueda deducirse con evidencia; marcarlo [INFERIDO].
- Escribir [FALTA INFORMACIÓN] cuando no sea posible reconstruirlo.
- Incluir la leyenda de símbolos, tipo de tejido y sentido de lectura.
- Añadir totales únicamente cuando puedan verificarse.

Para instalar esta mejora, sustituye el código del Worker por el archivo
cloudflare-worker.js de esta versión y pulsa Deploy. No es necesario cambiar
la clave GEMINI_API_KEY ni la URL del Worker en la aplicación.


CORRECCIÓN 18.2.1
-----------------
Esta corrección conserva todas las mejoras de lectura de patrones de la 18.2
y fija el modelo Gemini en gemini-3.5-flash-lite, para evitar que al sustituir
el Worker se restaure accidentalmente gemini-2.5-flash.


CAMBIO VISUAL — FONDO MÁS CLARO
-------------------------------
Partiendo de la versión experimental 18.2.1, únicamente se han aclarado
los dos fondos principales de la aplicación con tonos marrones:
- Fondo exterior: #211b19
- Fondo principal de la aplicación: #302521

No se han modificado tipografías, controles, botones, tarjetas, símbolos,
funciones ni el código del Worker de Gemini.


AJUSTE VISUAL 18.2.3 — FONDO BEIGE
----------------------------------
Se aclaran únicamente los dos fondos principales:
- Fondo exterior: beige cálido #c8b596
- Fondo principal de la aplicación: beige claro #d8c7ad

Se conservan paneles, botones, textos, tarjetas, símbolos, funcionalidades,
Worker y configuración de Gemini sin cambios.


MEJORA VISUAL 18.2.4 — ICONOS DE CROCHÉ
---------------------------------------
- Se elimina el subtítulo "Tu pequeño taller de tejido" y se aumenta el título.
- En "Vueltas hechas" aparece el icono circular a la izquierda y los datos a su derecha.
- En "Puntos tejidos" aparece el icono de cadeneta y ganchillo a la izquierda.
- El contador manual utiliza la ilustración de contador; las zonas + y - son botones
  transparentes superpuestos y conservan los manejadores JavaScript originales.
- El icono de "Escanear patrón con IA" se sustituye por la ilustración de escaneo.
- Se han generado PNG con transparencia a partir de los cuatro archivos de referencia.


CORRECCIONES 18.2.5
-------------------
- Icono del escáner ampliado para que se aprecie completo.
- Líneas exteriores de las esquinas del escáner recoloreadas en blanco para
  mejorar el contraste con el botón verde.
- Contenido de las tarjetas de vueltas hechas, puntos tejidos y progreso
  centrado; se mantiene la posición del icono a la izquierda en las dos primeras.
- Texto y número de puntos iniciales y totales centrados.
- Ilustración del contador ampliada y desplazada hacia la izquierda para no
  invadir el recuadro de contador manual.
- Corregida la superposición de estilos de los botones transparentes del
  contador. Las zonas táctiles + y - se colocan sobre los botones dibujados.
- Se conservan los manejadores JavaScript existentes que incrementan y
  decrementan state.counter y actualizan la interfaz.


MEJORA VISUAL 18.2.6 — CONTADOR, ESCÁNER Y COLOR DE HILO
--------------------------------------------------------
- El dibujo del contador ahora sustituye el recuadro del contador manual.
- El número actual/total se superpone sobre la pantalla del dibujo.
- Los botones invisibles + y - se sitúan sobre las teclas ilustradas y conservan
  los eventos de incremento/decremento.
- El dibujo de escaneo se sustituye por la nueva imagen aportada.
- Las tres columnas de operación, cantidad y color usan la misma altura.
- El selector de color del hilo adopta el color elegido y ajusta el contraste
  del texto para que siga siendo legible.
