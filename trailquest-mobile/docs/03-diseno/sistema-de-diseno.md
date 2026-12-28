# Sistema de diseño

**Estado: aprobado** en H0-05. En código desde H1-06: los valores de este documento están en [`src/theme`](../../src/theme), y ningún componente escribe colores propios.

| Qué | Dónde |
|---|---|
| Color | [`colors.ts`](../../src/theme/colors.ts) |
| Tipografía | [`typography.ts`](../../src/theme/typography.ts) |
| Espacio, forma y tacto | [`layout.ts`](../../src/theme/layout.ts) |
| Tema claro, oscuro o del sistema | [`theme-provider.tsx`](../../src/theme/theme-provider.tsx) |

## Identidad

El rombo es la baliza que marca un sendero: es el logotipo y también el marcador de cada checkpoint. El naranja marca el recorrido y la acción principal; no se usa como adorno.

## Color

| Token | Uso | Claro | Oscuro |
|---|---|---|---|
| `ground` | Fondo de pantalla | `#FFFFFF` | `#0C1F1A` |
| `surface` | Tarjetas y avisos | `#EEF3F0` | `#17322B` |
| `line` | Bordes y separadores | `#C9D5CF` | `#335249` |
| `ink` | Texto principal | `#10302A` | `#EDF5F1` |
| `muted` | Texto secundario | `#4C645D` | `#A9BFB7` |
| `primary` | Botón principal | `#10302A` | `#EDF5F1` |
| `onPrimary` | Texto sobre `primary` | `#FFFFFF` | `#0C1F1A` |
| `accent` | Recorrido, sección activa y acción de iniciar | `#C93A14` | `#FF8A66` |
| `onAccent` | Texto sobre `accent` | `#FFFFFF` | `#2B0C02` |
| `good` | Buena señal, correcto | `#1B7A4B` | `#6FD3A0` |
| `weak` | Señal débil, atención | `#8A5A00` | `#F2C063` |
| `lost` | Sin señal, error, acción destructiva | `#B3261E` | `#FF9E95` |
| `info` | Sincronización y validación | `#1F5FA8` | `#93C2F5` |

- El texto alcanza 4.5:1 sobre `ground` y `surface`, en ambos temas. Lo exige [`colors.test.ts`](../../src/theme/colors.test.ts).
- El recorrido alcanza 3:1 sobre los colores del mapa, en ambos temas. Queda pendiente hasta que exista el estilo del mapa (H2-08).
- Ningún estado se distingue solo por color: la señal usa barras y texto; un checkpoint cumplido va relleno y uno pendiente, vacío; el tramo con mala señal va punteado.

## Tipografía

| Estilo | Fuente | Tamaño | Uso |
|---|---|---|---|
| `metricHero` | Barlow Condensed 700 | 100 a 116 | Distancia durante la carrera |
| `metric` | Barlow Condensed 600 | 34 | Tiempo, ritmo, velocidad |
| `title` | Barlow 700 | 31 | Título de pantalla |
| `heading` | Barlow 700 | 20 a 25 | Secciones |
| `body` | Barlow 400 | 16 a 17 | Texto |
| `label` | Barlow 500 | 14 a 15 | Etiquetas |
| `button` | Barlow 600 | 18 | Botones |

Las cifras son tabulares: no se mueven al cambiar. Los tamaños crecen con la preferencia del sistema; `metricHero` se ajusta al ancho disponible.

Donde la tabla da un rango, el código usa un valor: `heading` 22, `body` 16, `label` 14 y `metricHero` 116, que puede encoger hasta 100. Las fuentes van dentro de la app: las incrusta el plugin `expo-font` de `app.json`.

## Espacio, forma y tacto

- Escala de 4: 4, 8, 12, 16, 20, 24, 32, 48. Margen lateral de 20.
- Radios: 12 en avisos, 14 en botones, 22 en paneles.
- Área táctil mínima de 48; 64 en los controles de la carrera.
- Sin sombras: las capas se separan por color y borde.

## Icono y pantalla de carga

Un rombo relleno, centrado. En el icono, `accent` del tema oscuro sobre `ink` del claro. En la pantalla de carga, `accent` sobre `ground`, según el tema del sistema. Las imágenes se generan desde los tokens con `node scripts/brand-assets.mjs`; no se editan a mano.

## Idioma y formatos

La app habla español o inglés según el orden de idiomas del teléfono; con cualquier otro, inglés. Las unidades siguen al sistema: millas en Estados Unidos y Reino Unido, kilómetros en el resto. Ver [ADR-014](../decisiones/ADR-014-i18n-without-library.md).

| Dato | Ejemplo en `es-ES` | Ejemplo en `en-US` | Sin dato |
|---|---|---|---|
| Distancia | `5,24 km` | `3.26 mi` | `–` |
| Ritmo | `5:30 /km` | `8:51 /mi` | `–:––` |
| Tiempo | `1:02:05` | `1:02:05` | `–` |
| Fecha | `28 dic 2026` | `Dec 28, 2026` | `–` |

## Reglas de las pantallas

- **Carrera en curso:** la distancia es lo más grande. La señal y la conexión están siempre visibles, arriba. Con señal débil, el ritmo actual se muestra vacío en lugar de inventar un valor.
- **Sincronización:** «Guardada en este teléfono» y «Sincronizada» nunca se confunden.
- **Validación:** la app dice «detectado» hasta que el servidor confirma.
- **Recuperación:** continuar es la opción principal; descartar es la única en color de error y pide confirmación.
- **Textos:** frases cortas, en segunda persona, sin culpar a quien usa la app.

## Atomic design

| Nivel | Ejemplos | Puede usar |
|---|---|---|
| Átomos | `Text`, `Button`, `Icon`, `CheckpointMark`, `SignalBars` | Tokens |
| Moléculas | `Metric`, `StatusChip`, `Notice`, `RouteRow` | Átomos |
| Organismos | `MetricsPanel`, `RunControls`, `SplitsChart` | Moléculas y átomos |
| Plantillas | `MapSheetLayout`, `FormLayout` | Todo lo anterior, sin datos |

Lo que conoce una función concreta vive en `src/features/<función>/ui`, no aquí.
