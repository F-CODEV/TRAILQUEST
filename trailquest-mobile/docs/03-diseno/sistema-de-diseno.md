# Sistema de diseño

**Estado: aprobado** en H0-05. En código desde H1-06: los valores de este documento están en [`src/theme`](../../src/theme), y ningún componente escribe colores propios.

| Qué | Dónde |
|---|---|
| Color | [`colors.ts`](../../src/theme/colors.ts) |
| Tipografía | [`typography.ts`](../../src/theme/typography.ts) |
| Espacio, forma y tacto | [`layout.ts`](../../src/theme/layout.ts) |
| Átomos y moléculas | [`components`](../../src/components), ver [Catálogo](#catálogo) |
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
| Átomos | `Text`, `Button`, `TextField`, `Icon`, `Badge` | Tokens y los átomos básicos (`Text`, `Icon`, `Spinner`) |
| Moléculas | `FormField`, `MetricTile`, `ListItem`, `Notice` | Átomos |
| Organismos | `MetricsPanel`, `RunControls`, `SplitsChart` | Moléculas y átomos |
| Plantillas | `MapSheetLayout`, `FormLayout` | Todo lo anterior, sin datos |

Los átomos básicos son la excepción dentro de un mismo nivel: un botón o una insignia se escriben con ellos. Lo que comparten varias piezas y no es un componente, como el tipo `Action` o `useAnnouncement`, vive en la raíz de `src/components`.

Lo que conoce una función concreta vive en `src/features/<función>/ui`, no aquí.

## Catálogo

Para verlo todo en un teléfono: en una development build, «Abrir el catálogo» en la pantalla de bienvenida, o el enlace `trailquest://catalog`. Ahí se cambia el tema. La ruta está protegida y **no existe en una build publicada** ([`_layout.tsx`](../../src/app/_layout.tsx)). Una pieza nueva se añade también al [catálogo](../../src/features/catalog/presentation/catalog-screen.tsx).

### Átomos

| Pieza | Para qué | Estados y variantes | Lector de pantalla |
|---|---|---|---|
| [`Text`](../../src/components/atoms/text.tsx) | Todo texto | Estilos de la tabla de tipografía; `tone` es un token de color | El contenido; el título pide `accessibilityRole="header"` |
| [`Icon`](../../src/components/atoms/icon.tsx) | SF Symbols en iOS, Material Symbols en Android | `sm`, `md`, `lg`; `fixed` no crece con el texto | Con `label`, imagen con ese nombre; sin él, se salta |
| [`Button`](../../src/components/atoms/button.tsx) | Acciones | `primary`, `accent`, `secondary`, `destructive`; `loading`, `disabled` | Botón; ocupado al cargar y deshabilitado si no se puede pulsar |
| [`TextField`](../../src/components/atoms/text-field.tsx) | Entrada de texto | Con foco, `invalid`, `disabled` | El nombre es `label` |
| [`Badge`](../../src/components/atoms/badge.tsx) | Insignia de estado | Tonos `ink`, `good`, `weak`, `lost`, `info`; icono opcional | Su texto |
| [`Divider`](../../src/components/atoms/divider.tsx) | Separador | | Se salta |
| [`Spinner`](../../src/components/atoms/spinner.tsx) | Indicador de carga | | Progreso ocupado con nombre; sin `label`, se salta |
| [`Container`](../../src/components/atoms/container.tsx) | Agrupar sobre `surface` | `card`, `panel` | Cada hijo por separado |

### Moléculas

| Pieza | Para qué | Estados y variantes | Lector de pantalla |
|---|---|---|---|
| [`FormField`](../../src/components/molecules/form-field.tsx) | Campo con etiqueta y error | `error`, `disabled` | La etiqueta nombra el campo; el error es su pista y se anuncia al aparecer |
| [`MetricTile`](../../src/components/molecules/metric-tile.tsx) | Tarjeta de métrica | `regular`, `hero` | «Etiqueta: valor»; `spokenValue` sustituye a un guion |
| [`ListItem`](../../src/components/molecules/list-item.tsx) | Fila de una lista | Con `onPress` es botón; `disabled` | Un solo elemento con título, subtítulo y valor |
| [`Notice`](../../src/components/molecules/notice.tsx) | Aviso | `info`, `good`, `weak`, `lost`; acción opcional | Se anuncia al aparecer; `weak` y `lost` son alertas |
| [`EmptyState`](../../src/components/molecules/empty-state.tsx) | Estado vacío | Acción opcional | Título como encabezado |
| [`ConnectionStatus`](../../src/components/molecules/connection-status.tsx) | Estado de conexión | Con y sin conexión | Se anuncia cuando cambia |

### Plantillas

| Pieza | Para qué | Variantes |
|---|---|---|
| [`ScreenTemplate`](../../src/components/templates/screen-template.tsx) | Base de cada pantalla: fondo, áreas seguras, desplazamiento y título | Sin título si ya hay cabecera; `centered`; `edges` según las barras que haya |

### Barra de secciones

Cinco pestañas con icono y nombre; la activa va en `accent` y el resto en `muted`. La barra tiene alto fijo: sus iconos no crecen con el texto (`Icon fixed`). Sus nombres crecen o no según cada sistema y pueden recortarse; el lector de pantalla los dice completos. Se revisa en un teléfono (H6-05).

### Reglas comunes

- **Texto al 200 %:** ningún texto limita su escala ni vive en una caja de alto fijo; el texto salta de línea y los iconos crecen con él. A partir de 1,5 veces el tamaño normal, `ListItem` pone el valor final bajo el título en lugar de al lado. Hay dos excepciones: `metricHero`, que se mantiene en una línea y encoge, y la [barra de secciones](#barra-de-secciones), de alto fijo. Las pantallas con contenido deben poder desplazarse.
- **Color:** un estado se dice con texto o forma además del color. El botón destructivo es de contorno: no existe un token de texto sobre `lost`.
- **Deshabilitado:** `muted` sobre `surface`, sin transparencias.
- **Textos:** las piezas reciben sus textos ya traducidos; solo `ConnectionStatus`, con un vocabulario fijo, los toma de `src/i18n`.

Las pruebas de Jest comprueban rol, nombre, estados, pulsación y que nada impida crecer al texto. **No miden el dibujo:** el aspecto al 200 % y la lectura con TalkBack y VoiceOver se revisan en el catálogo, en un teléfono (H6-05).
