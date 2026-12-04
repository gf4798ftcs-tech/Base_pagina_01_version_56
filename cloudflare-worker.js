// Cloudflare Worker — Gemini API (modalidad gratuita cuando esté disponible).
// Configura GEMINI_API_KEY como Secret en Cloudflare Workers.
const MODEL = "gemini-3.5-flash-lite";
const MAX_IMAGES = 8;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

function json(data, status=200, cors={}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors }
  });
}

function dataUrlToPart(url) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(url || "");
  if (!match) throw new Error("Una de las páginas del PDF no tiene un formato de imagen válido.");
  return { inline_data: { mime_type: match[1], data: match[2] } };
}

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Utiliza POST para enviar el patrón." }, 405, cors);
    try {
      if (!env.GEMINI_API_KEY) {
        return json({ error: "Falta configurar GEMINI_API_KEY como Secret en Cloudflare." }, 500, cors);
      }

      const form = await request.formData();
      const file = form.get("pattern");
      const mode = String(form.get("mode") || "auto");
      if (!file) return json({ error: "Falta el archivo del patrón." }, 400, cors);

      let parts = [];
      if (file.type === "application/json") {
        const payload = JSON.parse(await file.text());
        const pages = (payload.pages || []).slice(0, MAX_IMAGES);
        if (!pages.length) throw new Error("No se encontraron páginas en el PDF.");
        parts = pages.map(dataUrlToPart);
      } else if (file.type.startsWith("image/")) {
        if (file.size > MAX_IMAGE_BYTES) throw new Error("La imagen supera el límite de 12 MB. Reduce su tamaño e inténtalo de nuevo.");
        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = "";
        for (let i = 0; i < bytes.length; i += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        parts = [{ inline_data: { mime_type: file.type, data: btoa(binary) } }];
      } else {
        return json({ error: "Formato no compatible. Selecciona una imagen o un PDF." }, 400, cors);
      }

      const modeText = {
        auto: "Detecta automáticamente si el tejido es circular, en espiral o rectangular de ida y vuelta.",
        circular: "El usuario indica que el patrón es circular o en espiral. Comprueba cuál de los dos y explica el sentido.",
        rectangular: "El usuario indica que el patrón es rectangular, con filas de ida y vuelta."
      }[mode] || "Detecta automáticamente el tipo de tejido.";

      const prompt = `Actúa como una especialista experta en lectura técnica de diagramas de crochet, amigurumi y patrones gráficos.
Analiza TODAS las imágenes/páginas adjuntas con atención. ${modeText}

OBJETIVO PRINCIPAL
Convertir el patrón en una leyenda de trabajo vuelta por vuelta o fila por fila, lista para seguir mientras se teje. La salida debe ser clara, breve, ordenada y separada: UNA instrucción por línea. No redactes un resumen en forma de párrafo.

PROCESO OBLIGATORIO DE LECTURA
1. Examina primero todo el material: título, instrucciones escritas, leyenda de símbolos, diagrama, números, flechas, uniones y notas. No te limites al texto que acompaña al dibujo.
2. Reconoce cada símbolo del diagrama y relaciona su forma con la leyenda del propio patrón. Si no existe leyenda, utiliza convenciones habituales solo cuando la forma sea inequívoca; marca las equivalencias dudosas.
3. Determina el punto de inicio y sigue el recorrido real del tejido. Identifica si es circular, en espiral o rectangular de ida y vuelta; el sentido de lectura; los cambios de sentido; las cadenas de subida; cierres; puntos deslizados; uniones y espacios.
4. Reconstruye la secuencia completa de vueltas/filas. Lee los números impresos y comprueba que la numeración sea continua. No confundas números de vueltas con cantidades de puntos, símbolos, llamadas o anotaciones.
5. Compara las instrucciones escritas con el diagrama. Cuando una fuente permita aclarar otra, úsala y explica brevemente la reconciliación. Si se contradicen y no se puede resolver con evidencia visual, deja la duda señalada.
6. Interpreta las repeticiones (corchetes, paréntesis, asteriscos, grupos de símbolos) y sus cantidades. Expresa cada vuelta de forma utilizable, conservando la estructura y el orden.
7. Comprueba los conteos: calcula el total de puntos de cada vuelta/fila únicamente cuando los símbolos y la construcción permitan hacerlo con seguridad. Distingue puntos, cadenas, espacios y puntos de subida cuando corresponda.
8. Detecta información que falta: números de vuelta ausentes, secuencias interrumpidas, símbolos sin identificar, cantidades ilegibles, cierres o uniones no especificados, y partes del diagrama cortadas o borrosas. Enumera exactamente qué falta.
9. Intenta completar una laguna SOLO si puede deducirse de forma fiable del diagrama, la leyenda, la simetría o las instrucciones contiguas. Toda reconstrucción inferida debe llevar la marca [INFERIDO] y explicarse en reviewItems. Nunca inventes una vuelta para rellenar un hueco solo porque la numeración salte.
10. Si no se puede reconstruir una instrucción, conserva su número y escribe: "Vuelta/Fila N. [FALTA INFORMACIÓN: especificar qué no se puede leer]". No renumeres las instrucciones posteriores para ocultar el hueco.
11. Si el material termina, está cortado o salta por ejemplo de la vuelta 10 a la 19, indica expresamente qué vueltas faltan o si no puede saberse si es un salto intencionado. No supongas que la última vuelta visible es la siguiente a la anterior.
12. No inventes símbolos, cantidades, repeticiones ni pasos. No conviertas una interpretación dudosa en una instrucción definitiva.

FORMATO OBLIGATORIO DE "instructions"
- Empieza con el nombre del patrón si puede leerse.
- Añade "Tipo de tejido: ..." y "Sentido de lectura: ..." si se puede determinar.
- Añade "Leyenda de símbolos:" con las equivalencias detectadas.
- Después, escribe UNA línea independiente para CADA vuelta/fila. La aplicación pondrá el número en MAYÚSCULAS y negrita, así que escribe el encabezado como "Vuelta 1." (no añadas viñetas ni formato Markdown).
- Para patrones rectangulares utiliza "Fila 1.", "Fila 2.", etc.
- REGLA IMPRESCINDIBLE: en el texto de cada vuelta, escribe siempre primero la cantidad y el nombre COMPLETO del punto o acción, y después su abreviatura entre paréntesis. Nunca dejes abreviaturas solas en la explicación desarrollada. Ejemplos: "6 puntos bajos (pb)", "6 aumentos (aum)", "3 cadenetas (cad)", "14 puntos altos (pa)", "1 punto deslizado (pe)".
- Cuando describas una repetición combinada, escribe primero la secuencia con los nombres completos y después, entre paréntesis, la notación abreviada compacta. Ejemplo OBLIGATORIO: "1 punto bajo + 1 aumento (1 pb + 1 aum) repetido 6 veces". Otro ejemplo: "2 puntos bajos + 1 aumento (2 pb + 1 aum) repetido 6 veces". No escribas "(1 pb, aum) repetido 6 veces" sin desarrollar antes los nombres completos.
- Si mencionas un punto como destino, también escribe su nombre completo y abreviatura: "2 puntos altos (pa) en cada punto alto (pa)".
- Mantén las abreviaturas españolas coherentes en todo el patrón (pb, cad, mpa, pa, pad, aum, dism, pe, etc.). Si el patrón define otras abreviaturas, respétalas y explícalas en la leyenda.
- Añade el total al FINAL de cada línea cuando pueda calcularse y verificarse con seguridad, con este formato exacto: " — total: 6 puntos". Ejemplo: "Vuelta 1. 6 puntos bajos (pb) en anillo mágico — total: 6 puntos". No omitas el total si los datos permiten calcularlo; no inventes un total si no puede verificarse.
- Ejemplos de formato final correcto:
  Vuelta 1. 6 puntos bajos (pb) en anillo mágico — total: 6 puntos
  Vuelta 2. 6 aumentos (aum) — total: 12 puntos
  Vuelta 3. 1 punto bajo + 1 aumento (1 pb + 1 aum) repetido 6 veces — total: 18 puntos
  Vuelta 4. 2 puntos bajos + 1 aumento (2 pb + 1 aum) repetido 6 veces — total: 24 puntos
- Una vuelta/fila por línea. No unas varias vueltas en un párrafo ni uses viñetas para las instrucciones.
- Si una vuelta contiene varias acciones, mantenlas en la misma línea separadas por comas.
- Después de las instrucciones, añade "Información que falta o debe comprobarse:" y enumera los huecos, contradicciones o lecturas dudosas. Si no falta nada, indícalo.
- No añadas vueltas inventadas para que la numeración parezca completa.
Devuelve únicamente JSON válido con estas propiedades:
{
 "instructions": "Texto con título, tipo, leyenda y una instrucción por línea para cada vuelta/fila.",
 "patternType": "circular | espiral | rectangular | indeterminado",
 "confidence": "alta | media | baja",
 "reviewItems": ["dudas, lagunas detectadas y cualquier reconstrucción marcada como INFERIDO"]
}

CRITERIO DE CONFIANZA
- alta: símbolos, recorrido y secuencia son legibles y coherentes.
- media: la mayor parte es legible, pero hay alguna inferencia o dato por comprobar.
- baja: faltan partes esenciales, hay contradicciones importantes o el diagrama no permite reconstruir las vueltas.

Prioriza la fidelidad al patrón original sobre completar una lista aparentemente perfecta. Una instrucción incompleta, claramente señalada, es mejor que una instrucción inventada.`;

      const contents = [{ role: "user", parts: [{ text: prompt }, ...parts] }];
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 6000,
            responseMimeType: "application/json"
          }
        })
      });

      const result = await response.json();
      if (!response.ok) {
        const message = result.error?.message || `Gemini respondió con HTTP ${response.status}.`;
        return json({ error: message }, response.status, cors);
      }

      const output = (result.candidates?.[0]?.content?.parts || [])
        .map(part => part.text || "")
        .join("\n").trim();
      if (!output) throw new Error("Gemini no ha devuelto instrucciones. Puede que se haya alcanzado el límite gratuito o que el patrón no se haya podido interpretar.");

      let parsed;
      try {
        parsed = JSON.parse(output.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
      } catch {
        parsed = { instructions: output, confidence: "baja", reviewItems: ["La respuesta no llegó en formato JSON; revisa manualmente la transcripción."] };
      }
      if (!parsed.instructions) throw new Error("Gemini no ha devuelto la propiedad de instrucciones.");
      return json(parsed, 200, cors);
    } catch (error) {
      return json({ error: error.message || "Error interno del servicio de análisis." }, 500, cors);
    }
  }
};
