# 6. Teléfono Android

## Instalar la app de desarrollo

1. En el teléfono: **Ajustes → Acerca del teléfono**, toca siete veces **Número de compilación**. Luego, en **Opciones de desarrollador**, activa **Depuración por USB**.
2. Conéctalo y acepta el aviso. `adb devices` debe mostrarlo como `device`.
3. En `trailquest-mobile`: `pnpm android --device` y elige tu teléfono.

La primera compilación tarda; las siguientes solo recargan el código.

## Permisos para probar GPS

- Al iniciar una carrera, elige **Mientras se usa la app**. Para seguir con la pantalla bloqueada, en ajustes elige **Permitir todo el tiempo**.
- Activa la **ubicación precisa**.
- Quita la app del ahorro de batería: **Ajustes → Aplicaciones → TrailQuest → Batería → Sin restricciones**. En Xiaomi, Samsung, Huawei y otros hay ajustes adicionales; [dontkillmyapp.com](https://dontkillmyapp.com) los explica por marca.
