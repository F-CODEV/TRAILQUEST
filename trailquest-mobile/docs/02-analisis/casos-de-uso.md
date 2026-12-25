# Casos de uso de la app

```mermaid
flowchart LR
  corredor([Corredor])
  sistema([Sistema operativo])
  api([API TrailQuest])

  subgraph App
    cu10(CU-10 Registrar una carrera)
    cu11(CU-11 Recuperar una sesión)
    cu12(CU-12 Sincronizar)
    cu13(CU-13 Consultar historial)
    cu14(CU-14 Completar checkpoints)
    cu15(CU-15 Competir)
    cu16(CU-16 Canjear recompensas)
  end

  corredor --- cu10 & cu11 & cu13 & cu14 & cu15 & cu16
  sistema -- "ubicaciones y zonas" --> cu10 & cu14
  sistema -- "conexión disponible" --> cu12
  cu12 --- api
```

## CU-10 Registrar una carrera

- **Precondición:** permiso de ubicación. Para seguir con la pantalla bloqueada, también en segundo plano.
- **Flujo:** el corredor toca iniciar; la app comprueba permisos y señal, crea la actividad en SQLite y comienza a guardar puntos; muestra mapa, distancia, tiempo y ritmo; el corredor finaliza y ve el resumen.
- **Alternativas:**
  - Permiso negado: explica para qué sirve y abre los ajustes.
  - Solo permiso en primer plano: permite correr y advierte que se detendrá al bloquear.
  - Señal débil: sigue guardando, marca los puntos y lo muestra.
  - Permiso retirado a mitad: conserva lo guardado y pasa a interrumpida.

## CU-11 Recuperar una sesión

- **Disparador:** al abrir, SQLite contiene una actividad sin finalizar.
- **Flujo:** la app muestra cuándo empezó y cuánto se registró; el corredor elige continuar, finalizar con lo que hay o descartar.
- **Regla:** continuar sigue con la siguiente secuencia; nunca reinicia ni repite puntos. El hueco queda marcado y no suma distancia.

## CU-12 Sincronizar

- **Disparador:** actividad finalizada, conexión recuperada o apertura de la app.
- **Flujo:** toma la operación pendiente más antigua, envía por lotes, marca cada lote confirmado y finaliza la actividad en el servidor.
- **Alternativas:** error temporal, reintenta con espera creciente; error definitivo, deja de insistir, conserva los datos y lo muestra.
- **Regla:** los datos locales no se borran hasta que el servidor confirma.
