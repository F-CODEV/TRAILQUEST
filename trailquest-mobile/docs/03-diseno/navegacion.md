# Navegación

```mermaid
flowchart TD
  inicio{¿Hay sesión?} -- no --> auth
  inicio -- sí --> app
  subgraph auth["(auth)"]
    bienvenida --> login & registro
    login --> recuperar[Recuperar contraseña]
  end
  subgraph app["(app)"]
    explore[Explorar] --> ruta[Detalle de ruta] --> comparar[Comparación]
    activity[Actividad] --> curso[En curso] --> resumen[Resumen]
    activity --> detalle[Detalle de actividad]
    challenges[Desafíos] --> desafio[Detalle y progreso]
    teams[Equipos] --> equipo[Miembros y clasificación]
    profile[Perfil] --> billetera[Recompensas y canje] & ajustes[Ajustes]
  end
```

- Las rutas de `(app)` están protegidas en su `_layout.tsx`; ninguna pantalla comprueba la sesión por su cuenta.
- «En curso» ocupa toda la pantalla y no se cierra con el gesto de volver: solo pausando o finalizando.
- Si hay una sesión sin terminar, la recuperación aparece antes que cualquier otra pantalla.
- El [catálogo de componentes](sistema-de-diseno.md#catálogo) (`/catalog`) es interno: `Stack.Protected` lo quita de las builds publicadas.
- Enlaces profundos con el esquema `trailquest://`: recuperación de contraseña, desafíos y equipos. Los parámetros se validan con Zod antes de usarse.
