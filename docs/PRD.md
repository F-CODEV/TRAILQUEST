# TrailQuest

## Product Requirements Document (PRD), arquitectura técnica y roadmap

**Versión:** 1.1\
**Alcance:** completo\
**Mobile:** React Native + Expo + TypeScript\
**Backend:** NestJS + PostgreSQL + PostGIS sobre Supabase\
**Plataformas:** Android e iOS\
**Orden y estado del trabajo:** [ROADMAP.md](ROADMAP.md)

La numeración de las secciones es estable: los issues, los PRs y el roadmap la usan como referencia.
La versión 1.1 incorpora las decisiones registradas en los ADR de cada proyecto; donde cambian el plan original se indica el ADR.

------------------------------------------------------------------------

# 1. Visión del producto

## 1.1 Resumen

**TrailQuest --- Run. Explore. Compete. Earn.**

TrailQuest es una aplicación móvil multiplataforma que permite registrar
actividades deportivas mediante GPS, explorar rutas, participar en
desafíos geolocalizados y competir con otros usuarios.

El producto busca ir más allá del registro tradicional de kilómetros:

-   Convertir recorridos deportivos en experiencias interactivas.
-   Verificar que los usuarios completen determinadas rutas.
-   Permitir competencias individuales y por equipos.
-   Crear desafíos vinculados con ubicaciones geográficas.
-   Conectar la actividad física con recompensas comerciales.

## 1.2 Problema

Las aplicaciones deportivas tradicionales se enfocan principalmente en
registrar distancias, tiempos y estadísticas. TrailQuest añade
verificación de recorridos, desafíos basados en ubicación, competencias
y recompensas.

## 1.3 Propuesta de valor

  Usuario                Valor
  ---------------------- -------------------------------------
  Corredores             Registrar y mejorar su rendimiento
  Deportistas casuales   Descubrir rutas y desafíos
  Equipos                Competir y colaborar
  Organizadores          Crear competencias verificables
  Negocios               Ofrecer recompensas a participantes

## 1.4 Objetivos

**Objetivo principal:** demostrar dominio de ingeniería móvil con React
Native, especialmente en geolocalización avanzada.

Objetivos técnicos:

1.  Implementar seguimiento GPS en segundo plano.
2.  Diseñar una arquitectura offline-first.
3.  Optimizar el consumo de batería.
4.  Procesar y validar trayectorias geográficas.
5.  Implementar geofencing.
6.  Integrar mapas interactivos.
7.  Sincronizar información móvil con un backend.
8.  Garantizar consistencia e integridad de las actividades.

## 1.5 Indicadores de éxito

Estos son objetivos de ingeniería para pruebas, no resultados que deban
asumirse de antemano.

  -----------------------------------------------------------------------
  Indicador                           Objetivo
  ----------------------------------- -----------------------------------
  Sesiones recuperables después de    100% de los casos de prueba
  reiniciar la app                    soportados

  Pérdida de puntos GPS ya            0
  persistidos                         

  Efectos duplicados al sincronizar   0

  Cobertura de lógica de dominio      ≥ 85%

  Escenarios críticos de integración  100% de los definidos

  Operaciones principales offline     Disponibles

  Builds de producción                Android e iOS
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 2. Alcance funcional

## M01. Authentication & Profile

-   Registro e inicio de sesión.
-   Recuperación de contraseña.
-   Perfil de usuario.
-   Preferencias y configuración.

## M02. Activity Tracking

-   Iniciar, pausar, reanudar y finalizar actividades.
-   Seguimiento GPS en primer y segundo plano.
-   Distancia, velocidad, ritmo y tiempo.
-   Detección de pausas.
-   Gestión de permisos de ubicación.

## M03. Routes

-   Explorar rutas.
-   Consultar detalles.
-   Visualizar trayectorias.
-   Comparar recorridos.

## M04. Offline Engine

-   Registrar recorridos sin Internet.
-   Persistencia local de coordenadas.
-   Cola de sincronización.
-   Reintentos automáticos.
-   Recuperación de sesiones interrumpidas.

## M05. Geofencing

-   Zonas geográficas con desafíos.
-   Detección de proximidad.
-   Puntos de control.
-   Validación de checkpoints.

## M06. Route Intelligence

-   Análisis de coordenadas.
-   Detección de coordenadas anómalas.
-   Evaluación de precisión GPS.
-   Cálculo de distancias.
-   Comparación entre ruta planeada y ejecutada.
-   Map Matching.

## M07. Challenges & Teams

-   Equipos de corredores.
-   Competencias por distancia.
-   Desafíos semanales.
-   Participantes y progreso.
-   Leaderboards.

## M08. Rewards

-   Puntos.
-   Recompensas.
-   Canjes.
-   Historial de transacciones.

## M09. Activity History

-   Historial de actividades.
-   Estadísticas personales.
-   Detalle de recorridos.

## M10. Notifications

-   Notificaciones de desafíos.
-   Actividad de equipos.
-   Recompensas y eventos relevantes.

## 2.1 Historias de usuario

  -----------------------------------------------------------------------
  ID                      Historia                Prioridad
  ----------------------- ----------------------- -----------------------
  US-01                   Como usuario, quiero    P0
                          iniciar una carrera y   
                          registrar mi recorrido. 

  US-02                   Como corredor, quiero   P0
                          seguir registrando mi   
                          actividad con el        
                          teléfono bloqueado.     

  US-03                   Como usuario, quiero    P0
                          conservar mi actividad  
                          sin Internet.           

  US-04                   Como usuario, quiero    P0
                          recuperar una sesión    
                          interrumpida.           

  US-05                   Como usuario, quiero    P0
                          visualizar mi recorrido 
                          sobre un mapa.          

  US-06                   Como corredor, quiero   P1
                          consultar estadísticas. 

  US-07                   Como usuario, quiero    P1
                          completar checkpoints   
                          geográficos.            

  US-08                   Como usuario, quiero    P1
                          participar en desafíos. 

  US-09                   Como usuario, quiero    P1
                          formar parte de un      
                          equipo.                 

  US-10                   Como usuario, quiero    P1
                          obtener puntos por      
                          actividades             
                          verificadas.            

  US-11                   Como usuario, quiero    P1
                          consultar una           
                          clasificación.          

  US-12                   Como usuario, quiero    P2
                          canjear recompensas.    
  -----------------------------------------------------------------------

## 2.2 Fuera del alcance inicial

-   Pagos reales.
-   Marketplace comercial completo.
-   Chat en tiempo real.
-   Red social con publicaciones.
-   Navegación giro a giro.
-   Apple Watch y Wear OS.
-   Integración con dispositivos deportivos externos.
-   Realidad aumentada avanzada.

------------------------------------------------------------------------

# 3. Experiencia y navegación móvil

La aplicación tendrá cinco secciones principales:

  Sección      Responsabilidad
  ------------ -------------------------------------------
  Explore      Mapa, rutas y desafíos cercanos
  Activity     Iniciar carrera y consultar historial
  Challenges   Desafíos disponibles
  Teams        Equipos y clasificaciones
  Profile      Estadísticas, recompensas y configuración

## 3.1 Pantallas

  Módulo       Pantallas
  ------------ -------------------------------------
  Auth         Splash, onboarding, login, registro
  Explore      Map, nearby routes, route detail
  Activity     Ready, tracking, paused, summary
  Routes       Route detail, route comparison
  Challenges   Listing, detail, progress
  Teams        Team detail, members, leaderboard
  Rewards      Wallet, rewards, redemption
  Profile      Profile, statistics, settings

La pantalla central será **Activity Tracking**. Debe mostrar:

-   Mapa y trayectoria.
-   Distancia.
-   Tiempo.
-   Ritmo actual y promedio.
-   Velocidad.
-   Precisión GPS.
-   Estado de conexión.
-   Estado de sincronización.
-   Controles de pausa y finalización.

Debe existir un indicador visible para diferenciar una sesión activa con
buena señal de otra con señal insuficiente.

------------------------------------------------------------------------

# 4. Arquitectura técnica Mobile

## 4.1 Stack propuesto

  Categoría      Tecnología                            Responsabilidad
  -------------- ------------------------------------- -------------------------
  Framework      React Native                          Aplicación móvil
  Tooling        Expo SDK estable                      Desarrollo y builds
  Lenguaje       TypeScript                            Tipado
  Navigation     Expo Router                           Navegación
  Maps           Mapbox                                Cartografía
  Location       expo-location                         GPS
  Background     expo-task-manager                     Tareas en segundo plano
  Database       expo-sqlite + Drizzle                 Persistencia local
  Auth           Supabase Auth                         Sesión del usuario
  Remote state   TanStack Query                        Datos del servidor
  Local state    Zustand                               Estado de aplicación
  Networking     openapi-fetch                         HTTP con tipos generados
  Validation     Zod                                   Validación
  Forms          React Hook Form                       Formularios
  Testing        Jest / React Native Testing Library   Pruebas
  E2E            Maestro                               Flujos completos
  Builds         EAS Build                             Compilaciones

El cliente HTTP se genera desde el contrato OpenAPI del backend
(ADR-011).

Las versiones exactas deben seleccionarse según la versión estable de
Expo elegida al iniciar el proyecto. Instalar módulos nativos mediante
`npx expo install`, comprobar compatibilidad con Expo Doctor y fijar
versiones en el lockfile. No adoptar versiones beta.

Documentación: - https://docs.expo.dev/ -
https://docs.expo.dev/versions/latest/ -
https://docs.expo.dev/versions/latest/sdk/location/ -
https://docs.expo.dev/versions/latest/sdk/task-manager/ -
https://docs.expo.dev/versions/latest/sdk/sqlite/ -
https://docs.expo.dev/router/introduction/

## 4.2 Principios arquitectónicos

Utilizar arquitectura orientada a funcionalidades y separación selectiva
de responsabilidades.

Clean Architecture aporta valor especialmente en:

-   Tracking.
-   Sincronización.
-   Validación de rutas.
-   Recompensas.

El dominio no debe depender de Expo, React Native, Mapbox o el cliente HTTP. La
lógica de negocio debe poder probarse en TypeScript sin un dispositivo
móvil.

Capas:

1.  **Presentation:** Expo Router, pantallas, componentes y hooks.
2.  **Application:** casos de uso, coordinadores y gestión de estado.
3.  **Domain:** entidades, value objects y reglas de negocio.
4.  **Infrastructure:** GPS, SQLite, API, Mapbox y tareas en segundo
    plano.

## 4.3 Estructura del proyecto

``` text
trailquest-mobile/
├── src/
│   ├── app/                  Rutas de Expo Router; solo conectan pantallas
│   │   ├── (auth)/
│   │   └── (app)/            explore, activity, challenges, teams, profile
│   ├── components/           Atomic design: piezas visuales sin negocio
│   │   ├── atoms/
│   │   ├── molecules/
│   │   ├── organisms/
│   │   └── templates/
│   ├── features/             Una carpeta por módulo del producto
│   │   └── activities/
│   │       ├── domain/       Entidades, value objects y servicios puros
│   │       ├── application/  Casos de uso y coordinadores
│   │       ├── infrastructure/  Repositorios y fuentes de datos
│   │       └── presentation/ Pantallas, organismos propios y hooks
│   ├── core/                 config, database, location, network,
│   │                         synchronization, monitoring
│   ├── i18n/                 Español e inglés
│   └── theme/                Tokens de diseño
├── tests/
├── .maestro/                 Flujos de punta a punta
├── docs/
└── app.json
```

Las reglas de ESLint hacen cumplir estas fronteras: el dominio no puede
importar frameworks y un átomo no puede usar una molécula (ADR-002 y ADR-013).

------------------------------------------------------------------------

# 5. GPS Tracking Engine

Esta es la pieza técnica más importante del proyecto.

El GPS no debe implementarse directamente dentro de una pantalla o un
hook. Debe ser un módulo independiente que gestione el ciclo de vida de
una actividad.

## 5.1 Máquina de estados

Estados principales:

-   `IDLE`: no existe actividad activa.
-   `PREPARING`: permisos, GPS e inicialización.
-   `RECORDING`: captura de coordenadas.
-   `PAUSED`: actividad pausada.
-   `FINALIZING`: procesamiento de cierre.
-   `COMPLETED`: actividad persistida.
-   `GPS_UNAVAILABLE`: GPS no disponible.
-   `PERMISSION_DENIED`: permiso denegado.
-   `RECOVERING`: recuperación de sesión.
-   `INTERRUPTED`: sesión interrumpida.
-   `FAILED`: error no recuperable.

Las transiciones deben estar explícitas y validadas. No permitir
transiciones arbitrarias desde la interfaz.

## 5.2 Modelo de punto GPS

``` typescript
export interface LocationPoint {
  id: string;
  activityId: string;

  latitude: number;
  longitude: number;

  altitude: number | null;
  accuracy: number | null;

  speed: number | null;
  heading: number | null;

  timestamp: number;
  sequence: number;
}
```

`sequence` permite mantener el orden de captura. Se debe conservar el
timestamp original y la precisión para auditoría y análisis de calidad.

## 5.3 Procesamiento de coordenadas

El motor deberá:

1.  Validar coordenadas.
2.  Revisar precisión GPS.
3.  Detectar coordenadas repetidas.
4.  Identificar saltos de posición.
5.  Calcular distancias geodésicas.
6.  Calcular velocidad.
7.  Actualizar métricas.
8.  Persistir puntos válidos.
9.  Notificar cambios a la interfaz.

No descartar automáticamente cualquier punto de baja precisión.
Conservar información suficiente para explicar por qué un punto fue
aceptado o rechazado.

## 5.4 Optimización de batería

Implementar una estrategia adaptativa:

  -----------------------------------------------------------------------
  Condición                           Estrategia
  ----------------------------------- -----------------------------------
  Usuario en movimiento               Captura según intervalo y distancia
                                      configurados

  Usuario detenido                    Reducir frecuencia

  GPS impreciso                       Evitar cálculos poco confiables

  Actividad pausada                   Detener actualizaciones de tracking

  Batería baja                        Notificar y ofrecer modo eficiente

  Sin conexión                        Continuar guardando localmente
  -----------------------------------------------------------------------

Los parámetros deben ser configurables para pruebas controladas. Evaluar
el impacto sobre precisión y consumo real.

**Restricción de plataforma:** Android e iOS tienen políticas distintas
para ubicación en segundo plano. La terminación del proceso, los
permisos, las políticas del sistema y el fabricante pueden afectar la
continuidad. No prometer seguimiento ininterrumpido bajo cualquier
condición. Implementar tareas con `TaskManager.defineTask` en el ámbito
superior del módulo, no dentro de un componente React.

Según la documentación de Expo, el seguimiento se detiene si el usuario
cierra la aplicación, y se reanuda al volver a abrirla. Ese caso se cubre
con la recuperación de sesiones (5.5).

Documentación: - https://docs.expo.dev/versions/latest/sdk/location/ -
https://docs.expo.dev/versions/latest/sdk/task-manager/

## 5.5 Recuperación de sesiones

Escenario esperado:

1.  El usuario inicia una actividad.
2.  El GPS registra puntos.
3.  El usuario bloquea el teléfono.
4.  Se reciben ubicaciones en segundo plano cuando el sistema lo
    permite.
5.  La aplicación se interrumpe.
6.  El usuario vuelve a abrirla.
7.  TrailQuest inspecciona SQLite.
8.  Detecta una sesión incompleta.
9.  Ofrece recuperar o descartar la actividad.

La recuperación debe ser segura, sin duplicar puntos ni reiniciar la
sesión.

------------------------------------------------------------------------

# 6. Offline-First y sincronización

SQLite no será solamente una caché: será la fuente local de verdad
durante el registro de una actividad.

## 6.1 Flujo de datos

``` text
GPS Location Provider
        |
        v
SQLite Database
        |
        v
Sync Queue
(Pending / Processing / Failed / Synced)
        |
        v
NestJS API
        |
        v
PostgreSQL + PostGIS
```

## 6.2 Tablas locales

  Tabla             Responsabilidad
  ----------------- ------------------------
  activities        Actividades locales
  location_points   Coordenadas
  sync_queue        Operaciones pendientes
  sync_attempts     Historial de intentos
  app_metadata      Estado de aplicación

## 6.3 Política de sincronización

-   Sincronizar cuando exista conexión.
-   Priorizar actividades completas.
-   Enviar coordenadas por lotes.
-   Utilizar identificadores idempotentes.
-   Reintentar errores temporales.
-   Aplicar backoff exponencial con jitter.
-   Mantener registro de errores definitivos.
-   No borrar datos locales hasta confirmar persistencia remota.
-   Reanudar lotes parcialmente enviados.
-   Limitar tamaño y duración de cada lote.

Ejemplo de payload:

``` json
{
  "activityId": "act_123",
  "points": [
    {
      "sequence": 1,
      "latitude": 21.985,
      "longitude": -99.012,
      "timestamp": 1798120000000,
      "accuracy": 5.2
    }
  ]
}
```

La API debe aceptar reintentos sin duplicar registros. La clave
idempotente y las restricciones únicas deben aplicarse en el servidor,
no confiar solamente en el cliente.

------------------------------------------------------------------------

# 7. Geospatial Engine

## 7.1 Geofencing

Cada desafío puede tener zonas o puntos de control.

Modelo:

``` typescript
interface Checkpoint {
  id: string;
  challengeId: string;

  latitude: number;
  longitude: number;

  radiusMeters: number;
  sequence: number;
}
```

Cuando el usuario entre en una zona, se registra un evento de
proximidad.

El geofencing del dispositivo sirve para detectar proximidad, pero no
demuestra por sí solo que una persona completó una ruta. La validación
definitiva debe realizarse en el backend.

Diseñar el sistema para monitorear solamente los checkpoints relevantes
y respetar los límites de regiones monitoreadas de cada plataforma.

## 7.2 Route Validation Engine

Módulo independiente del GPS Tracking Engine.

Responsabilidades:

-   Validar coordenadas.
-   Detectar velocidades improbables.
-   Identificar saltos GPS.
-   Detectar puntos repetidos.
-   Analizar continuidad de trayectorias.
-   Calcular distancia.
-   Comparar ruta ejecutada con ruta esperada.
-   Generar resultado de validación.

Modelo de resultado:

``` typescript
interface RouteValidationResult {
  activityId: string;
  status: 'accepted' | 'review' | 'rejected';

  metrics: {
    totalDistance: number;
    validPoints: number;
    rejectedPoints: number;
    averageAccuracy: number;
  };

  anomalies: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high';
    pointSequence?: number;
    description: string;
  }>;
}
```

No clasificar automáticamente como fraude cualquier velocidad anómala.
El estado `review` permite manejar incertidumbre y evitar falsos
positivos.

## 7.3 Map Matching

Integrar Mapbox Map Matching API para ajustar trayectorias GPS a caminos
y senderos disponibles.

Flujo:

1.  Recibir trayectoria GPS.
2.  Filtrar puntos inválidos.
3.  Agrupar coordenadas en segmentos compatibles con el servicio.
4.  Enviar la trayectoria.
5.  Recibir trayectoria ajustada.
6.  Comparar resultado con trayectoria original.
7.  Guardar resultado y métricas.

Map Matching debe ejecutarse como análisis posterior a la actividad, no
bloquear la captura GPS. Respetar límites, disponibilidad de datos y
condiciones del proveedor.

La API admite 100 coordenadas por solicitud y exige mostrar sus resultados
sobre un mapa de Mapbox. Antes de guardar la geometría ajustada hay que
confirmar en sus términos que está permitido; si no lo está, se guardan solo
las métricas propias de la comparación.

Documentación: https://docs.mapbox.com/api/navigation/map-matching/

------------------------------------------------------------------------

# 8. Arquitectura Backend NestJS

El backend se encarga de seguridad, consistencia, reglas de negocio y
validación de actividades.

## 8.1 Stack

  Tecnología          Uso
  ------------------- -------------------------
  NestJS              Framework
  TypeScript          Lenguaje
  PostgreSQL          Base de datos
  PostGIS             Operaciones espaciales
  Drizzle             Acceso tipado a datos
  Supabase            Postgres, Auth, Storage y migraciones
  Redis               Caché y coordinación
  BullMQ              Procesamiento asíncrono
  Zod                 Validación de entradas
  Supabase Auth       Identidad; la API valida el JWT con JWKS
  Swagger / OpenAPI   Documentación
  Vitest              Testing
  Docker              Entorno reproducible

Documentación: - https://docs.nestjs.com/ -
https://postgis.net/documentation/ - https://supabase.com/docs -
https://orm.drizzle.team/docs/

## 8.2 Estructura

``` text
trailquest-backend/
├── src/
│   ├── main.ts
│   ├── config/               Variables de entorno validadas con Zod
│   ├── common/               Errores, logs, seguridad y paginación
│   ├── database/             Conexión, esquema Drizzle y tipos PostGIS
│   ├── modules/
│   │   └── activities/
│   │       ├── domain/       Reglas de negocio puras
│   │       ├── application/  Casos de uso
│   │       ├── infrastructure/  Repositorios
│   │       └── http/         Controladores y esquemas de entrada y salida
│   ├── jobs/                 route-validation, map-matching,
│   │                         activity-processing
│   └── health/
├── supabase/
│   ├── migrations/           SQL; única vía para cambiar el esquema
│   └── tests/                Pruebas pgTAP de RLS
├── test/
└── docs/
```

Módulos: users, activities, location, routes, geospatial, challenges, teams,
rewards, leaderboard y notifications. Un módulo simple no necesita las cuatro
capas; se añaden cuando hay reglas de negocio que proteger.

## 8.3 Modelo de datos

Entidades principales:

-   `Profile` (extiende al usuario de Supabase Auth)
-   `Activity`
-   `LocationPoint`
-   `Challenge`
-   `Checkpoint`
-   `Team`
-   `ActivityValidation`
-   `ChallengeParticipant`
-   `TeamMember`
-   `CheckpointVisit`
-   `Reward`
-   `RewardTransaction`
-   `RewardRedemption`

Tablas adicionales:

-   `activity_sync_batches`
-   `leaderboard_entries` (si se decide materializar clasificaciones)
-   `outbox_events`

## 8.4 PostGIS

Utilizar:

-   `geography(Point, 4326)` para ubicaciones.
-   `geometry(LineString, 4326)` para trayectorias.
-   `geography(Polygon, 4326)` o geometrías adecuadas para zonas.
-   Índices GiST para consultas espaciales.

Ejemplo:

``` sql
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE location_points (
    id UUID PRIMARY KEY,
    activity_id UUID NOT NULL,
    sequence INTEGER NOT NULL,
    position geography(Point, 4326) NOT NULL,
    accuracy REAL,
    recorded_at TIMESTAMPTZ NOT NULL,

    UNIQUE (activity_id, sequence)
);

CREATE INDEX location_points_position_idx
ON location_points
USING GIST (position);
```

Esto permite:

-   Encontrar desafíos cercanos.
-   Determinar si una ubicación está dentro de una zona.
-   Calcular distancias entre puntos.
-   Comparar trayectorias.
-   Consultar rutas geográficas.

PostGIS se instala en el esquema `extensions`, nunca en `public`. Drizzle
cubre el acceso relacional; las operaciones espaciales usan SQL parametrizado
con tipos explícitos (ADR-006 y ADR-010).

## 8.5 API REST

Versionar desde el inicio: `/api/v1`.

  Método   Endpoint                         Descripción
  -------- -------------------------------- -------------------------
  GET      `/users/me`                      Perfil
  POST     `/activities`                    Crear actividad
  POST     `/activities/:id/start`          Iniciar
  POST     `/activities/:id/pause`          Pausar
  POST     `/activities/:id/resume`         Reanudar
  POST     `/activities/:id/complete`       Finalizar
  POST     `/activities/:id/points/batch`   Sincronizar coordenadas
  GET      `/activities/:id`                Detalle
  GET      `/activities`                    Historial
  GET      `/routes/nearby`                 Rutas cercanas
  GET      `/challenges`                    Desafíos
  POST     `/challenges/:id/join`           Participar
  GET      `/teams`                         Equipos
  GET      `/leaderboard`                   Clasificación
  GET      `/rewards`                       Recompensas
  POST     `/rewards/:id/redeem`            Canjear

El registro, el inicio de sesión y la renovación los resuelve Supabase Auth
desde la app; la API solo recibe y valida el token (ADR-009).

Las operaciones de finalización y sincronización deben ser idempotentes.

## 8.6 Procesamiento asíncrono

No procesar todas las coordenadas dentro de una solicitud HTTP.

``` text
Mobile App
    |
    v
NestJS API
    |
    v
PostgreSQL
    |
    v
Outbox Event
    |
    v
BullMQ Worker
    |
    +--> Route Validation
    |
    +--> Map Matching
    |
    +--> Challenge Progress
    |
    +--> Rewards
```

Utilizar el patrón Outbox para evitar inconsistencias entre guardar una
actividad y publicar su evento de procesamiento.

Redis y BullMQ pueden incorporarse después de tener el flujo básico
funcional, pero forman parte de la arquitectura objetivo.

------------------------------------------------------------------------

# 9. Seguridad y privacidad

## 9.1 Seguridad móvil

-   Guardar credenciales en almacenamiento seguro del dispositivo.
-   No almacenar tokens sin protección en SQLite.
-   Evitar registrar coordenadas sensibles en logs.
-   Solicitar permisos cuando sean necesarios.
-   Explicar el uso de ubicación en segundo plano.
-   Permitir eliminar actividades.
-   Proteger la comunicación mediante HTTPS.
-   No incluir claves privadas de proveedores en la aplicación.

## 9.2 Seguridad backend

-   JWT de corta duración emitido por Supabase Auth y verificado con JWKS:
    firma, emisor, audiencia y expiración.
-   Refresh tokens rotativos y revocación de sesiones, a cargo de Supabase.
-   RLS en todas las tablas como segunda barrera.
-   Autorización por propietario y roles.
-   Validación estricta de DTOs.
-   Rate limiting.
-   Protección contra IDOR.
-   Consultas parametrizadas.
-   Gestión de secretos por entorno.
-   Auditoría de operaciones de recompensas.

## 9.3 Integridad de recompensas

Los puntos no deben calcularse ni asignarse definitivamente desde el
cliente.

El backend debe:

1.  Recibir la actividad.
2.  Validar su integridad.
3.  Determinar si es elegible.
4.  Calcular los puntos.
5.  Crear una transacción de recompensas.
6.  Evitar duplicados mediante restricciones únicas.

Nunca confiar en un valor enviado por el cliente como `pointsEarned`.

## 9.4 Privacidad

-   Consentimiento específico para ubicación.
-   Aviso de seguimiento activo.
-   Control de visibilidad de actividades.
-   Eliminación de datos.
-   Retención limitada de información.
-   Protección de rutas privadas.
-   Documentación del tratamiento de datos.

------------------------------------------------------------------------

# 10. Roadmap de desarrollo

El tiempo es abierto. Se trabajará por hitos y criterios de salida, no
por semanas artificiales.

## Hito 0 --- Engineering Foundation

-   Crear repositorios mobile y API.
-   Configurar TypeScript estricto.
-   Configurar lint y formatter.
-   Configurar Docker.
-   Configurar CI.
-   Definir arquitectura y ADRs.

**Entregable:** proyectos ejecutables y pipeline funcional.

## Hito 1 --- Mobile Foundation

-   Navegación.
-   Diseño visual.
-   Autenticación.
-   API client.
-   Manejo de errores.
-   Configuración Android/iOS.

**Entregable:** aplicación navegable y conectada al backend.

## Hito 2 --- GPS Tracking Engine

-   Permisos.
-   Captura GPS.
-   Background tracking.
-   Métricas.
-   Máquina de estados.
-   Persistencia local.
-   Recuperación.

**Entregable:** aplicación capaz de registrar actividades reales.

## Hito 3 --- Offline & Synchronization

-   SQLite.
-   Cola de sincronización.
-   Reintentos.
-   Idempotencia.
-   Recuperación de errores.

**Entregable:** seguimiento y sincronización confiables sin Internet.

## Hito 4 --- Geospatial Engine

-   PostGIS.
-   Geofencing.
-   Checkpoints.
-   Validación de recorridos.
-   Map Matching.
-   Procesamiento asíncrono.

**Entregable:** recorrido geográfico verificable.

## Hito 5 --- Product Features

-   Desafíos.
-   Equipos.
-   Leaderboard.
-   Recompensas.
-   Historial.
-   Notificaciones.

**Entregable:** experiencia completa de producto.

## Hito 6 --- Hardening & Release

-   Pruebas físicas.
-   Pruebas de batería.
-   Pruebas de interrupciones.
-   Auditoría de seguridad.
-   Performance.
-   Builds Android/iOS.
-   Documentación final.

**Entregable:** demostración reproducible y releases instalables.

## 10.1 Orden de prioridad

1.  GPS Tracking Engine.
2.  Background Location.
3.  Offline-First + Synchronization.
4.  Route Validation.
5.  PostGIS + Map Matching.
6.  Experiencia de producto.
7.  Equipos y recompensas.

Primero debe existir un recorrido completo y técnicamente sólido.
Después se construyen las funcionalidades sociales y comerciales.

------------------------------------------------------------------------

# 11. Criterios de aceptación

## GPS Tracking

-   [ ] El usuario puede iniciar una actividad.
-   [ ] Se capturan coordenadas válidas.
-   [ ] Se calcula la distancia.
-   [ ] Se actualizan las estadísticas.
-   [ ] Se puede pausar y reanudar.
-   [ ] Se mantiene el registro con pantalla bloqueada dentro de las
    condiciones soportadas por el sistema.
-   [ ] Se detectan permisos revocados.
-   [ ] Se recupera una sesión interrumpida.
-   [ ] No se generan puntos duplicados al recuperar.

## Offline

-   [ ] Se puede iniciar una actividad sin Internet.
-   [ ] Los puntos se guardan localmente.
-   [ ] Se puede finalizar sin conexión.
-   [ ] La cola de sincronización persiste después de reiniciar.
-   [ ] Los reintentos no duplican registros.
-   [ ] Se recupera una sincronización fallida.

## Geospatial

-   [ ] Los puntos se guardan con coordenadas correctas.
-   [ ] Las consultas cercanas utilizan índices espaciales.
-   [ ] Los checkpoints se validan por proximidad.
-   [ ] Se detectan anomalías de trayectoria.
-   [ ] Se calcula la distancia geográfica.
-   [ ] Map Matching produce resultados cuando el servicio dispone de
    datos suficientes.
-   [ ] Se gestionan errores y límites del proveedor de mapas.

## Backend

-   [ ] La autenticación funciona.
-   [ ] Los endpoints validan DTOs.
-   [ ] Se aplican permisos de propietario.
-   [ ] La sincronización es idempotente.
-   [ ] Las actividades se almacenan correctamente.
-   [ ] Los trabajos asíncronos pueden reintentarse.
-   [ ] Las recompensas no pueden duplicarse.
-   [ ] Las operaciones sensibles quedan auditadas.

## Release

-   [ ] Build Android instalable.
-   [ ] Build iOS instalable.
-   [ ] Pruebas en dispositivos físicos.
-   [ ] Documentación de instalación.
-   [ ] Variables de entorno documentadas.
-   [ ] CI ejecuta pruebas y análisis estático.

------------------------------------------------------------------------

# 12. Estrategia de pruebas

No basta con utilizar Jest. Deben probarse escenarios difíciles y
reproducibles.

  Tipo          Escenario
  ------------- ------------------------------------
  Unit          Cálculo de distancia
  Unit          Detección de velocidad anómala
  Unit          Máquina de estados
  Integration   SQLite y repositorios
  Integration   API y sincronización
  Integration   PostGIS y geofencing
  E2E           Inicio y finalización de actividad
  E2E           Recuperación de actividad
  Device        GPS en segundo plano
  Device        Pérdida de conectividad
  Performance   Consumo de batería
  Security      Manipulación de requests

## 12.1 Simulador de ubicaciones

Crear un simulador de ubicaciones GPS que genere trayectorias
controladas.

Debe permitir probar:

-   Rutas correctas.
-   Saltos de ubicación.
-   Coordenadas repetidas.
-   Cambios de velocidad.
-   Recorridos incompletos.
-   Pérdida temporal de señal.

La simulación no sustituye las pruebas de GPS real en dispositivos
físicos.

------------------------------------------------------------------------

# 13. Repositorios y documentación

Un solo repositorio con dos proyectos independientes (ADR-012):

-   `trailquest-mobile`
-   `trailquest-backend`

## 13.1 README del móvil

Debe incluir:

-   Descripción del producto.
-   Tecnologías.
-   Capturas y video.
-   Instalación.
-   Arquitectura.
-   Funcionalidades.
-   Configuración.
-   Pruebas.
-   Limitaciones conocidas.

## 13.2 Documentación técnica

Cada proyecto documenta las fases del proceso de desarrollo en su carpeta
`docs/`:

``` text
docs/
├── README.md             Índice y estado de cada fase
├── PROGRESO.md           Criterios de aceptación (sección 11)
├── 01-planificacion/
├── 02-analisis/
├── 03-diseno/
├── 04-implementacion/
├── 05-pruebas/
├── 06-despliegue/
├── 07-mantenimiento/
└── decisiones/           ADR, con numeración única entre ambos proyectos
```

Cada ADR contiene contexto, alternativas consideradas, decisión y
consecuencias.

## 13.3 Evidencias

-   Videos de GPS real.
-   Capturas de seguimiento.
-   Logs de sincronización.
-   Resultados de pruebas.
-   Métricas de consumo.
-   Builds instalables.
-   Diagramas de arquitectura.

------------------------------------------------------------------------

# 14. Sección reservada

Contenido no publicado. Se conserva el número para no alterar las referencias.

------------------------------------------------------------------------

# 15. Primer sprint: Technical Spike

## Objetivo

Demostrar que podemos implementar el núcleo de TrailQuest en
dispositivos reales antes de construir el producto completo.

### Tareas

-   [ ] Crear proyecto Expo + TypeScript.
-   [ ] Configurar Development Builds.
-   [ ] Configurar permisos de ubicación Android/iOS.
-   [ ] Mostrar posición GPS en Mapbox.
-   [ ] Implementar captura de coordenadas.
-   [ ] Registrar ubicación con pantalla bloqueada.
-   [ ] Guardar coordenadas en SQLite.
-   [ ] Recuperar una sesión después de reiniciar la aplicación.
-   [ ] Documentar limitaciones por plataforma.

**Resultado esperado:** una pequeña aplicación funcional que registra un
recorrido real y conserva sus datos.

## 15.1 Entorno

Los proyectos ya están creados. La preparación del entorno está en las
[guías](guias/README.md).

------------------------------------------------------------------------

# 16. Estrategia de presentación

El proyecto debe tener una funcionalidad estrella:

> Iniciar una carrera, bloquear el teléfono, continuar registrando el
> recorrido, perder Internet, terminar la carrera y posteriormente
> sincronizarla y validarla correctamente.

Preparar una demostración de 2--3 minutos:

1.  **Running en tiempo real:** iniciar carrera, observar trayectoria y
    estadísticas.
2.  **Sin conexión:** desactivar Internet y demostrar que los datos
    siguen guardándose.
3.  **Validación geoespacial:** completar un checkpoint y mostrar su
    verificación.
4.  **Recompensas:** sincronizar la actividad y mostrar puntos y
    clasificación.

Probar en un dispositivo Android y otro iPhone siempre que sea posible.

------------------------------------------------------------------------

# 17. Evaluación estratégica y prioridades finales

Orden de importancia:

1.  GPS Tracking Engine.
2.  Background Location.
3.  Offline-First + Synchronization.
4.  Route Validation.
5.  PostGIS + Map Matching.
6.  Experiencia de producto.
7.  Equipos y recompensas.

**Criterio de éxito del proyecto:** demostrar de principio a fin un
recorrido real, persistente, recuperable, sincronizable y validable,
respetando las limitaciones de Android e iOS.

------------------------------------------------------------------------

# Referencias técnicas oficiales

-   Expo: https://docs.expo.dev/
-   Expo Location: https://docs.expo.dev/versions/latest/sdk/location/
-   Expo Task Manager:
    https://docs.expo.dev/versions/latest/sdk/task-manager/
-   Expo SQLite: https://docs.expo.dev/versions/latest/sdk/sqlite/
-   Expo Router: https://docs.expo.dev/router/introduction/
-   NestJS: https://docs.nestjs.com/
-   PostGIS: https://postgis.net/documentation/
-   Supabase: https://supabase.com/docs
-   Drizzle: https://orm.drizzle.team/docs/
-   Mapbox Map Matching:
    https://docs.mapbox.com/api/navigation/map-matching/
-   Mapbox: https://docs.mapbox.com/

------------------------------------------------------------------------

**Nota:** las versiones, los límites de proveedores y las políticas de los
sistemas operativos deben verificarse nuevamente al implementar cada paso.
