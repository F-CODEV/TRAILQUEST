# Despliegue del backend

| Ambiente | API | Datos | Quién lo cambia |
|---|---|---|---|
| Desarrollo | Tu computadora | Supabase local en Docker | Cualquiera |
| CI | Runner de GitHub | Supabase local, se destruye al terminar | Cada PR |
| Demo | Render, plan gratis | Proyecto de Supabase en línea | Solo el dueño |

Límites conocidos de la demo: la API se duerme tras 15 minutos sin uso y tarda cerca de un minuto en responder; Supabase pausa los proyectos gratuitos tras una semana sin actividad. Conviene abrir ambos antes de una presentación.

El procedimiento de despliegue, verificación y reversión se escribe en V1-02.
