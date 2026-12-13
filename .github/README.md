# GYM · Demo comercial

[Abrir la demo](https://lihuensg.github.io/GYM/) · [Socio](https://lihuensg.github.io/GYM/#/socio) · [Gimnasio](https://lihuensg.github.io/GYM/#/admin) · [SaaS](https://lihuensg.github.io/GYM/#/saas)

Aplicación de demostración en español argentino con React, TypeScript, Vite y React Router. Todos los perfiles son accesibles sin iniciar sesión. Los datos son ficticios. Usá solamente información de prueba.

Probá el entrenamiento, registrá una serie y revisá el progreso. Desde el gimnasio podés crear un socio, registrar un pago simulado o asignar una rutina. Desde SaaS podés explorar organizaciones y consumo de ejemplo.

La demo guarda los cambios en el navegador. Volvé al portal y elegí **Restablecer datos** para empezar de nuevo. Los pagos y la cámara son simulados. El coach interpreta comandos con reglas locales. Si activás el micrófono, el navegador puede enviar audio a sus servicios de reconocimiento. La demo no guarda grabaciones. La voz y la opción de mantener la pantalla encendida dependen del navegador. También podés usar el teclado.

## Ejecutar en desarrollo

Con Node.js 24 y npm instalados, ejecutá desde la raíz del repositorio

```sh
cd demo
npm ci --ignore-scripts
npm run dev
```

Abrí [el servidor de desarrollo](http://127.0.0.1:5186/).

## Comprobaciones y producción

Desde la carpeta `demo`, con el servidor de desarrollo activo y Chrome instalado, ejecutá en otra terminal

```sh
npm test
npm run check:layout
npm run build
npm exec -- vite preview --host 127.0.0.1 --port 4186
```

Abrí [la vista previa](http://127.0.0.1:4186/GYM/). El build ejecuta la verificación de tipos. El workflow de Pages instala el lockfile, prueba las reglas locales, compila y publica únicamente `demo/dist`. Las rutas internas usan fragmentos para permitir la recarga directa de cada pantalla.

[Avisos de terceros](../demo/public/THIRD-PARTY-NOTICES.txt). Los recursos gráficos de la demo se incluyen para su presentación. No se otorga una licencia independiente para reutilizar esas imágenes.
