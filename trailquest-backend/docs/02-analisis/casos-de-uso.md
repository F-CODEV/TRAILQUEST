# Casos de uso del backend

```mermaid
flowchart LR
  corredor([Corredor])
  organizador([Organizador])
  worker([Proceso en segundo plano])
  mapbox([Mapbox])

  subgraph API TrailQuest
    cu1(CU-01 Consultar y editar perfil)
    cu2(CU-02 Registrar actividad)
    cu3(CU-03 Sincronizar puntos)
    cu4(CU-04 Validar recorrido)
    cu5(CU-05 Consultar historial y estadísticas)
    cu6(CU-06 Participar en un desafío)
    cu7(CU-07 Competir en equipo)
    cu8(CU-08 Ganar y canjear puntos)
    cu9(CU-09 Publicar rutas y desafíos)
  end

  corredor --- cu1 & cu2 & cu3 & cu5 & cu6 & cu7 & cu8
  organizador --- cu9
  worker --- cu4
  cu2 -. dispara .-> cu4
  cu4 -. usa .-> mapbox
  cu4 -. habilita .-> cu8
```

## CU-03 Sincronizar puntos

- **Actor:** la app, en nombre del corredor.
- **Precondición:** la actividad existe y pertenece al usuario del token.
- **Flujo:** la app envía un lote ordenado con su clave de idempotencia; la API valida cada punto, guarda los nuevos, ignora los repetidos y responde cuántos aceptó.
- **Alternativas:**
  - El lote ya se había recibido: responde lo mismo sin escribir.
  - La misma clave llega con otro contenido: 422, no se guarda nada.
  - La actividad no es del usuario: 404, sin revelar que existe.
  - Un punto es inválido: 422 con su secuencia; la app conserva el lote.
- **Resultado:** cada par actividad y secuencia existe una sola vez.

## CU-02 Finalizar la actividad

- **Flujo:** la app informa la última secuencia y el total de puntos. Si están todos, la actividad pasa a completada y se publica su evento en la misma transacción.
- **Alternativa:** si faltan puntos, 409 con los rangos ausentes. La app los reenvía y vuelve a finalizar.

## CU-04 Validar recorrido

- **Actor:** proceso en segundo plano, al recibir el evento de actividad completada.
- **Flujo:** analiza calidad, continuidad y velocidad, compara con la ruta esperada si la hay, y guarda el resultado con sus anomalías.
- **Resultado:** aceptada, en revisión o rechazada. Solo una aceptada genera puntos.
- **Si se repite:** sustituye el resultado de la misma versión del algoritmo; nunca crea dos.

## CU-08 Ganar y canjear puntos

- **Flujo:** al aceptar una actividad se calcula y registra una transacción. El canje comprueba saldo y existencias dentro de una transacción con bloqueo.
- **Alternativas:** saldo insuficiente o recompensa agotada: 409 sin cambios. Doble toque en «canjear»: un solo canje.
