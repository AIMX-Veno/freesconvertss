# FreesConverts — preparación para Render

Este paquete contiene el código Next.js en la raíz del repositorio y una configuración `render.yaml` para crear un servicio web y una base de datos PostgreSQL en Render.

## Importante: plan gratuito para pruebas

El plan gratuito de Render **no es adecuado para producción estable**:

- El servicio web se apaga después de 15 minutos sin actividad y tarda en volver a arrancar.
- Los archivos temporales se pierden cuando el servicio se reinicia o se apaga.
- La base de datos PostgreSQL gratuita caduca 30 días después de crearse.
- Hay límites mensuales de horas, compilación y transferencia.

Para una publicación pública estable y permanente será necesario usar un VPS o un plan de hosting de pago. Este paquete sirve para probar la aplicación y obtener una URL pública mientras tanto.

## Publicación con Render Blueprint

1. Sube el contenido de esta carpeta a tu repositorio de GitHub. No lo subas como ZIP: el archivo `render.yaml` debe estar en la raíz.
2. Crea una cuenta gratuita en Render y entra en el panel.
3. Selecciona **New → Blueprint** y conecta el repositorio de GitHub.
4. Revisa que el plan seleccionado sea **Free** y aplica el Blueprint.
5. Espera a que termine la compilación y abre la URL que Render te proporcione.

El Blueprint crea automáticamente:

- El servicio web `freesconverts`.
- La base de datos `freesconverts-db`.
- La variable `DATABASE_URL` conectada a esa base de datos.
- Un valor aleatorio para `IP_HASH_SALT`.

## Configuración posterior

- Cuando tengas el dominio, actualiza `NEXT_PUBLIC_SITE_URL` con su URL completa.
- Revisa también el correo de contacto que está definido en `src/lib/config.ts`.
- Las variables de AdSense son opcionales y pueden dejarse vacías.
- No subas nunca un archivo `.env` con contraseñas o claves secretas.

## Comprobaciones locales

```bash
npm ci
npm run typecheck
DATABASE_URL='postgresql://usuario:contraseña@host:5432/base_de_datos' npm run build
```

La compilación necesita `DATABASE_URL` porque el módulo de base de datos lo comprueba al cargar la aplicación.
