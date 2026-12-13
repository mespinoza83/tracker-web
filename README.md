# Tracker Web

Frontend de Tracker, construido con React, TypeScript y Vite.

## Requisitos

- Node.js 22 o superior y npm para compilar el frontend.
- Un servidor web (por ejemplo, Nginx) para publicar los archivos estáticos, o Docker para ejecutar la imagen incluida.

## Configurar la URL de la API

El frontend necesita la URL base de la API. Configúrala como `VITE_API_URL`, incluyendo `/api` cuando corresponda. Si no se especifica, se utiliza la API de producción configurada como valor predeterminado en la aplicación.

Para una compilación estática, crea un archivo `.env.production` en la raíz del proyecto antes de compilar:

```env
VITE_API_URL=https://api.ejemplo.com/api
```

Este valor queda incorporado en los archivos compilados; vuelve a compilar después de cambiarlo. No incluyas secretos en variables `VITE_*`, porque sus valores son públicos en el navegador.

## Opción 1: publicar archivos estáticos con Nginx

1. Obtén el código fuente en el equipo de compilación o en el servidor:

   ```bash
   git clone https://github.com/mespinoza83/tracker-web.git
   cd tracker-web
   ```

2. Instala dependencias y genera la versión de producción:

   ```bash
   npm ci
   npm run build
   ```

   Vite genera el sitio listo para publicar en `dist/`.

3. Copia el contenido de `dist/` a la carpeta web del servidor. Por ejemplo, en un servidor Linux con Nginx:

   ```bash
   sudo mkdir -p /var/www/tracker-web
   sudo cp -r dist/. /var/www/tracker-web/
   ```

4. Configura un sitio de Nginx que use esa carpeta como raíz. La regla de fallback es necesaria para que las rutas de la aplicación funcionen al recargar la página:

   ```nginx
   server {
       listen 80;
       server_name tracker.ejemplo.com;
       root /var/www/tracker-web;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

5. Valida la configuración y recarga Nginx:

   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

Al publicar una nueva versión, recompila el proyecto y reemplaza los archivos de `dist/` en la carpeta web.

## Opción 2: ejecutar con Docker y Nginx incluido

El `Dockerfile` compila la aplicación y la sirve con Nginx. Desde la raíz del repositorio:

```bash
docker build -t tracker-web .
docker run -d \
  --name tracker-web \
  --restart unless-stopped \
  -p 8080:8080 \
  -e VITE_API_URL=https://api.ejemplo.com/api \
  tracker-web
```

El frontend queda disponible en `http://<IP-del-servidor>:8080`. Cambia `8080` si necesitas otro puerto público, por ejemplo `-p 80:8080`. La variable `VITE_API_URL` se lee al iniciar el contenedor, por lo que puedes cambiar la API sin recompilar la imagen.

Para desplegar una actualización, vuelve a construir la imagen y recrea el contenedor:

```bash
docker build -t tracker-web .
docker stop tracker-web
docker rm tracker-web
docker run -d \
  --name tracker-web \
  --restart unless-stopped \
  -p 8080:8080 \
  -e VITE_API_URL=https://api.ejemplo.com/api \
  tracker-web
```

## Verificación local

Para comprobar que el proyecto compila antes de publicarlo:

```bash
npm ci
npm run build
```

También se puede previsualizar la compilación localmente con `npm run preview`.
