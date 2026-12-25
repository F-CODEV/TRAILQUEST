# 9. Maestro

Ya está instalado. Los flujos viven en `trailquest-mobile/.maestro/flows`.

```bash
cd trailquest-mobile
pnpm e2e                                    # todos, en el dispositivo conectado
maestro test .maestro/flows/smoke.yaml      # uno
maestro studio                              # explorar la pantalla y probar comandos
```

Necesitas un emulador abierto o un Android conectado, con la app instalada. Para probar exactamente lo que corre en CI: `pnpm e2e:build` y `pnpm e2e:ci`.

En GitHub corren con un emulador gratuito en los PRs con etiqueta `e2e` y en `main`. El video y las capturas quedan como artefacto «maestro» de esa ejecución. No usamos Maestro Cloud, que es de pago.

Límites: el modo avión solo funciona en Android, y no está documentado el uso en un iPhone físico; en iOS se usa el simulador.
