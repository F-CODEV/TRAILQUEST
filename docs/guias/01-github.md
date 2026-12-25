# 1. GitHub

## Hacer público el repositorio

Solo tú puedes hacerlo, y conviene comprobar antes que no se publica nada privado.

1. En la computadora, desde la raíz: `gitleaks git --redact .` debe terminar sin hallazgos.
2. En GitHub: **Settings → General → Danger Zone → Change repository visibility → Make public**.
3. En **Settings → Advanced Security**, activa **Secret scanning** y **Push protection**. GitHub rechazará cualquier push que contenga una clave conocida.

Qué cambia al ser público: los runners estándar de Actions pasan a ser gratis, se puede proteger `main` y cualquiera puede leer código, issues, PRs y registros de Actions.

## Proteger `main`

Se configura una vez con `scripts/protect-main.sh`. Exige PR, el check `ci-ok` y tu aprobación, y prohíbe reescribir la historia. Claude puede proponer cambios, pero no integrarlos.

## Comprobar la aplicación de Claude

En **Settings → GitHub Apps → Claude**, la app debe tener acceso solo a este repositorio.

El secreto `CLAUDE_CODE_OAUTH_TOKEN` ya existe. Si deja de funcionar, ejecuta `claude setup-token` en tu terminal y actualízalo en **Settings → Secrets and variables → Actions**.

## Quién puede activar a Claude

Solo comentarios, issues y merges de tu usuario. Los de cualquier otra persona se ignoran, y los PRs desde forks nunca reciben el token.
