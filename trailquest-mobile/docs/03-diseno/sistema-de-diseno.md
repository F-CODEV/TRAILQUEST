# Sistema de diseño

**Estado: propuesta.** Queda aprobada cuando se cierre el issue de H0-05. H1-06 la convierte en código en `src/theme`.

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

- El texto alcanza 4.5:1 sobre `ground` y `surface`, y el recorrido 3:1 sobre los colores del mapa, en ambos temas. H1-06 lo deja como prueba.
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

## Espacio, forma y tacto

- Escala de 4: 4, 8, 12, 16, 20, 24, 32, 48. Margen lateral de 20.
- Radios: 12 en avisos, 14 en botones, 22 en paneles.
- Área táctil mínima de 48; 64 en los controles de la carrera.
- Sin sombras: las capas se separan por color y borde.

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
