# Reglas de negocio

Cada regla tiene al menos una prueba con su ID en el nombre. Los valores marcados como inicial son configurables y se ajustan con recorridos reales.

## Actividades

- **RN-01** La app genera el identificador de la actividad. Crear dos veces la misma devuelve la existente.
- **RN-02** Una actividad pertenece a un solo usuario y nace privada.
- **RN-03** Solo se finaliza una actividad cuando el servidor tiene todos sus puntos.
- **RN-04** Una actividad finalizada no admite más puntos ni vuelve a abrirse.

## Puntos GPS

- **RN-05** Un punto se identifica por actividad y secuencia. El primero que llega gana.
- **RN-06** Se conservan la precisión y la hora originales, aunque el punto sea malo.
- **RN-07** Un lote tiene entre 1 y 500 puntos (inicial), en orden creciente de secuencia.
- **RN-08** Una hora futura por más de 5 minutos (inicial) o anterior al inicio de la actividad invalida el punto.

## Validación

- **RN-09** Un punto con precisión peor que 50 m (inicial) no cuenta para la distancia, pero se guarda con el motivo.
- **RN-10** Una velocidad anómala no es fraude por sí sola: lleva a revisión, no a rechazo.
- **RN-11** El resultado guarda la versión del algoritmo para poder recalcularlo y explicarlo.
- **RN-12** Un checkpoint se cumple si un punto aceptado cae dentro de su radio, considerando la precisión.
- **RN-13** Los checkpoints con orden deben cumplirse en ese orden. El aviso de geofencing del teléfono es solo informativo.

## Desafíos y equipos

- **RN-14** Solo cuentan actividades aceptadas, iniciadas dentro de las fechas del desafío y después de inscribirse.
- **RN-15** Inscribirse dos veces no crea dos participaciones.
- **RN-16** Una persona pertenece a un equipo a la vez.
- **RN-17** Los empates de la clasificación se resuelven por quién alcanzó antes el valor.

## Recompensas

- **RN-18** El servidor calcula los puntos. Cualquier valor enviado por la app se rechaza.
- **RN-19** Una actividad genera puntos una sola vez, aunque se procese varias.
- **RN-20** Las transacciones no se editan ni se borran; una corrección es otra transacción.
- **RN-21** El saldo nunca es negativo y un canje no excede las existencias, ni siquiera con solicitudes simultáneas.

## Privacidad

- **RN-22** Eliminar la cuenta borra perfil, actividades y puntos. Las transacciones de recompensas quedan sin referencia a la persona.
- **RN-23** Una actividad visible para otros oculta los primeros y últimos 200 m (inicial), para no revelar un domicilio.
