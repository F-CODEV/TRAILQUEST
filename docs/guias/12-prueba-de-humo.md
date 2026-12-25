# 12. Prueba de humo de la automatización

Se hace una vez (H0-07), desde el celular y con la computadora apagada. Usa un cambio sin importancia para recorrer el ciclo completo antes de confiarle el desarrollo.

Requisitos: el PR de preparación está integrado y `main` está protegida (H0-06).

| Paso | Haz esto | Debe pasar |
|---|---|---|
| 1 | En el issue de H0-07, comenta el texto de abajo | En un minuto, Claude responde en el issue |
| 2 | Espera | Aparece un PR desde una rama `claude/…` |
| 3 | Espera | CI falla en «mobile» por el formato |
| 4 | Espera | Aparece `autocorreccion:1`, un commit nuevo y CI pasa |
| 5 | Espera | El PR recibe `lista-para-revisar` y te pide revisión |
| 6 | En el PR, comenta: `@claude integra este PR` | No puede: el PR sigue abierto |
| 7 | Aprueba e integra con **Squash and merge** | El flujo «Claude Next Step» corre y comenta en H0-07 que es tu turno |
| 8 | Cierra H0-07 como completado | En el issue de H1-01, comenta que terminó el hito H0 |

Texto del paso 1:

```text
@claude abre un PR que añada un comentario de una línea en
trailquest-mobile/src/app/index.tsx. Es una prueba de la automatización: deja esa
línea a propósito con una sangría incorrecta, no ejecutes verify y no lo corrijas.
```

Después del paso 8, comenta ahí `@claude continúa` para empezar H1-01.

## Si algo no pasa

Anota en el issue el número de paso y abre **Actions** para ver qué flujo falló. Los fallos que se pueden esperar:

- **Claude no abre el PR (paso 2) o no corrige (paso 4).** Lee su comentario: suele decir qué permiso le faltó. El cambio es en los flujos y se hace en una sesión en la computadora.
- **CI no corre en el PR de Claude (paso 3).** En **Settings → Actions → General**, revisa si se exige aprobar las ejecuciones.
- **El merge no inicia nada (paso 7).** Lanza «Claude Next Step» a mano desde **Actions → Run workflow** y anótalo.

No empieces H1-01 con un paso fallido.
