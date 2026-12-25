# 3. Preparar la computadora

Solo hace falta para probar en local; el desarrollo automático no la usa.

## Una vez

```bash
brew install gitleaks
scripts/setup-hooks.sh          # revisa cada commit y oculta tu correo

cd trailquest-backend && pnpm install && pnpm env:init
cd ../trailquest-mobile && pnpm install && pnpm env:init
```

Necesitas Node 24, pnpm, Docker Desktop encendido, Android Studio y Xcode.

## Traer lo último

```bash
git switch main && git pull
pnpm --dir trailquest-backend install
pnpm --dir trailquest-mobile install
```

Si un PR añadió un módulo nativo, hay que recompilar la app: `pnpm android` o `pnpm ios`.

## Comprobar que todo está bien

`pnpm verify` dentro de cada proyecto revisa tipos, lint, formato y pruebas.

## Qué no puede leer Claude aquí

`.claude/settings.json` le niega los archivos de entorno, llaves y credenciales de otras herramientas, y un hook bloquea los comandos que los tocan. Es una red de seguridad, no un muro: las claves de producción no deben estar en esta computadora.
