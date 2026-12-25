# ADR-012: Un repositorio con dos proyectos

**Estado:** aceptado. El PRD recomendaba dos repositorios.

## Contexto

Una persona, ayudada por agentes, desarrolla app y API a la vez. Muchos cambios tocan ambas.

## Alternativas

- **Dos repositorios:** independencia total, pero un cambio de contrato exige dos PRs coordinados y dos configuraciones.
- **Monorepo con workspaces:** comparte dependencias, a costa de resolver conflictos entre Metro, Nest y pnpm.
- **Un repositorio, dos proyectos independientes.**

## Decisión

La tercera. Cada carpeta tiene su `package.json`, su lockfile y su documentación. Lo común es el PRD, el roadmap, los flujos de GitHub y unos pocos scripts sin dependencias.

## Consecuencias

- Un PR puede cambiar contrato, API y app, y CI los prueba juntos.
- CI ejecuta solo lo que cambió.
- Separarlos después es posible, porque no comparten código.
