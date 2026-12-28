# 2. Trabajar desde el celular

Con la app de GitHub basta. La computadora puede estar apagada.

## El ciclo

```mermaid
flowchart LR
  a[Claude abre un PR] --> b[CI y revisión]
  b -- hay problemas --> c[Claude corrige, hasta 2 veces] --> b
  b -- todo bien --> d[Te llega la solicitud de revisión]
  d --> e[Apruebas e integras]
  e --> f[Empieza el siguiente paso]
```

## Qué escribir

| Quieres | Escribe |
|---|---|
| El siguiente paso | `@claude continúa` |
| Un paso concreto | `@claude continúa con el paso 7.3 Map Matching` o `@claude continúa con H4-07` |
| Un cambio en un PR | `@claude` y el cambio, como comentario en ese PR |
| Una explicación | `@claude explícame por qué usaste una transacción aquí` |
| Reportar un error | Un issue nuevo con la plantilla «Error». Se ordena solo |
| Que lo resuelva | En ese issue: `@claude resuelve esto` |

El comando para avanzar debe empezar el comentario. Un cohete 🚀 confirma que se recibió.

## Etiquetas

| Etiqueta | Significa |
|---|---|
| `lista-para-revisar` | CI pasó y la revisión no encontró nada que bloquee |
| `tu-turno` | Se necesita algo tuyo |
| `en-progreso` | Claude está trabajando en ese paso |
| `revision:cambios` | La revisión encontró problemas |
| `autocorreccion:1`, `autocorreccion:2` | Correcciones usadas |
| `intento:N` | Veces que se retomó un paso interrumpido |
| `modelo:opus` | En un issue o PR, hace que `@claude` use Opus |
| `e2e` | Corre los flujos Maestro en el PR |

## Modelo y esfuerzo

El modelo de cada ejecución en GitHub lo fija su workflow con `--model`. El esfuerzo sale de `modelSettings` en `.claude/settings.json`: `xhigh` para Opus 5.6 y `high` para Sonnet 5.6. Al cambiar de versión de modelo hay que actualizar ahí su identificador.

## Qué revisar en un PR

1. **What and why**: ¿resuelve lo que pedía el issue?
2. Los archivos de `domain/` y las migraciones. Ahí un error cuesta más.
3. Que las pruebas describan el comportamiento, no solo que existan.
4. Que puedas explicar la decisión. Si no, pregúntale en el mismo PR: además queda documentado.

Integra con **Squash and merge**.

## Cuándo se detiene

- **En tus pasos:** te menciona en el issue. Al cerrarlo como completado, continúa.
- **Al terminar un hito:** espera tu `@claude continúa`.
- **Por el límite de tu plan de Claude:** lo intenta cada hora, seis veces. Después te avisa.
- **Para pausarlo todo:** en **Actions**, desactiva «Claude Next Step». No se pierde nada.
