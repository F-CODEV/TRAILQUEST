# ADR-014: Textos y formatos sin librería de i18n

**Estado:** aceptado

## Contexto

La app habla español e inglés. Una clave ausente en un idioma no debe compilar. Cada pantalla usa los textos, así que cambiar de mecanismo más adelante obliga a tocarlas todas.

## Alternativas

- **i18next con react-i18next:** plurales, interpolación y carga de archivos. Las claves son cadenas; tiparlas exige declaraciones aparte, y la falta de una traducción no la detecta el compilador sin más herramientas.
- **Lingui o FormatJS:** mensajes ICU y extracción automática, a cambio de un paso de compilación.
- **Objetos de TypeScript, uno por idioma.**

## Decisión

La tercera. `es.ts` define el tipo `Messages` y `en.ts` debe cumplirlo. `expo-localization` da el idioma y las unidades del teléfono. Los números y las fechas usan `Intl`; los símbolos de unidad (`km`, `mi`) se escriben a mano porque son iguales en los dos idiomas.

## Consecuencias

- El compilador detecta la clave que falta y la que sobra, y el editor completa los textos. No hay dependencia ni generación de código.
- Un texto con datos es una función (`(name: string) => string`), y los plurales se resuelven en ella.
- Con un tercer idioma de reglas plurales complejas, o con traductores externos que trabajen con archivos, convendrá una librería y otro ADR.
